type MediaPipeSegmenter = import("@mediapipe/tasks-vision").ImageSegmenter;

const SELFIE_SEGMENTER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

let cachedSegmenter: MediaPipeSegmenter | null = null;

export interface SegmentationProgress {
  stage: string;
  percent: number;
}

export async function getPortraitSegmenter(
  onProgress?: (p: SegmentationProgress) => void
): Promise<MediaPipeSegmenter> {
  if (cachedSegmenter) return cachedSegmenter;

  onProgress?.({ stage: "Loading AI portrait model...", percent: 20 });
  const { FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");

  onProgress?.({ stage: "Initializing WebAssembly runtime...", percent: 45 });
  const vision = await FilesetResolver.forVisionTasks("/wasm/mediapipe");

  try {
    cachedSegmenter = await ImageSegmenter.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: SELFIE_SEGMENTER_MODEL_URL,
        delegate: "GPU",
      },
      outputCategoryMask: false,
      outputConfidenceMasks: true,
      runningMode: "IMAGE",
    });
  } catch {
    // Fallback to CPU delegate if WebGL/GPU delegate is unavailable
    cachedSegmenter = await ImageSegmenter.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: SELFIE_SEGMENTER_MODEL_URL,
        delegate: "CPU",
      },
      outputCategoryMask: false,
      outputConfidenceMasks: true,
      runningMode: "IMAGE",
    });
  }

  return cachedSegmenter;
}

export function disposePortraitSegmenter(): void {
  if (cachedSegmenter) {
    cachedSegmenter.close();
    cachedSegmenter = null;
  }
}

/**
 * Generates an alpha mask ImageData (alpha 255 = keep person, 0 = remove background)
 * matching the exact dimensions of the source canvas.
 */
export async function segmentPortraitAlphaMask(
  sourceCanvas: HTMLCanvasElement,
  onProgress?: (p: SegmentationProgress) => void
): Promise<{ alphaMask: Uint8ClampedArray; width: number; height: number; engine: "MediaPipe AI" | "Local Edge Fallback" }> {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;

  try {
    const segmenter = await getPortraitSegmenter(onProgress);
    onProgress?.({ stage: "Detecting person & hair edges...", percent: 75 });

    const result = segmenter.segment(sourceCanvas);
    try {
      const masks = result.confidenceMasks;
      if (!masks || masks.length === 0) {
        throw new Error("No segmentation mask returned.");
      }

      // Single-channel selfie segmenter outputs person confidence at index 0;
      // multi-class outputs background at 0 and person at 1.
      const personMask = masks.length > 1 ? masks[1] : masks[0];
      const raw = personMask.getAsFloat32Array();
      const maskW = personMask.width;
      const maskH = personMask.height;

      // Put raw confidence into a temporary canvas so we can smoothly scale to full source resolution
      const smallCanvas = document.createElement("canvas");
      smallCanvas.width = maskW;
      smallCanvas.height = maskH;
      const sCtx = smallCanvas.getContext("2d");
      if (!sCtx) throw new Error("Canvas unavailable");

      const smallImg = sCtx.createImageData(maskW, maskH);
      for (let i = 0; i < raw.length; i++) {
        // Soft smoothstep around 0.25 - 0.72 to keep natural hair & shoulder edges while removing background
        const c = raw[i];
        let alphaFloat = 0;
        if (c >= 0.72) alphaFloat = 1;
        else if (c <= 0.22) alphaFloat = 0;
        else {
          const t = (c - 0.22) / (0.72 - 0.22);
          alphaFloat = t * t * (3 - 2 * t);
        }
        const a = Math.round(alphaFloat * 255);
        const p = i * 4;
        smallImg.data[p] = 255;
        smallImg.data[p + 1] = 255;
        smallImg.data[p + 2] = 255;
        smallImg.data[p + 3] = a;
      }
      sCtx.putImageData(smallImg, 0, 0);

      const fullCanvas = document.createElement("canvas");
      fullCanvas.width = width;
      fullCanvas.height = height;
      const fCtx = fullCanvas.getContext("2d");
      if (!fCtx) throw new Error("Canvas unavailable");
      fCtx.imageSmoothingEnabled = true;
      fCtx.imageSmoothingQuality = "high";
      fCtx.drawImage(smallCanvas, 0, 0, width, height);

      const fullData = fCtx.getImageData(0, 0, width, height).data;
      const alphaMask = new Uint8ClampedArray(width * height);
      for (let i = 0; i < width * height; i++) {
        alphaMask[i] = fullData[i * 4 + 3];
      }

      onProgress?.({ stage: "Complete", percent: 100 });
      return { alphaMask, width, height, engine: "MediaPipe AI" };
    } finally {
      result.close();
    }
  } catch {
    // Offline / blocked-CDN fallback: edge-seeded flood/color distance segmentation
    onProgress?.({ stage: "Running local edge-aware segmentation...", percent: 75 });
    const ctx = sourceCanvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    const imgData = ctx.getImageData(0, 0, width, height).data;

    // Sample top-left & top-right corners for background color
    const tl = [imgData[0], imgData[1], imgData[2]];
    const trIdx = (width - 1) * 4;
    const tr = [imgData[trIdx], imgData[trIdx + 1], imgData[trIdx + 2]];
    const bgR = Math.round((tl[0] + tr[0]) / 2);
    const bgG = Math.round((tl[1] + tr[1]) / 2);
    const bgB = Math.round((tl[2] + tr[2]) / 2);

    const alphaMask = new Uint8ClampedArray(width * height);
    const tol = 46;
    const feather = 20;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        const p = idx * 4;
        const dr = imgData[p] - bgR;
        const dg = imgData[p + 1] - bgG;
        const db = imgData[p + 2] - bgB;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);

        // Protect center face/torso region from accidental removal
        const nx = (x / width - 0.5) * 2;
        const ny = (y / height - 0.52) * 2;
        const inCoreSubject = nx * nx * 2.4 + ny * ny * 1.1 < 0.55;

        if (inCoreSubject) {
          alphaMask[idx] = 255;
        } else if (dist <= tol) {
          alphaMask[idx] = 0;
        } else if (dist < tol + feather) {
          alphaMask[idx] = Math.round(((dist - tol) / feather) * 255);
        } else {
          alphaMask[idx] = 255;
        }
      }
    }

    onProgress?.({ stage: "Complete", percent: 100 });
    return { alphaMask, width, height, engine: "Local Edge Fallback" };
  }
}

