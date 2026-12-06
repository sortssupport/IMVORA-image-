import {
  runAdaptiveTargetCompression,
  type CompressibleMime,
} from "@/lib/adaptive-compressor";

export interface CompressorWorkerRequest {
  id: string;
  file: File;
  mode: "quality" | "target";
  targetMime: CompressibleMime;
  quality: number;
  targetBytes?: number;
  maxWidth?: number;
  preserveTransparency?: boolean;
  backgroundFill?: string;
}

export interface CompressorWorkerResponse {
  id: string;
  ok: boolean;
  error?: string;
  blob?: Blob;
  width?: number;
  height?: number;
  originalWidth?: number;
  originalHeight?: number;
  usedMime?: CompressibleMime;
  targetReached?: boolean;
}

async function encodeBitmapOffscreen(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  mime: CompressibleMime,
  quality: number,
  backgroundFill?: string
): Promise<Blob> {
  if (typeof OffscreenCanvas === "undefined") {
    throw new Error("OffscreenCanvas is unavailable");
  }

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d", { alpha: mime !== "image/jpeg" });
  if (!ctx) {
    throw new Error("OffscreenCanvas 2D context is unavailable");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (mime === "image/jpeg") {
    ctx.fillStyle = backgroundFill || "#ffffff";
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.clearRect(0, 0, width, height);
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  const blob = await canvas.convertToBlob({ type: mime, quality });

  // Some browsers silently fall back to image/png if WebP/AVIF isn't supported in OffscreenCanvas
  if (blob.type && blob.type !== mime) {
    throw new Error(`OffscreenCanvas fell back from ${mime} to ${blob.type}`);
  }

  return blob;
}

self.onmessage = async (event: MessageEvent<CompressorWorkerRequest>) => {
  const req = event.data;
  let bitmap: ImageBitmap | null = null;

  try {
    bitmap = await createImageBitmap(req.file);
    const originalWidth = bitmap.width;
    const originalHeight = bitmap.height;

    if (req.mode === "target" && req.targetBytes) {
      const result = await runAdaptiveTargetCompression({
        originalWidth,
        originalHeight,
        targetMime: req.targetMime,
        targetBytes: req.targetBytes,
        maxWidth: req.maxWidth,
        preserveTransparency: req.preserveTransparency,
        encode: (w, h, mime, q) =>
          encodeBitmapOffscreen(bitmap!, w, h, mime, q, req.backgroundFill),
      });

      const response: CompressorWorkerResponse = {
        id: req.id,
        ok: true,
        blob: result.blob,
        width: result.width,
        height: result.height,
        originalWidth: result.originalWidth,
        originalHeight: result.originalHeight,
        usedMime: result.usedMime,
        targetReached: result.targetReached,
      };
      self.postMessage(response);
      return;
    }

    let outW = originalWidth;
    let outH = originalHeight;
    if (req.maxWidth && req.maxWidth > 0 && outW > req.maxWidth) {
      const ratio = req.maxWidth / outW;
      outW = Math.max(1, Math.round(outW * ratio));
      outH = Math.max(1, Math.round(outH * ratio));
    }

    const blob = await encodeBitmapOffscreen(
      bitmap,
      outW,
      outH,
      req.targetMime,
      req.quality,
      req.backgroundFill
    );

    const response: CompressorWorkerResponse = {
      id: req.id,
      ok: true,
      blob,
      width: outW,
      height: outH,
      originalWidth,
      originalHeight,
      usedMime: req.targetMime,
      targetReached: true,
    };
    self.postMessage(response);
  } catch (err) {
    const response: CompressorWorkerResponse = {
      id: req.id,
      ok: false,
      error: err instanceof Error ? err.message : "Worker compression failed",
    };
    self.postMessage(response);
  } finally {
    if (bitmap) {
      bitmap.close();
    }
  }
};

