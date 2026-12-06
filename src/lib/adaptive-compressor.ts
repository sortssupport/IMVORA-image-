export type CompressibleMime = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

export interface AdaptiveTargetResult {
  blob: Blob;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  usedMime: CompressibleMime;
  targetReached: boolean;
  qualityUsed: number;
}

export type FrameEncoder = (
  width: number,
  height: number,
  mime: CompressibleMime,
  quality: number
) => Promise<Blob>;

/**
 * Adaptive target-size compression algorithm:
 * 1. Binary-searches quality at the highest resolution first to maximize visual fidelity.
 * 2. If minimum acceptable quality still exceeds targetBytes, progressively downscales
 *    dimensions while preserving aspect ratio using area-based step estimation.
 * 3. Strictly validates `blob.size < targetBytes` (never reports success if >= targetBytes).
 */
export async function runAdaptiveTargetCompression(params: {
  originalWidth: number;
  originalHeight: number;
  targetMime: CompressibleMime;
  targetBytes: number;
  maxWidth?: number;
  preserveTransparency?: boolean;
  minDimension?: number;
  encode: FrameEncoder;
}): Promise<AdaptiveTargetResult> {
  const {
    originalWidth,
    originalHeight,
    targetMime,
    targetBytes,
    maxWidth,
    preserveTransparency = true,
    minDimension = 64,
    encode,
  } = params;

  // PNG is lossless via Canvas; for strict target sizes, use WebP (keeps alpha) or JPEG
  let effectiveMime: CompressibleMime = targetMime;
  if (targetMime === "image/png") {
    effectiveMime = preserveTransparency ? "image/webp" : "image/jpeg";
  }

  let baseW = originalWidth;
  let baseH = originalHeight;
  if (maxWidth && maxWidth > 0 && baseW > maxWidth) {
    const ratio = maxWidth / baseW;
    baseW = Math.max(1, Math.round(baseW * ratio));
    baseH = Math.max(1, Math.round(baseH * ratio));
  }

  let smallestOverall: {
    blob: Blob;
    width: number;
    height: number;
    quality: number;
  } | null = null;

  let scale = 1.0;
  const maxScaleSteps = 12;

  for (let step = 0; step < maxScaleSteps; step++) {
    const outW = Math.max(1, Math.round(baseW * scale));
    const outH = Math.max(1, Math.round(baseH * scale));

    // At full/near-full resolution keep higher quality floor; allow lower floor only if needed
    const qualityFloor = step < 2 ? 0.15 : step < 5 ? 0.1 : 0.05;
    const qualityCeiling = 0.95;

    // Quick check at qualityFloor before running full binary search at this resolution
    const floorBlob = await encode(outW, outH, effectiveMime, qualityFloor);
    if (!smallestOverall || floorBlob.size < smallestOverall.blob.size) {
      smallestOverall = { blob: floorBlob, width: outW, height: outH, quality: qualityFloor };
    }

    if (floorBlob.size < targetBytes) {
      // Target is achievable at this resolution! Binary search for highest quality < targetBytes
      let low = qualityFloor;
      let high = qualityCeiling;
      let bestAtTier = { blob: floorBlob, width: outW, height: outH, quality: qualityFloor };

      // Check ceiling first in case high quality already fits
      const ceilBlob = await encode(outW, outH, effectiveMime, qualityCeiling);
      if (ceilBlob.size < targetBytes) {
        return {
          blob: ceilBlob,
          width: outW,
          height: outH,
          originalWidth,
          originalHeight,
          usedMime: effectiveMime,
          targetReached: true,
          qualityUsed: qualityCeiling,
        };
      }

      for (let iter = 0; iter < 8; iter++) {
        const mid = (low + high) / 2;
        const midBlob = await encode(outW, outH, effectiveMime, mid);

        if (!smallestOverall || midBlob.size < smallestOverall.blob.size) {
          smallestOverall = { blob: midBlob, width: outW, height: outH, quality: mid };
        }

        if (midBlob.size < targetBytes) {
          bestAtTier = { blob: midBlob, width: outW, height: outH, quality: mid };
          low = mid;
        } else {
          high = mid;
        }
      }

      return {
        blob: bestAtTier.blob,
        width: bestAtTier.width,
        height: bestAtTier.height,
        originalWidth,
        originalHeight,
        usedMime: effectiveMime,
        targetReached: true,
        qualityUsed: bestAtTier.quality,
      };
    }

    // Stop downscaling if we've reached the minimum practical dimension
    if (Math.min(outW, outH) <= minDimension) {
      break;
    }

    // Estimate next scale from area/byte ratio, clamped for smooth convergence
    const estimatedRatio = Math.sqrt((targetBytes * 0.85) / Math.max(1, floorBlob.size));
    const nextStepFactor = Math.min(0.84, Math.max(0.45, estimatedRatio));
    scale = scale * nextStepFactor;

    if (Math.min(Math.round(baseW * scale), Math.round(baseH * scale)) < minDimension) {
      scale = minDimension / Math.min(baseW, baseH);
      // Avoid infinite loop if already at minDimension
      if (Math.round(baseW * scale) === outW && Math.round(baseH * scale) === outH) {
        break;
      }
    }
  }

  const fallback = smallestOverall!;
  return {
    blob: fallback.blob,
    width: fallback.width,
    height: fallback.height,
    originalWidth,
    originalHeight,
    usedMime: effectiveMime,
    targetReached: fallback.blob.size < targetBytes,
    qualityUsed: fallback.quality,
  };
}

