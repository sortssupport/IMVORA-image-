export interface LoadedImage {
  img: HTMLImageElement;
  width: number;
  height: number;
  objectUrl: string;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function getFileBaseName(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot > 0 ? filename.slice(0, lastDot) : filename;
}

export function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        objectUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Failed to decode image: ${file.name}`));
    };
    img.src = objectUrl;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality = 0.9
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Browser could not encode ${mimeType}`));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function checkAvifEncodeSupport(): boolean {
  if (typeof document === "undefined") return false;
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  return canvas.toDataURL("image/avif").startsWith("data:image/avif");
}

export function checkWebpEncodeSupport(): boolean {
  if (typeof document === "undefined") return false;
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  return canvas.toDataURL("image/webp").startsWith("data:image/webp");
}

export async function processImageConversion(
  file: File,
  targetMime: "image/png" | "image/jpeg" | "image/webp" | "image/avif",
  options?: {
    quality?: number;
    width?: number;
    height?: number;
    backgroundFill?: string;
  }
): Promise<{ blob: Blob; width: number; height: number }> {
  const loaded = await loadImageFromFile(file);
  try {
    const targetW = options?.width ?? loaded.width;
    const targetH = options?.height ?? loaded.height;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(targetW));
    canvas.height = Math.max(1, Math.round(targetH));

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (targetMime === "image/jpeg" || options?.backgroundFill) {
      ctx.fillStyle = options?.backgroundFill || "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(loaded.img, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, targetMime, options?.quality ?? 0.9);
    return { blob, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(loaded.objectUrl);
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

import {
  runAdaptiveTargetCompression,
  type CompressibleMime,
} from "@/lib/adaptive-compressor";
import type {
  CompressorWorkerRequest,
  CompressorWorkerResponse,
} from "@/workers/compressor.worker";

export type { CompressibleMime };

function tryCompressInWorker(req: Omit<CompressorWorkerRequest, "id">): Promise<{
  blob: Blob;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  usedMime: CompressibleMime;
  targetReached: boolean;
}> {
  return new Promise((resolve, reject) => {
    if (
      typeof Worker === "undefined" ||
      typeof OffscreenCanvas === "undefined" ||
      typeof createImageBitmap === "undefined"
    ) {
      reject(new Error("Worker compression unavailable"));
      return;
    }

    let worker: Worker;
    try {
      worker = new Worker(new URL("../workers/compressor.worker.ts", import.meta.url));
    } catch (err) {
      reject(err instanceof Error ? err : new Error("Failed to spawn compressor worker"));
      return;
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const cleanup = () => {
      worker.terminate();
    };

    worker.onmessage = (event: MessageEvent<CompressorWorkerResponse>) => {
      const res = event.data;
      if (res.id !== id) return;
      cleanup();
      if (
        res.ok &&
        res.blob &&
        res.width &&
        res.height &&
        res.originalWidth &&
        res.originalHeight &&
        res.usedMime
      ) {
        resolve({
          blob: res.blob,
          width: res.width,
          height: res.height,
          originalWidth: res.originalWidth,
          originalHeight: res.originalHeight,
          usedMime: res.usedMime,
          targetReached: Boolean(res.targetReached),
        });
      } else {
        reject(new Error(res.error || "Worker compression failed"));
      }
    };

    worker.onerror = (err) => {
      cleanup();
      reject(new Error(err.message || "Worker execution error"));
    };

    worker.postMessage({ ...req, id });
  });
}

export async function compressImageWithBitmap(
  file: File,
  targetMime: CompressibleMime,
  options: {
    quality: number; // 0.01 - 1.0
    maxWidth?: number;
    maxHeight?: number;
    backgroundFill?: string;
  }
): Promise<{ blob: Blob; width: number; height: number; originalWidth: number; originalHeight: number }> {
  let bitmap: ImageBitmap | null = null;
  let fallbackImg: LoadedImage | null = null;

  try {
    let srcWidth = 0;
    let srcHeight = 0;

    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(file);
        srcWidth = bitmap.width;
        srcHeight = bitmap.height;
      } catch {
        bitmap = null;
      }
    }

    if (!bitmap) {
      fallbackImg = await loadImageFromFile(file);
      srcWidth = fallbackImg.width;
      srcHeight = fallbackImg.height;
    }

    let outW = srcWidth;
    let outH = srcHeight;

    // Preserve dimensions unless resizing is explicitly requested
    if (options.maxWidth && options.maxWidth > 0 && outW > options.maxWidth) {
      const ratio = options.maxWidth / outW;
      outW = Math.max(1, Math.round(outW * ratio));
      outH = Math.max(1, Math.round(outH * ratio));
    }
    if (options.maxHeight && options.maxHeight > 0 && outH > options.maxHeight) {
      const ratio = options.maxHeight / outH;
      outW = Math.max(1, Math.round(outW * ratio));
      outH = Math.max(1, Math.round(outH * ratio));
    }

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext("2d", { alpha: targetMime !== "image/jpeg" });
    if (!ctx) throw new Error("Canvas 2D context is unavailable");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Only fill background for opaque JPEG; maintain transparency for PNG, WebP, AVIF
    if (targetMime === "image/jpeg") {
      ctx.fillStyle = options.backgroundFill || "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
    } else {
      ctx.clearRect(0, 0, outW, outH);
    }

    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, outW, outH);
    } else if (fallbackImg) {
      ctx.drawImage(fallbackImg.img, 0, 0, outW, outH);
    }

    const blob = await canvasToBlob(canvas, targetMime, options.quality);
    return {
      blob,
      width: outW,
      height: outH,
      originalWidth: srcWidth,
      originalHeight: srcHeight,
    };
  } finally {
    if (bitmap) {
      bitmap.close();
    }
    if (fallbackImg) {
      URL.revokeObjectURL(fallbackImg.objectUrl);
    }
  }
}

export async function compressToTargetSize(
  file: File,
  targetMime: CompressibleMime,
  targetBytes: number,
  options?: {
    maxWidth?: number;
    preserveTransparency?: boolean;
  }
): Promise<{
  blob: Blob;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  usedMime: CompressibleMime;
  targetReached: boolean;
}> {
  try {
    return await tryCompressInWorker({
      file,
      mode: "target",
      targetMime,
      quality: 0.9,
      targetBytes,
      maxWidth: options?.maxWidth,
      preserveTransparency: options?.preserveTransparency,
    });
  } catch {
    // Fallback to single-decode main-thread HTMLCanvasElement adaptive compression
  }

  let bitmap: ImageBitmap | null = null;
  let fallbackImg: LoadedImage | null = null;

  try {
    let srcWidth = 0;
    let srcHeight = 0;

    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(file);
        srcWidth = bitmap.width;
        srcHeight = bitmap.height;
      } catch {
        bitmap = null;
      }
    }

    if (!bitmap) {
      fallbackImg = await loadImageFromFile(file);
      srcWidth = fallbackImg.width;
      srcHeight = fallbackImg.height;
    }

    const canvas = document.createElement("canvas");
    const result = await runAdaptiveTargetCompression({
      originalWidth: srcWidth,
      originalHeight: srcHeight,
      targetMime,
      targetBytes,
      maxWidth: options?.maxWidth,
      preserveTransparency: options?.preserveTransparency,
      encode: async (outW, outH, mime, quality) => {
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d", { alpha: mime !== "image/jpeg" });
        if (!ctx) throw new Error("Canvas 2D context is unavailable");

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (mime === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, outW, outH);
        } else {
          ctx.clearRect(0, 0, outW, outH);
        }

        if (bitmap) {
          ctx.drawImage(bitmap, 0, 0, outW, outH);
        } else if (fallbackImg) {
          ctx.drawImage(fallbackImg.img, 0, 0, outW, outH);
        }

        return canvasToBlob(canvas, mime, quality);
      },
    });

    return {
      blob: result.blob,
      width: result.width,
      height: result.height,
      originalWidth: result.originalWidth,
      originalHeight: result.originalHeight,
      usedMime: result.usedMime,
      targetReached: result.targetReached,
    };
  } finally {
    if (bitmap) {
      bitmap.close();
    }
    if (fallbackImg) {
      URL.revokeObjectURL(fallbackImg.objectUrl);
    }
  }
}

export const MAX_RESIZE_DIMENSION = 10000;
export const MAX_RESIZE_PIXELS = 50_000_000; // 50 MP safety cap

export function validateResizeDimensions(width: number, height: number): string | null {
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return "Width and height must be valid numbers.";
  }
  const w = Math.round(width);
  const h = Math.round(height);
  if (w < 1 || h < 1) {
    return "Width and height must be at least 1 pixel.";
  }
  if (w > MAX_RESIZE_DIMENSION || h > MAX_RESIZE_DIMENSION) {
    return `Dimensions cannot exceed ${MAX_RESIZE_DIMENSION.toLocaleString()} px per side.`;
  }
  if (w * h > MAX_RESIZE_PIXELS) {
    return `Total pixel count (${(w * h).toLocaleString()} px) exceeds the 50 MP browser memory safety limit.`;
  }
  return null;
}

export async function resizeImageWithCanvas(
  file: File,
  targetMime: "image/png" | "image/jpeg" | "image/webp",
  options: {
    width?: number;
    height?: number;
    percent?: number;
    quality?: number;
    backgroundFill?: string;
  }
): Promise<{
  blob: Blob;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
}> {
  let bitmap: ImageBitmap | null = null;
  let fallbackImg: LoadedImage | null = null;

  try {
    let origW = 0;
    let origH = 0;

    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(file);
        origW = bitmap.width;
        origH = bitmap.height;
      } catch {
        bitmap = null;
      }
    }

    if (!bitmap) {
      fallbackImg = await loadImageFromFile(file);
      origW = fallbackImg.width;
      origH = fallbackImg.height;
    }

    let targetW = origW;
    let targetH = origH;

    if (options.percent !== undefined) {
      targetW = Math.max(1, Math.round((origW * options.percent) / 100));
      targetH = Math.max(1, Math.round((origH * options.percent) / 100));
    } else if (options.width !== undefined && options.height !== undefined) {
      targetW = Math.round(options.width);
      targetH = Math.round(options.height);
    }

    const validationError = validateResizeDimensions(targetW, targetH);
    if (validationError) {
      throw new Error(validationError);
    }

    const quality = options.quality ?? 0.92;
    const isJpeg = targetMime === "image/jpeg";

    // Prefer OffscreenCanvas when available
    if (typeof OffscreenCanvas !== "undefined") {
      const offscreen = new OffscreenCanvas(targetW, targetH);
      const ctx = offscreen.getContext("2d", { alpha: !isJpeg });
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        if (isJpeg) {
          ctx.fillStyle = options.backgroundFill || "#ffffff";
          ctx.fillRect(0, 0, targetW, targetH);
        } else {
          ctx.clearRect(0, 0, targetW, targetH);
        }
        if (bitmap) {
          ctx.drawImage(bitmap, 0, 0, targetW, targetH);
        } else if (fallbackImg) {
          ctx.drawImage(fallbackImg.img, 0, 0, targetW, targetH);
        }
        const blob = await offscreen.convertToBlob({ type: targetMime, quality });
        return { blob, width: targetW, height: targetH, originalWidth: origW, originalHeight: origH };
      }
    }

    // Fallback to standard HTMLCanvasElement
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d", { alpha: !isJpeg });
    if (!ctx) throw new Error("Canvas 2D context is unavailable");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (isJpeg) {
      ctx.fillStyle = options.backgroundFill || "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);
    } else {
      ctx.clearRect(0, 0, targetW, targetH);
    }

    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    } else if (fallbackImg) {
      ctx.drawImage(fallbackImg.img, 0, 0, targetW, targetH);
    }

    const blob = await canvasToBlob(canvas, targetMime, quality);
    return { blob, width: targetW, height: targetH, originalWidth: origW, originalHeight: origH };
  } finally {
    if (bitmap) bitmap.close();
    if (fallbackImg) URL.revokeObjectURL(fallbackImg.objectUrl);
  }
}

