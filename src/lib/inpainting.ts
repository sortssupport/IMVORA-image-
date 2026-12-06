export type InpaintEngine = "ai-onnx" | "traditional";

export interface InpaintProgress {
  stage: string;
  percent: number;
  provider?: "WebGPU" | "WebAssembly" | "CPU Repair";
}

const DEFAULT_LAMA_MODEL_URL =
  "https://huggingface.co/Carve/LaMa-ONNX/resolve/main/lama_fp32.onnx";

type OrtSession = import("onnxruntime-web").InferenceSession;
let cachedSession: OrtSession | null = null;
let cachedModelKey: string | null = null;
let cachedModelBuffer: ArrayBuffer | null = null;
let cachedProvider: "WebGPU" | "WebAssembly" = "WebAssembly";

function getMaskBounds(
  maskData: Uint8ClampedArray,
  width: number,
  height: number
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = maskData[(y * width + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY };
}

/**
 * Multi-pass inward boundary diffusion + harmonic smoothing (Telea-style repair)
 * operating strictly on the masked bounding box so large images stay fast.
 */
export async function inpaintTraditionalAsync(
  sourceImageData: ImageData,
  maskImageData: ImageData,
  onProgress?: (p: InpaintProgress) => void,
  signal?: AbortSignal
): Promise<ImageData> {
  const { width, height, data } = sourceImageData;
  const maskData = maskImageData.data;
  const bounds = getMaskBounds(maskData, width, height);
  if (!bounds) {
    throw new Error("Please select at least one watermark area before removing.");
  }

  const pad = 16;
  const x0 = Math.max(0, bounds.minX - pad);
  const y0 = Math.max(0, bounds.minY - pad);
  const x1 = Math.min(width - 1, bounds.maxX + pad);
  const y1 = Math.min(height - 1, bounds.maxY + pad);

  const out = new Uint8ClampedArray(data);
  const isMasked = new Uint8Array(width * height);
  let remaining = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const idx = y * width + x;
      if (maskData[idx * 4 + 3] > 20) {
        isMasked[idx] = 1;
        remaining++;
      }
    }
  }

  const totalMasked = Math.max(1, remaining);
  const known = new Uint8Array(width * height);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const idx = y * width + x;
      known[idx] = isMasked[idx] ? 0 : 1;
    }
  }

  // Phase 1: Inward onion-skin boundary propagation
  let step = 0;
  const dx8 = [-1, 0, 1, -1, 1, -1, 0, 1];
  const dy8 = [-1, -1, -1, 0, 0, 1, 1, 1];
  const distW = [0.707, 1, 0.707, 1, 1, 0.707, 1, 0.707];

  while (remaining > 0) {
    if (signal?.aborted) throw new Error("Processing cancelled.");

    const frontier: number[] = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * width + x;
        if (known[idx] === 1) continue;

        let hasKnownNeighbor = false;
        for (let k = 0; k < 8; k++) {
          const nx = x + dx8[k];
          const ny = y + dy8[k];
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            if (known[ny * width + nx] === 1) {
              hasKnownNeighbor = true;
              break;
            }
          }
        }
        if (hasKnownNeighbor) frontier.push(idx);
      }
    }

    if (frontier.length === 0) break;

    for (const idx of frontier) {
      const x = idx % width;
      const y = Math.floor(idx / width);
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;
      let wSum = 0;

      for (let k = 0; k < 8; k++) {
        const nx = x + dx8[k];
        const ny = y + dy8[k];
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nIdx = ny * width + nx;
          if (known[nIdx] === 1) {
            const w = distW[k];
            const p = nIdx * 4;
            rSum += out[p] * w;
            gSum += out[p + 1] * w;
            bSum += out[p + 2] * w;
            aSum += out[p + 3] * w;
            wSum += w;
          }
        }
      }

      if (wSum > 0) {
        const p = idx * 4;
        out[p] = Math.round(rSum / wSum);
        out[p + 1] = Math.round(gSum / wSum);
        out[p + 2] = Math.round(bSum / wSum);
        out[p + 3] = Math.round(aSum / wSum);
      }
    }

    for (const idx of frontier) {
      known[idx] = 1;
    }

    remaining -= frontier.length;
    step++;

    if (step % 4 === 0) {
      const pct = Math.min(75, Math.round(((totalMasked - remaining) / totalMasked) * 75));
      onProgress?.({
        stage: "Reconstructing masked region...",
        percent: pct,
        provider: "CPU Repair",
      });
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // Phase 2: Iterative harmonic relaxation inside mask for smooth transitions
  const relaxPasses = 14;
  for (let pass = 0; pass < relaxPasses; pass++) {
    if (signal?.aborted) throw new Error("Processing cancelled.");

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * width + x;
        if (!isMasked[idx]) continue;

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;

        for (let k = 0; k < 8; k++) {
          const nx = x + dx8[k];
          const ny = y + dy8[k];
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const p = (ny * width + nx) * 4;
            rSum += out[p];
            gSum += out[p + 1];
            bSum += out[p + 2];
            count++;
          }
        }

        if (count > 0) {
          const p = idx * 4;
          out[p] = Math.round(rSum / count);
          out[p + 1] = Math.round(gSum / count);
          out[p + 2] = Math.round(bSum / count);
        }
      }
    }

    if (pass % 4 === 0) {
      onProgress?.({
        stage: "Blending edges...",
        percent: 75 + Math.round(((pass + 1) / relaxPasses) * 25),
        provider: "CPU Repair",
      });
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  onProgress?.({ stage: "Complete", percent: 100, provider: "CPU Repair" });
  return new ImageData(out, width, height);
}

/**
 * AI Inpainting using ONNX Runtime Web (WebGPU with WebAssembly fallback).
 * Downloads or uses a cached LaMa-compatible ONNX model (512x512) and blends
 * reconstructed pixels back into the full-resolution original image.
 */
export async function inpaintWithOnnx(
  sourceImageData: ImageData,
  maskImageData: ImageData,
  options?: {
    customModelBuffer?: ArrayBuffer;
    onProgress?: (p: InpaintProgress) => void;
    signal?: AbortSignal;
  }
): Promise<{ result: ImageData; provider: "WebGPU" | "WebAssembly" }> {
  const { width, height } = sourceImageData;
  const bounds = getMaskBounds(maskImageData.data, width, height);
  if (!bounds) {
    throw new Error("Please select at least one watermark area before removing.");
  }

  options?.onProgress?.({
    stage: "Initializing ONNX Runtime Web...",
    percent: 10,
  });

  const ort = await import("onnxruntime-web");
  ort.env.logLevel = "error";

  const hasWebGpu = typeof navigator !== "undefined" && "gpu" in navigator;
  const modelKey = options?.customModelBuffer
    ? `custom-${options.customModelBuffer.byteLength}`
    : DEFAULT_LAMA_MODEL_URL;

  const createSessionWithProviders = async (
    buf: ArrayBuffer,
    providers: ("webgpu" | "wasm")[]
  ) => {
    return ort.InferenceSession.create(buf, {
      executionProviders: providers,
    });
  };

  if (!cachedSession || cachedModelKey !== modelKey || !cachedModelBuffer) {
    options?.onProgress?.({
      stage: options?.customModelBuffer
        ? "Loading local ONNX model..."
        : "Downloading AI inpainting model (one-time browser cache)...",
      percent: 25,
    });

    const providers: ("webgpu" | "wasm")[] = hasWebGpu ? ["webgpu", "wasm"] : ["wasm"];

    try {
      let buf: ArrayBuffer;
      if (options?.customModelBuffer) {
        buf = options.customModelBuffer;
      } else {
        const res = await fetch(DEFAULT_LAMA_MODEL_URL, { signal: options?.signal });
        if (!res.ok) {
          throw new Error(`Model download failed (HTTP ${res.status}).`);
        }
        buf = await res.arrayBuffer();
      }
      cachedModelBuffer = buf;
      cachedSession = await createSessionWithProviders(buf, providers);
      cachedModelKey = modelKey;
      cachedProvider = hasWebGpu ? "WebGPU" : "WebAssembly";
    } catch (err) {
      cachedSession = null;
      cachedModelKey = null;
      cachedModelBuffer = null;
      throw new Error(
        err instanceof Error
          ? `AI Model initialization failed: ${err.message}. You can switch to Traditional Image Repair or load a local .onnx LaMa model.`
          : "AI Model initialization failed."
      );
    }
  }

  if (options?.signal?.aborted) throw new Error("Processing cancelled.");

  options?.onProgress?.({
    stage: `Running ${cachedProvider} inpainting inference...`,
    percent: 65,
    provider: cachedProvider,
  });

  // Prepare 512x512 inputs
  const MODEL_SIZE = 512;
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = width;
  srcCanvas.height = height;
  const srcCtx = srcCanvas.getContext("2d");
  if (!srcCtx) throw new Error("Canvas unavailable");
  srcCtx.putImageData(sourceImageData, 0, 0);

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = width;
  maskCanvas.height = height;
  const maskCtx = maskCanvas.getContext("2d");
  if (!maskCtx) throw new Error("Canvas unavailable");
  maskCtx.putImageData(maskImageData, 0, 0);

  const resizedImgCanvas = document.createElement("canvas");
  resizedImgCanvas.width = MODEL_SIZE;
  resizedImgCanvas.height = MODEL_SIZE;
  const rImgCtx = resizedImgCanvas.getContext("2d");
  if (!rImgCtx) throw new Error("Canvas unavailable");
  rImgCtx.drawImage(srcCanvas, 0, 0, MODEL_SIZE, MODEL_SIZE);
  const rImgData = rImgCtx.getImageData(0, 0, MODEL_SIZE, MODEL_SIZE).data;

  const resizedMaskCanvas = document.createElement("canvas");
  resizedMaskCanvas.width = MODEL_SIZE;
  resizedMaskCanvas.height = MODEL_SIZE;
  const rMaskCtx = resizedMaskCanvas.getContext("2d");
  if (!rMaskCtx) throw new Error("Canvas unavailable");
  rMaskCtx.drawImage(maskCanvas, 0, 0, MODEL_SIZE, MODEL_SIZE);
  const rMaskData = rMaskCtx.getImageData(0, 0, MODEL_SIZE, MODEL_SIZE).data;

  const pixelCount = MODEL_SIZE * MODEL_SIZE;
  const imgTensorData = new Float32Array(3 * pixelCount);
  const maskTensorData = new Float32Array(pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    imgTensorData[i] = rImgData[i * 4] / 255;
    imgTensorData[pixelCount + i] = rImgData[i * 4 + 1] / 255;
    imgTensorData[2 * pixelCount + i] = rImgData[i * 4 + 2] / 255;
    maskTensorData[i] = rMaskData[i * 4 + 3] > 20 ? 1 : 0;
  }

  const inputNames = cachedSession.inputNames;
  const feeds: Record<string, import("onnxruntime-web").Tensor> = {};
  feeds[inputNames[0] || "image"] = new ort.Tensor("float32", imgTensorData, [
    1,
    3,
    MODEL_SIZE,
    MODEL_SIZE,
  ]);
  feeds[inputNames[1] || "mask"] = new ort.Tensor("float32", maskTensorData, [
    1,
    1,
    MODEL_SIZE,
    MODEL_SIZE,
  ]);

  let outputs: import("onnxruntime-web").InferenceSession.ReturnType;
  try {
    outputs = await cachedSession.run(feeds);
  } catch (runErr) {
    // If WebGPU JSEP kernel fails on FFC/LaMa ops, fall back to WebAssembly seamlessly
    if (cachedProvider === "WebGPU" && cachedModelBuffer) {
      options?.onProgress?.({
        stage: "WebGPU kernel unsupported for this model; switching to WebAssembly...",
        percent: 70,
        provider: "WebAssembly",
      });
      cachedSession = await createSessionWithProviders(cachedModelBuffer, ["wasm"]);
      cachedProvider = "WebAssembly";
      outputs = await cachedSession.run(feeds);
    } else {
      throw runErr;
    }
  }
  const outName = cachedSession.outputNames[0];
  const outTensor = outputs[outName];
  const outArr = outTensor.data as Float32Array;

  // Reconstruct 512x512 output onto canvas
  const outSmall = new ImageData(MODEL_SIZE, MODEL_SIZE);
  const scaleBack = outArr.length > 0 && Math.max(...Array.from(outArr.slice(0, 100))) <= 1.5 ? 255 : 1;

  for (let i = 0; i < pixelCount; i++) {
    outSmall.data[i * 4] = Math.max(0, Math.min(255, Math.round(outArr[i] * scaleBack)));
    outSmall.data[i * 4 + 1] = Math.max(
      0,
      Math.min(255, Math.round(outArr[pixelCount + i] * scaleBack))
    );
    outSmall.data[i * 4 + 2] = Math.max(
      0,
      Math.min(255, Math.round(outArr[2 * pixelCount + i] * scaleBack))
    );
    outSmall.data[i * 4 + 3] = 255;
  }

  rImgCtx.putImageData(outSmall, 0, 0);

  // Upscale reconstructed output back to full resolution and blend only inside mask
  const upscaledCanvas = document.createElement("canvas");
  upscaledCanvas.width = width;
  upscaledCanvas.height = height;
  const upCtx = upscaledCanvas.getContext("2d");
  if (!upCtx) throw new Error("Canvas unavailable");
  upCtx.imageSmoothingEnabled = true;
  upCtx.imageSmoothingQuality = "high";
  upCtx.drawImage(resizedImgCanvas, 0, 0, width, height);
  const upscaledData = upCtx.getImageData(0, 0, width, height).data;

  const finalData = new Uint8ClampedArray(sourceImageData.data);
  const origMask = maskImageData.data;

  for (let i = 0; i < width * height; i++) {
    const mAlpha = origMask[i * 4 + 3] / 255;
    if (mAlpha > 0.05) {
      const p = i * 4;
      finalData[p] = Math.round(finalData[p] * (1 - mAlpha) + upscaledData[p] * mAlpha);
      finalData[p + 1] = Math.round(
        finalData[p + 1] * (1 - mAlpha) + upscaledData[p + 1] * mAlpha
      );
      finalData[p + 2] = Math.round(
        finalData[p + 2] * (1 - mAlpha) + upscaledData[p + 2] * mAlpha
      );
    }
  }

  options?.onProgress?.({
    stage: "Complete",
    percent: 100,
    provider: cachedProvider,
  });

  return {
    result: new ImageData(finalData, width, height),
    provider: cachedProvider,
  };
}

