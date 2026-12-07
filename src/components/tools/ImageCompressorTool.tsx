"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  checkAvifEncodeSupport,
  compressImageWithBitmap,
  compressToTargetSize,
  downloadBlob,
  formatBytes,
  getFileBaseName,
  loadImageFromFile,
  type CompressibleMime,
} from "@/lib/image-processing";
import { trackEvent } from "@/lib/analytics";
import { Dropzone } from "@/components/Dropzone";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { AdSlot } from "@/components/ads/AdSlot";

type QualityPresetId = "original" | "best" | "high" | "balanced" | "small" | "custom";
type TargetPreset = "none" | "50kb" | "100kb" | "200kb" | "500kb" | "custom";
type OutputFormatOption = "original" | CompressibleMime;

interface CompressedResult {
  id: string;
  originalFile: File;
  originalName: string;
  originalSize: number;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  originalMime: CompressibleMime;
  outputName: string;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  outputMime: CompressibleMime;
  width: number;
  height: number;
  isExactOriginal: boolean;
  targetBytesApplied?: number;
  targetAchieved?: boolean;
  targetMissed?: boolean;
}

const QUALITY_OPTIONS: {
  id: QualityPresetId;
  label: string;
  description: string;
  quality?: number;
}[] = [
  {
    id: "original",
    label: "Original",
    description: "Preserve original image bytes, format, colors, and metadata.",
  },
  {
    id: "best",
    label: "Best",
    description: "95% quality — virtually indistinguishable from original.",
    quality: 95,
  },
  {
    id: "high",
    label: "High",
    description: "85% quality — sharp detail with noticeable size savings.",
    quality: 85,
  },
  {
    id: "balanced",
    label: "Balanced",
    description: "75% quality — great everyday balance of size and clarity.",
    quality: 75,
  },
  {
    id: "small",
    label: "Small File",
    description: "50% quality — smallest file size; fine details may soften.",
    quality: 50,
  },
  {
    id: "custom",
    label: "Custom",
    description: "Choose an exact quality from 1% to 100%.",
    quality: 80,
  },
];

const TARGET_PRESETS: { id: TargetPreset; label: string; bytes?: number }[] = [
  { id: "none", label: "No Target" },
  { id: "50kb", label: "Under 50 KB", bytes: 50_000 },
  { id: "100kb", label: "Under 100 KB", bytes: 100_000 },
  { id: "200kb", label: "Under 200 KB", bytes: 200_000 },
  { id: "500kb", label: "Under 500 KB", bytes: 500_000 },
  { id: "custom", label: "Custom Size" },
];

const SUPPORTED_INPUT_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MIME_TO_EXT: Record<CompressibleMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MIME_TO_LABEL: Record<CompressibleMime, string> = {
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/avif": "AVIF",
};

function resolveOriginalMime(fileType: string, fileName: string): CompressibleMime | null {
  const lowerType = fileType.toLowerCase();
  if (lowerType === "image/jpeg" || lowerType === "image/jpg") return "image/jpeg";
  if (lowerType === "image/png") return "image/png";
  if (lowerType === "image/webp") return "image/webp";
  if (lowerType === "image/avif") return "image/avif";

  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "avif") return "image/avif";
  return null;
}

export interface ImageCompressorToolProps {
  /** Preselect a target file size in KB (used by size-specific landing pages). */
  initialTargetKb?: number;
}

function initialTargetFor(kb?: number): TargetPreset {
  if (!kb) return "none";
  return TARGET_PRESETS.find((p) => p.bytes === kb * 1_000)?.id ?? "custom";
}

export function ImageCompressorTool({ initialTargetKb }: ImageCompressorToolProps = {}) {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const avifSupported = useSyncExternalStore(
    () => () => {},
    () => checkAvifEncodeSupport(),
    () => true
  );

  // Quality & Target Size (Original is default)
  const [preset, setPreset] = useState<QualityPresetId>("original");
  const [customQuality, setCustomQuality] = useState<number>(80);
  const [targetPreset, setTargetPreset] = useState<TargetPreset>(() =>
    initialTargetFor(initialTargetKb)
  );
  const [customTargetValue, setCustomTargetValue] = useState<number>(() =>
    initialTargetKb && initialTargetFor(initialTargetKb) === "custom" ? initialTargetKb : 150
  );
  const [customTargetUnit, setCustomTargetUnit] = useState<"KB" | "MB">("KB");

  // Collapsible Advanced Settings
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [outputFormat, setOutputFormat] = useState<OutputFormatOption>("original");
  const [preserveTransparency, setPreserveTransparency] = useState<boolean>(true);
  const [enableResize, setEnableResize] = useState<boolean>(false);
  const [maxWidth, setMaxWidth] = useState<number>(1920);

  // Processing & Results
  const [processing, setProcessing] = useState<boolean>(false);
  const [zipping, setZipping] = useState<boolean>(false);
  const [formatWarnings, setFormatWarnings] = useState<string[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [results, setResults] = useState<CompressedResult[]>([]);

  // Before-and-after modal
  const [compareTarget, setCompareTarget] = useState<CompressedResult | null>(null);
  const [splitPos, setSplitPos] = useState<number>(50);
  const [compareZoom, setCompareZoom] = useState<number>(1);
  const compareBoxRef = useRef<HTMLDivElement>(null);
  const isSlidingRef = useRef<boolean>(false);

  const resultUrlsRef = useRef<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const revokeResults = (list: CompressedResult[]) => {
    list.forEach((r) => {
      URL.revokeObjectURL(r.outputUrl);
      resultUrlsRef.current.delete(r.outputUrl);
    });
  };

  useEffect(() => {
    const urls = resultUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const handleValidatedFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    const valid: File[] = [];
    const warnings: string[] = [];

    for (const file of incoming) {
      const mime = resolveOriginalMime(file.type, file.name);
      if (!mime || !SUPPORTED_INPUT_MIMES.has(mime)) {
        warnings.push(`"${file.name}" is not supported. Please use JPG, JPEG, PNG, WebP, or AVIF.`);
        continue;
      }
      if (mime === "image/avif" && !avifSupported) {
        warnings.push(`"${file.name}" is an AVIF file. Support depends on your browser.`);
      }
      valid.push(file);
    }

    setFormatWarnings(warnings);
    if (valid.length > 0) addFiles(valid);
  };

  const targetBytes = useMemo(() => {
    if (targetPreset === "none") return null;
    if (targetPreset === "custom") {
      const safeVal = Math.max(1, customTargetValue || 1);
      return customTargetUnit === "MB"
        ? Math.round(safeVal * 1_000_000)
        : Math.round(safeVal * 1_000);
    }
    return TARGET_PRESETS.find((p) => p.id === targetPreset)?.bytes ?? null;
  }, [targetPreset, customTargetValue, customTargetUnit]);

  const activeQualityPercent =
    preset === "custom"
      ? customQuality
      : QUALITY_OPTIONS.find((o) => o.id === preset)?.quality ?? 100;

  const requiresProcessingForOriginal =
    preset === "original" &&
    (targetBytes !== null || enableResize || outputFormat !== "original");

  const handleCompressAll = async () => {
    if (images.length === 0) return;
    setProcessing(true);
    setFileErrors({});
    trackEvent("tool_use", { tool: "image-compressor", count: images.length });

    const nextResults: CompressedResult[] = [];
    const nextErrors: Record<string, string> = {};

    for (const item of images) {
      try {
        const originalMime = resolveOriginalMime(item.type, item.name);
        if (!originalMime) {
          nextErrors[item.id] = "Unsupported image format.";
          continue;
        }

        // Exact Original Mode: bypass Canvas & canvas.toBlob() completely
        if (
          preset === "original" &&
          !targetBytes &&
          !enableResize &&
          outputFormat === "original"
        ) {
          const loaded = await loadImageFromFile(item.file);
          const origW = loaded.width;
          const origH = loaded.height;
          URL.revokeObjectURL(loaded.objectUrl);

          const exactBlob = new Blob([item.file], { type: item.file.type || originalMime });
          const outputUrl = URL.createObjectURL(exactBlob);
          resultUrlsRef.current.add(outputUrl);

          nextResults.push({
            id: item.id,
            originalFile: item.file,
            originalName: item.name,
            originalSize: item.size,
            originalUrl: item.previewUrl,
            originalWidth: origW,
            originalHeight: origH,
            originalMime,
            outputName: item.name,
            outputBlob: exactBlob,
            outputUrl,
            outputSize: exactBlob.size,
            outputMime: originalMime,
            width: origW,
            height: origH,
            isExactOriginal: true,
          });
          continue;
        }

        let desiredMime: CompressibleMime =
          outputFormat === "original" ? originalMime : outputFormat;

        if (!preserveTransparency && desiredMime === "image/png") {
          desiredMime = "image/jpeg";
        }

        if (desiredMime === "image/avif" && !avifSupported) {
          nextErrors[item.id] =
            "Your browser cannot encode AVIF files. Choose WebP or JPG in Advanced Settings.";
          continue;
        }

        let finalBlob: Blob;
        let finalWidth: number;
        let finalHeight: number;
        let origWidth: number;
        let origHeight: number;
        let finalMime: CompressibleMime = desiredMime;
        let targetMissed = false;

        if (targetBytes) {
          const res = await compressToTargetSize(item.file, desiredMime, targetBytes, {
            maxWidth: enableResize ? maxWidth : undefined,
            preserveTransparency,
          });
          finalBlob = res.blob;
          finalWidth = res.width;
          finalHeight = res.height;
          origWidth = res.originalWidth;
          origHeight = res.originalHeight;
          finalMime = res.usedMime;
          targetMissed = !res.targetReached;
        } else {
          // Pass selected quality value directly to the encoder (0.01 - 1.0)
          const qualityFraction = Math.max(0.01, Math.min(1, activeQualityPercent / 100));
          const res = await compressImageWithBitmap(item.file, finalMime, {
            quality: qualityFraction,
            maxWidth: enableResize ? maxWidth : undefined,
            backgroundFill: finalMime === "image/jpeg" ? "#ffffff" : undefined,
          });
          finalBlob = res.blob;
          finalWidth = res.width;
          finalHeight = res.height;
          origWidth = res.originalWidth;
          origHeight = res.originalHeight;
        }

        // Verify actual output MIME type returned by browser encoder
        const actualMime = resolveOriginalMime(finalBlob.type, `out.${MIME_TO_EXT[finalMime]}`);
        if (actualMime) {
          finalMime = actualMime;
        }

        const outputUrl = URL.createObjectURL(finalBlob);
        resultUrlsRef.current.add(outputUrl);
        const ext = MIME_TO_EXT[finalMime];

        nextResults.push({
          id: item.id,
          originalFile: item.file,
          originalName: item.name,
          originalSize: item.size,
          originalUrl: item.previewUrl,
          originalWidth: origWidth,
          originalHeight: origHeight,
          originalMime,
          outputName: `${getFileBaseName(item.name)}-compressed.${ext}`,
          outputBlob: finalBlob,
          outputUrl,
          outputSize: finalBlob.size,
          outputMime: finalMime,
          width: finalWidth,
          height: finalHeight,
          isExactOriginal: false,
          targetBytesApplied: targetBytes ?? undefined,
          targetAchieved: targetBytes ? !targetMissed && finalBlob.size < targetBytes : undefined,
          targetMissed: targetBytes ? targetMissed || finalBlob.size >= targetBytes : false,
        });
      } catch (err) {
        nextErrors[item.id] =
          err instanceof Error ? err.message : "Could not compress this image.";
        trackEvent("process_error", { tool: "image-compressor", errorType: "compress_failed" });
      }
    }

    setResults((prev) => {
      revokeResults(prev);
      return nextResults;
    });
    setFileErrors(nextErrors);
    setProcessing(false);

    if (nextResults.length > 0) {
      trackEvent("process_success", {
        tool: "image-compressor",
        count: nextResults.length,
      });
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  const handleDownloadAllZip = async () => {
    if (results.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const r of results) {
        let name = r.outputName;
        let idx = 1;
        while (usedNames.has(name)) {
          const dot = r.outputName.lastIndexOf(".");
          name = `${r.outputName.slice(0, dot)}-${idx}${r.outputName.slice(dot)}`;
          idx++;
        }
        usedNames.add(name);
        zip.file(name, r.outputBlob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "imvora-compressed-images.zip");
      trackEvent("download", { tool: "image-compressor", format: "zip" });
    } finally {
      setZipping(false);
    }
  };

  const handleRemoveSingle = (id: string) => {
    setResults((prev) => {
      revokeResults(prev.filter((r) => r.id === id));
      return prev.filter((r) => r.id !== id);
    });
    if (compareTarget?.id === id) setCompareTarget(null);
    removeImage(id);
  };

  const handleResetAll = () => {
    revokeResults(results);
    setResults([]);
    setFileErrors({});
    setFormatWarnings([]);
    setCompareTarget(null);
    clearImages();
  };

  const totals = useMemo(() => {
    if (results.length === 0) return null;
    const orig = results.reduce((acc, r) => acc + r.originalSize, 0);
    const comp = results.reduce((acc, r) => acc + r.outputSize, 0);
    const pct = orig > 0 ? Math.round(((orig - comp) / orig) * 100) : 0;
    const missedCount = results.filter((r) => r.targetMissed).length;
    const achievedCount = results.filter((r) => r.targetAchieved).length;
    return { orig, comp, pct, missedCount, achievedCount };
  }, [results]);

  const updateSplitFromPointer = (clientX: number) => {
    if (!compareBoxRef.current) return;
    const rect = compareBoxRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.max(0, Math.min(100, pct)));
  };

  const hasPngInQueue = images.some(
    (i) => resolveOriginalMime(i.type, i.name) === "image/png"
  );

  return (
    <div className="space-y-6">
      <ErrorBanner
        messages={formatWarnings}
        onDismiss={() => setFormatWarnings([])}
        variant="warning"
      />

      {/* Step 1: Upload Area */}
      {images.length === 0 ? (
        <Dropzone
          onFilesSelected={handleValidatedFiles}
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
          title="Drag and drop your images here"
          subtitle="Supports JPG, JPEG, PNG, WebP, and AVIF. Upload one or multiple images."
          buttonLabel="Choose Images"
        />
      ) : (
        <div className="rounded-2xl sorts-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
              {images.length} {images.length === 1 ? "Image" : "Images"} Selected
            </p>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-lg sorts-btn-secondary px-3 py-1.5 text-xs font-medium cursor-pointer">
                <Plus className="h-3.5 w-3.5" />
                Add Images
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    if (e.target.files) handleValidatedFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 rounded-lg sorts-btn-secondary px-3 py-1.5 text-xs font-medium hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {images.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
              >
                <button
                  type="button"
                  onClick={() => handleRemoveSingle(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="absolute -top-2 -right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white shadow hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
                <div className="aspect-square w-full overflow-hidden rounded-lg checkerboard-bg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-1.5 truncate text-[11px] font-medium text-slate-800 dark:text-[#F8FAFC]">
                  {item.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-[#AAB4D0]">
                  {formatBytes(item.size)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Quality Options */}
      <div className="rounded-2xl sorts-card p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
            1. Choose Quality Level
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {QUALITY_OPTIONS.map((opt) => {
              const selected = preset === opt.id && targetPreset === "none";
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPreset(opt.id);
                    setTargetPreset("none");
                    if (opt.quality !== undefined) {
                      setCustomQuality(opt.quality);
                    }
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-[#7828F5] bg-[#7828F5]/15 ring-1 ring-[#7828F5]"
                      : "border-[var(--border)] hover:border-[#7828F5]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-[#F8FAFC]">
                      {opt.label}
                    </span>
                    {opt.quality !== undefined && (
                      <span className="text-[11px] font-semibold text-[#12D9F5]">
                        {opt.id === "custom" ? `${customQuality}%` : `${opt.quality}%`}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-[#AAB4D0]">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>

          {preset === "custom" && targetPreset === "none" && (
            <div className="mt-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-semibold">Custom Quality (1% – 100%)</span>
                <span className="font-bold text-[#12D9F5]">{customQuality}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={customQuality}
                onChange={(e) => setCustomQuality(Number(e.target.value))}
                className="w-full accent-[#7828F5] cursor-pointer"
              />
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-[#AAB4D0]">
                Note: Lossy 100% re-encoding is not guaranteed to match original file bytes. Use{" "}
                <strong>Original</strong> to keep exact original bytes.
              </p>
            </div>
          )}

          {requiresProcessingForOriginal && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs text-amber-700 dark:text-amber-200">
              <Info className="h-4 w-4 shrink-0" />
              Resizing, format conversion, or target file size requires re-encoding, so the output
              will differ from the original file bytes.
            </p>
          )}

          {hasPngInQueue && outputFormat === "original" && preset !== "original" && !targetBytes && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#12D9F5]/10 border border-[#12D9F5]/30 px-3.5 py-2 text-xs text-slate-700 dark:text-[#12D9F5]">
              <Info className="h-4 w-4 shrink-0" />
              PNG encoding is lossless, so its quality slider does not work like JPEG or WebP. To
              reduce PNG file size significantly, choose <strong>WebP</strong> or{" "}
              <strong>JPG</strong> in Advanced Settings or set a Target File Size.
            </p>
          )}
        </div>

        {/* Step 2B: Target File Size */}
        <div className="pt-5 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
              2. Target File Size{" "}
              <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </h2>
            {targetBytes && (
              <span className="text-xs font-medium text-[#12D9F5]">
                Targeting under {formatBytes(targetBytes)}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {TARGET_PRESETS.map((p) => {
              const active = targetPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTargetPreset(p.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "sorts-gradient text-white border-transparent"
                      : "sorts-btn-secondary"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {targetPreset === "custom" && (
            <div className="mt-3 flex items-center gap-2 max-w-xs">
              <input
                type="number"
                min={5}
                max={50000}
                value={customTargetValue}
                onChange={(e) => setCustomTargetValue(Math.max(1, Number(e.target.value)))}
                aria-label="Custom target size"
                className="w-full rounded-lg sorts-input px-3 py-2 text-sm font-medium"
              />
              <select
                value={customTargetUnit}
                onChange={(e) => setCustomTargetUnit(e.target.value as "KB" | "MB")}
                aria-label="Target size unit"
                className="rounded-lg sorts-input px-3 py-2 text-sm font-medium"
              >
                <option value="KB">KB</option>
                <option value="MB">MB</option>
              </select>
            </div>
          )}
        </div>

        {/* Collapsible Advanced Settings */}
        <div className="pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#AAB4D0] hover:text-[#12D9F5] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Advanced Settings
            {showAdvanced ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl bg-[var(--surface)] p-4 border border-[var(--border)]">
              <div>
                <label className="block text-xs font-medium mb-1">Output Format</label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputFormatOption)}
                  className="w-full rounded-lg sorts-input px-3 py-1.5 text-xs font-medium"
                >
                  <option value="original">Keep Original</option>
                  <option value="image/webp">WebP (.webp)</option>
                  <option value="image/jpeg">JPG (.jpg)</option>
                  <option value="image/png">PNG (.png — Lossless)</option>
                  <option value="image/avif" disabled={!avifSupported}>
                    AVIF {!avifSupported ? "(Unsupported)" : ""}
                  </option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium">Maximum Width (px)</label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[#12D9F5] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableResize}
                      onChange={(e) => setEnableResize(e.target.checked)}
                      className="rounded accent-[#7828F5]"
                    />
                    Resize image
                  </label>
                </div>
                <input
                  type="number"
                  min={64}
                  max={10000}
                  disabled={!enableResize}
                  value={maxWidth}
                  onChange={(e) => setMaxWidth(Math.max(64, Number(e.target.value)))}
                  className="w-full rounded-lg sorts-input px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                />
              </div>

              <div className="flex items-center pt-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveTransparency}
                    onChange={(e) => setPreserveTransparency(e.target.checked)}
                    className="rounded accent-[#7828F5]"
                  />
                  Preserve transparency
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Primary CTA */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-[#AAB4D0]">
            Always processes directly from your original file. Nothing is uploaded.
          </p>
          <button
            type="button"
            disabled={images.length === 0 || processing}
            onClick={handleCompressAll}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl sorts-btn-primary px-6 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : preset === "original" && !requiresProcessingForOriginal ? (
              "Keep Original / Verify"
            ) : (
              "Compress My Images"
            )}
          </button>
        </div>
      </div>

      <AdSlot slotKey="COMPRESSOR_AFTER_CONTROLS" />

      {/* Step 4 & 5: Clear Results */}
      {results.length > 0 && (
        <div ref={resultsRef} className="scroll-mt-20 space-y-4">
          {totals && (
            <div
              className={`rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
                totals.missedCount > 0
                  ? "border-amber-500/40 bg-amber-500/10"
                  : "border-emerald-500/30 bg-emerald-500/10"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  <div>
                    <span className="text-slate-500 dark:text-[#AAB4D0]">Original Size: </span>
                    <strong className="text-slate-900 dark:text-[#F8FAFC]">
                      {formatBytes(totals.orig)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-[#AAB4D0]">Compressed Size: </span>
                    <strong className="text-slate-900 dark:text-[#F8FAFC]">
                      {formatBytes(totals.comp)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-[#AAB4D0]">Space Saved: </span>
                    <strong
                      className={
                        totals.missedCount > 0
                          ? "text-amber-600 dark:text-amber-300"
                          : "text-emerald-600 dark:text-[#12D9F5]"
                      }
                    >
                      {totals.pct >= 0 ? `${totals.pct}%` : `0% (+${Math.abs(totals.pct)}%)`}
                    </strong>
                  </div>
                </div>

                {totals.missedCount > 0 ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-200">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Target not achieved for {totals.missedCount}{" "}
                    {totals.missedCount === 1 ? "image" : "images"} — Further resizing recommended.
                  </p>
                ) : totals.achievedCount > 0 ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Target achieved for all {totals.achievedCount}{" "}
                    {totals.achievedCount === 1 ? "image" : "images"}.
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCompressAll}
                  className="inline-flex items-center gap-1.5 rounded-lg sorts-btn-secondary px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Process Again
                </button>
                {results.length > 1 && (
                  <button
                    type="button"
                    disabled={zipping}
                    onClick={handleDownloadAllZip}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
                  >
                    {zipping ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Archive className="h-3.5 w-3.5" />
                    )}
                    Download All ZIP
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((res) => {
              const savedPct = Math.round(
                ((res.originalSize - res.outputSize) / res.originalSize) * 100
              );
              const errMsg = fileErrors[res.id];

              return (
                <div
                  key={res.id}
                  className="rounded-2xl sorts-card p-4 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] font-medium text-slate-400 mb-1">Original</p>
                        <div className="aspect-square overflow-hidden rounded-lg checkerboard-bg border border-[var(--border)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={res.originalUrl}
                            alt={`Original ${res.originalName}`}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-[#12D9F5] mb-1">Processed</p>
                        <div className="aspect-square overflow-hidden rounded-lg checkerboard-bg border border-[var(--border)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={res.outputUrl}
                            alt={`Processed ${res.outputName}`}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 truncate text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      {res.outputName}
                    </p>

                    <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-2.5 text-[11px]">
                      <div>
                        <span className="block font-semibold text-slate-400">ORIGINAL</span>
                        <span className="block">{formatBytes(res.originalSize)}</span>
                        <span className="block">
                          {res.originalWidth}×{res.originalHeight}
                        </span>
                        <span className="block">{MIME_TO_LABEL[res.originalMime]}</span>
                      </div>
                      <div>
                        <span className="block font-semibold text-[#12D9F5]">PROCESSED</span>
                        <span className="block">{formatBytes(res.outputSize)}</span>
                        <span className="block">
                          {res.width}×{res.height}
                        </span>
                        <span className="block">
                          {MIME_TO_LABEL[res.outputMime]} •{" "}
                          {res.isExactOriginal
                            ? "0% (Exact)"
                            : savedPct >= 0
                            ? `-${savedPct}%`
                            : `+${Math.abs(savedPct)}%`}
                        </span>
                      </div>
                    </div>

                    {res.targetAchieved && res.targetBytesApplied && (
                      <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Target achieved ({formatBytes(res.outputSize)} &lt;{" "}
                        {Math.round(res.targetBytesApplied / 1000)} KB)
                      </p>
                    )}

                    {res.targetMissed && res.targetBytesApplied && (
                      <div className="mt-2 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-2 text-[11px] text-amber-700 dark:text-amber-200 space-y-1.5">
                        <p className="font-semibold flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          Target not achieved • Further resizing recommended
                        </p>
                        <p>
                          Smallest size reached at minimum practical dimension/quality is{" "}
                          <strong>{formatBytes(res.outputSize)}</strong> (target under{" "}
                          {Math.round(res.targetBytesApplied / 1000)} KB). Try enabling{" "}
                          <strong>Resize image</strong> with a smaller max width or switching to{" "}
                          <strong>WebP / JPG</strong>.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const suggestedWidth = Math.max(64, Math.round(res.width * 0.5));
                            setShowAdvanced(true);
                            setEnableResize(true);
                            setMaxWidth(suggestedWidth);
                          }}
                          className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-1 text-[11px] font-semibold hover:bg-amber-500/30 cursor-pointer"
                        >
                          Set Max Width to {Math.max(64, Math.round(res.width * 0.5))}px
                        </button>
                      </div>
                    )}

                    {errMsg && (
                      <p className="mt-2 rounded-lg bg-rose-500/10 border border-rose-500/30 px-2.5 py-1.5 text-xs text-rose-500">
                        {errMsg}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareTarget(res);
                        setSplitPos(50);
                        setCompareZoom(1);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg sorts-btn-secondary px-2.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      Compare
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadBlob(res.originalFile, res.originalName);
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-lg sorts-btn-secondary px-2.5 py-2 text-xs font-semibold cursor-pointer"
                      title="Download Original File"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Original
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadBlob(res.outputBlob, res.outputName);
                        trackEvent("download", {
                          tool: "image-compressor",
                          format: MIME_TO_EXT[res.outputMime],
                        });
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg sorts-btn-primary px-2.5 py-2 text-xs cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Compressed
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Before-and-After Comparison Modal */}
      {compareTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Before and after compression comparison"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          onClick={() => setCompareTarget(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl sorts-card p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Before &amp; After Comparison
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#AAB4D0]">
                  Original ({formatBytes(compareTarget.originalSize)},{" "}
                  {compareTarget.originalWidth}×{compareTarget.originalHeight},{" "}
                  {MIME_TO_LABEL[compareTarget.originalMime]}) vs Processed (
                  {formatBytes(compareTarget.outputSize)}, {compareTarget.width}×
                  {compareTarget.height}, {MIME_TO_LABEL[compareTarget.outputMime]})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareTarget(null)}
                aria-label="Close comparison"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#080B22] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCompareZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
                  disabled={compareZoom <= 1}
                  aria-label="Zoom out"
                  className="rounded-lg sorts-btn-secondary p-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                {[1, 1.5, 2, 3].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setCompareZoom(z)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      compareZoom === z
                        ? "sorts-gradient text-white"
                        : "sorts-btn-secondary"
                    }`}
                  >
                    {Math.round(z * 100)}%
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCompareZoom((z) => Math.min(4, Number((z + 0.5).toFixed(2))))}
                  disabled={compareZoom >= 4}
                  aria-label="Zoom in"
                  className="rounded-lg sorts-btn-secondary p-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                {compareZoom > 1 && (
                  <button
                    type="button"
                    onClick={() => setCompareZoom(1)}
                    aria-label="Reset zoom"
                    className="inline-flex items-center gap-1 rounded-lg sorts-btn-secondary px-2 py-1 text-xs cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
              <span className="text-[11px] text-slate-500 dark:text-[#AAB4D0]">
                Drag slider to compare • Zoom: {Math.round(compareZoom * 100)}%
              </span>
            </div>

            <div className="mx-auto max-h-[60vh] w-full overflow-auto rounded-xl checkerboard-bg border border-[var(--border)]">
              <div
                ref={compareBoxRef}
                style={{
                  width: `${compareZoom * 100}%`,
                  minHeight: "340px",
                }}
                onPointerDown={(e) => {
                  isSlidingRef.current = true;
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  updateSplitFromPointer(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (isSlidingRef.current) updateSplitFromPointer(e.clientX);
                }}
                onPointerUp={() => {
                  isSlidingRef.current = false;
                }}
                className="relative aspect-video w-full select-none touch-none cursor-ew-resize"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={compareTarget.outputUrl}
                  alt="Processed"
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain"
                />

                <div
                  style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  className="absolute inset-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={compareTarget.originalUrl}
                    alt="Original"
                    draggable={false}
                    className="h-full w-full object-contain"
                  />
                </div>

                <span className="pointer-events-none absolute top-3 left-3 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
                  Before • {formatBytes(compareTarget.originalSize)}
                </span>
                <span className="pointer-events-none absolute top-3 right-3 rounded-lg bg-[#7828F5]/90 px-2.5 py-1 text-xs font-semibold text-white">
                  After • {formatBytes(compareTarget.outputSize)}
                </span>

                <div
                  style={{ left: `${splitPos}%` }}
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)]"
                >
                  <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full sorts-gradient text-white border-2 border-white shadow-lg">
                    <Columns2 className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(splitPos)}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                aria-label="Before and after split position"
                className="flex-1 min-w-[160px] accent-[#7828F5] cursor-pointer"
              />
              <button
                type="button"
                onClick={() =>
                  downloadBlob(compareTarget.originalFile, compareTarget.originalName)
                }
                className="inline-flex items-center gap-2 rounded-lg sorts-btn-secondary px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Original
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadBlob(compareTarget.outputBlob, compareTarget.outputName)
                }
                className="inline-flex items-center gap-2 rounded-lg sorts-btn-primary px-4 py-2 text-xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Compressed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
