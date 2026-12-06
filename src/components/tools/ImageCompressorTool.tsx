"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  Loader2,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  checkAvifEncodeSupport,
  compressImageWithBitmap,
  compressToTargetSize,
  downloadBlob,
  formatBytes,
  getFileBaseName,
  type CompressibleMime,
} from "@/lib/image-processing";
import { trackEvent } from "@/lib/analytics";
import { Dropzone } from "@/components/Dropzone";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

type CompressionLevel = "small" | "recommended" | "maximum";
type TargetPreset = "none" | "50kb" | "100kb" | "200kb" | "500kb" | "custom";
type OutputFormatOption = "original" | CompressibleMime;

interface CompressedResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalUrl: string;
  outputName: string;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  outputMime: CompressibleMime;
  width: number;
  height: number;
  targetMissed?: boolean;
}

const COMPRESSION_OPTIONS: {
  id: CompressionLevel;
  title: string;
  description: string;
  quality: number;
}[] = [
  {
    id: "small",
    title: "Small Reduction",
    description: "Preserves the highest practical image quality with a gentle size reduction.",
    quality: 88,
  },
  {
    id: "recommended",
    title: "Recommended",
    description: "Best everyday balance of crisp image quality and smaller file size.",
    quality: 74,
  },
  {
    id: "maximum",
    title: "Maximum Reduction",
    description: "Prioritizes the smallest practical file size. Image quality may decrease.",
    quality: 42,
  },
];

const TARGET_PRESETS: { id: TargetPreset; label: string; bytes?: number }[] = [
  { id: "none", label: "No Target" },
  { id: "50kb", label: "Under 50 KB", bytes: 50 * 1024 },
  { id: "100kb", label: "Under 100 KB", bytes: 100 * 1024 },
  { id: "200kb", label: "Under 200 KB", bytes: 200 * 1024 },
  { id: "500kb", label: "Under 500 KB", bytes: 500 * 1024 },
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

export function ImageCompressorTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const avifSupported = useSyncExternalStore(
    () => () => {},
    () => checkAvifEncodeSupport(),
    () => true
  );

  // Simple controls
  const [level, setLevel] = useState<CompressionLevel>("recommended");
  const [targetPreset, setTargetPreset] = useState<TargetPreset>("none");
  const [customTargetValue, setCustomTargetValue] = useState<number>(150);
  const [customTargetUnit, setCustomTargetUnit] = useState<"KB" | "MB">("KB");

  // Collapsible Advanced Settings
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [customQuality, setCustomQuality] = useState<number>(74);
  const [qualityOverridden, setQualityOverridden] = useState<boolean>(false);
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
  const compareBoxRef = useRef<HTMLDivElement>(null);
  const isSlidingRef = useRef<boolean>(false);

  const resultUrlsRef = useRef<Set<string>>(new Set());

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
        ? Math.round(safeVal * 1024 * 1024)
        : Math.round(safeVal * 1024);
    }
    return TARGET_PRESETS.find((p) => p.id === targetPreset)?.bytes ?? null;
  }, [targetPreset, customTargetValue, customTargetUnit]);

  const effectiveQuality = qualityOverridden
    ? customQuality
    : COMPRESSION_OPTIONS.find((o) => o.id === level)?.quality ?? 74;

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

        let desiredMime: CompressibleMime =
          outputFormat === "original" ? originalMime : outputFormat;

        if (!preserveTransparency && desiredMime === "image/png") {
          desiredMime = "image/jpeg";
        }

        if (desiredMime === "image/avif" && !avifSupported) {
          nextErrors[item.id] =
            "Your browser cannot encode AVIF files. Open Advanced Settings and choose WebP or JPG.";
          continue;
        }

        let finalBlob: Blob;
        let finalWidth: number;
        let finalHeight: number;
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
          finalMime = res.usedMime;
          targetMissed = !res.targetReached;
        } else {
          // If user chose Maximum Reduction on a lossless PNG with "Keep Original", switch to WebP so it actually shrinks while preserving transparency
          if (level === "maximum" && outputFormat === "original" && originalMime === "image/png") {
            finalMime = preserveTransparency ? "image/webp" : "image/jpeg";
          }

          const res = await compressImageWithBitmap(item.file, finalMime, {
            quality: effectiveQuality / 100,
            maxWidth: enableResize ? maxWidth : undefined,
            backgroundFill: finalMime === "image/jpeg" ? "#ffffff" : undefined,
          });
          finalBlob = res.blob;
          finalWidth = res.width;
          finalHeight = res.height;
        }

        const outputUrl = URL.createObjectURL(finalBlob);
        resultUrlsRef.current.add(outputUrl);
        const ext = MIME_TO_EXT[finalMime];

        nextResults.push({
          id: item.id,
          originalName: item.name,
          originalSize: item.size,
          originalUrl: item.previewUrl,
          outputName: `${getFileBaseName(item.name)}-compressed.${ext}`,
          outputBlob: finalBlob,
          outputUrl,
          outputSize: finalBlob.size,
          outputMime: finalMime,
          width: finalWidth,
          height: finalHeight,
          targetMissed,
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
      downloadBlob(zipBlob, "sorts-compressed-images.zip");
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
    return { orig, comp, pct };
  }, [results]);

  const updateSplitFromPointer = (clientX: number) => {
    if (!compareBoxRef.current) return;
    const rect = compareBoxRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.max(0, Math.min(100, pct)));
  };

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
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              {images.length} {images.length === 1 ? "Image" : "Images"} Selected
            </p>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-rose-600 cursor-pointer"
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
                className="group relative rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-1.5"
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
                <p className="mt-1.5 truncate text-[11px] font-medium text-slate-800 dark:text-zinc-200">
                  {item.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                  {formatBytes(item.size)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: How small do you want your images? */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
            1. Choose Compression Level
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {COMPRESSION_OPTIONS.map((opt) => {
              const selected = level === opt.id && targetPreset === "none";
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLevel(opt.id);
                    setTargetPreset("none");
                    setQualityOverridden(false);
                    setCustomQuality(opt.quality);
                  }}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 ring-1 ring-indigo-600"
                      : "border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {opt.title}
                    </span>
                    {opt.id === "recommended" && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>

          {level === "maximum" && targetPreset === "none" && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Maximum Reduction makes files as small as possible, so fine image details may look
              softer.
            </p>
          )}
        </div>

        {/* Step 2B: Target File Size */}
        <div className="pt-5 border-t border-slate-100 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              2. Target File Size <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </h2>
            {targetBytes && (
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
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
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 hover:border-indigo-400"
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
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm font-medium"
              />
              <select
                value={customTargetUnit}
                onChange={(e) => setCustomTargetUnit(e.target.value as "KB" | "MB")}
                aria-label="Target size unit"
                className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm font-medium"
              >
                <option value="KB">KB</option>
                <option value="MB">MB</option>
              </select>
            </div>
          )}
        </div>

        {/* Collapsible Advanced Settings */}
        <div className="pt-4 border-t border-slate-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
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
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 rounded-xl bg-slate-50 dark:bg-zinc-950 p-4 border border-slate-200/80 dark:border-zinc-800">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-zinc-300">
                    Image Quality
                  </label>
                  <span className="text-xs font-semibold text-indigo-600">
                    {effectiveQuality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={effectiveQuality}
                  onChange={(e) => {
                    setCustomQuality(Number(e.target.value));
                    setQualityOverridden(true);
                  }}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                  Output Format
                </label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputFormatOption)}
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium"
                >
                  <option value="original">Keep Original</option>
                  <option value="image/webp">WebP</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/avif" disabled={!avifSupported}>
                    AVIF {!avifSupported ? "(Unsupported)" : ""}
                  </option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-zinc-300">
                    Maximum Width (px)
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableResize}
                      onChange={(e) => setEnableResize(e.target.checked)}
                      className="rounded accent-indigo-600"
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
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                />
              </div>

              <div className="flex items-center pt-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveTransparency}
                    onChange={(e) => setPreserveTransparency(e.target.checked)}
                    className="rounded accent-indigo-600"
                  />
                  Preserve transparency
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Primary CTA */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Everything runs in your browser. Your images never leave your device.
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
                Compressing...
              </>
            ) : (
              "Compress My Images"
            )}
          </button>
        </div>
      </div>

      {/* Step 4 & 5: Clear Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          {totals && (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div>
                  <span className="text-slate-500 dark:text-zinc-400">Original Size: </span>
                  <strong className="text-slate-900 dark:text-zinc-100">
                    {formatBytes(totals.orig)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-zinc-400">Compressed Size: </span>
                  <strong className="text-slate-900 dark:text-zinc-100">
                    {formatBytes(totals.comp)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-zinc-400">Space Saved: </span>
                  <strong className="text-emerald-700 dark:text-emerald-300">
                    {totals.pct >= 0 ? `${totals.pct}%` : `0% (+${Math.abs(totals.pct)}%)`}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCompressAll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Compress Again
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
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] font-medium text-slate-400 mb-1">Original</p>
                        <div className="aspect-square overflow-hidden rounded-lg checkerboard-bg border border-slate-100 dark:border-zinc-800">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={res.originalUrl}
                            alt={`Original ${res.originalName}`}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                          Compressed
                        </p>
                        <div className="aspect-square overflow-hidden rounded-lg checkerboard-bg border border-slate-100 dark:border-zinc-800">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={res.outputUrl}
                            alt={`Compressed ${res.outputName}`}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {res.outputName}
                    </p>

                    <div className="mt-2 space-y-0.5 text-xs text-slate-600 dark:text-zinc-400">
                      <p>
                        Original Size:{" "}
                        <strong className="text-slate-900 dark:text-zinc-100">
                          {formatBytes(res.originalSize)}
                        </strong>
                      </p>
                      <p>
                        Compressed Size:{" "}
                        <strong className="text-slate-900 dark:text-zinc-100">
                          {formatBytes(res.outputSize)}
                        </strong>
                      </p>
                      <p>
                        Space Saved:{" "}
                        <strong
                          className={
                            savedPct >= 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600"
                          }
                        >
                          {savedPct >= 0 ? `${savedPct}%` : `0% (+${Math.abs(savedPct)}%)`}
                        </strong>
                      </p>
                    </div>

                    {res.targetMissed && targetBytes && (
                      <p className="mt-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                        Could not reach under {formatBytes(targetBytes)} without unacceptable
                        quality loss. Showing smallest achieved size ({formatBytes(res.outputSize)}).
                      </p>
                    )}

                    {errMsg && (
                      <p className="mt-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-300">
                        {errMsg}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareTarget(res);
                        setSplitPos(50);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer"
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      Compare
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg sorts-btn-primary px-3 py-2 text-xs cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setCompareTarget(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Before &amp; After Comparison
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Original ({formatBytes(compareTarget.originalSize)}) vs Compressed (
                  {formatBytes(compareTarget.outputSize)}) • Drag the divider to compare
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareTarget(null)}
                aria-label="Close comparison"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              ref={compareBoxRef}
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
              className="relative mx-auto aspect-video max-h-[65vh] w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800 select-none touch-none cursor-ew-resize"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={compareTarget.outputUrl}
                alt="Compressed"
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
              <span className="pointer-events-none absolute top-3 right-3 rounded-lg bg-indigo-600/90 px-2.5 py-1 text-xs font-semibold text-white">
                After • {formatBytes(compareTarget.outputSize)}
              </span>

              <div
                style={{ left: `${splitPos}%` }}
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)]"
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white border-2 border-white shadow-lg">
                  <Columns2 className="h-4 w-4" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(splitPos)}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                aria-label="Before and after split position"
                className="flex-1 accent-indigo-600 cursor-pointer"
              />
              <button
                type="button"
                onClick={() =>
                  downloadBlob(compareTarget.outputBlob, compareTarget.outputName)
                }
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
