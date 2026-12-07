"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  Columns2,
  Download,
  Link2,
  Link2Off,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  downloadBlob,
  formatBytes,
  getFileBaseName,
  loadImageFromFile,
  MAX_RESIZE_DIMENSION,
  resizeImageWithCanvas,
  validateResizeDimensions,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type ResizeMode = "custom" | "percent" | "presets" | "social";
type OutputMime = "image/png" | "image/jpeg" | "image/webp";

interface ResizedResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  outputName: string;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  outputMime: OutputMime;
  width: number;
  height: number;
}

const STANDARD_PRESETS = [
  { label: "1920 × 1080", tag: "Full HD", width: 1920, height: 1080 },
  { label: "1280 × 720", tag: "HD 720p", width: 1280, height: 720 },
  { label: "1080 × 1080", tag: "Square", width: 1080, height: 1080 },
  { label: "1080 × 1350", tag: "Portrait 4:5", width: 1080, height: 1350 },
  { label: "1080 × 1920", tag: "Vertical 9:16", width: 1080, height: 1920 },
  { label: "800 × 600", tag: "Web SVGA", width: 800, height: 600 },
];

const SOCIAL_PRESETS = [
  { label: "Instagram Post", width: 1080, height: 1080 },
  { label: "Instagram Portrait", width: 1080, height: 1350 },
  { label: "Instagram Story / Reels", width: 1080, height: 1920 },
  { label: "YouTube Thumbnail", width: 1280, height: 720 },
  { label: "LinkedIn Banner", width: 1584, height: 396 },
  { label: "X / Twitter Post", width: 1200, height: 675 },
  { label: "Facebook Cover", width: 820, height: 312 },
];

const MIME_TO_EXT: Record<OutputMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function ImageResizerTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const [mode, setMode] = useState<ResizeMode>("custom");
  const [width, setWidth] = useState<number>(1920);
  const [height, setHeight] = useState<number>(1080);
  const [percent, setPercent] = useState<number>(50);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(16 / 9);
  const [format, setFormat] = useState<OutputMime>("image/png");
  const [quality, setQuality] = useState<number>(92);

  const [processing, setProcessing] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [results, setResults] = useState<ResizedResult[]>([]);
  const [previewTarget, setPreviewTarget] = useState<ResizedResult | null>(null);

  const resultUrlsRef = useRef<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const revokeResults = (list: ResizedResult[]) => {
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

  // Initialize dimensions from first uploaded image when in custom mode
  useEffect(() => {
    if (images.length === 0) return;
    let cancelled = false;
    loadImageFromFile(images[0].file)
      .then((loaded) => {
        if (!cancelled) {
          setWidth(loaded.width);
          setHeight(loaded.height);
          setAspectRatio(loaded.width / loaded.height);
        }
        URL.revokeObjectURL(loaded.objectUrl);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [images]);

  const dimensionError =
    mode !== "percent" ? validateResizeDimensions(width, height) : null;

  const handleWidthChange = (nextW: number) => {
    setWidth(nextW);
    if (lockAspect && aspectRatio > 0 && Number.isFinite(nextW) && nextW > 0) {
      setHeight(Math.max(1, Math.round(nextW / aspectRatio)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    setHeight(nextH);
    if (lockAspect && aspectRatio > 0 && Number.isFinite(nextH) && nextH > 0) {
      setWidth(Math.max(1, Math.round(nextH * aspectRatio)));
    }
  };

  const applyPresetDimensions = (w: number, h: number) => {
    setWidth(w);
    setHeight(h);
    setAspectRatio(w / h);
  };

  const handleResizeAll = async () => {
    if (images.length === 0) return;
    if (mode !== "percent" && dimensionError) return;

    setProcessing(true);
    setFileErrors({});

    const nextResults: ResizedResult[] = [];
    const nextErrors: Record<string, string> = {};

    for (const item of images) {
      try {
        const res = await resizeImageWithCanvas(item.file, format, {
          width: mode === "percent" ? undefined : width,
          height: mode === "percent" ? undefined : height,
          percent: mode === "percent" ? percent : undefined,
          quality: quality / 100,
        });

        const outputUrl = URL.createObjectURL(res.blob);
        resultUrlsRef.current.add(outputUrl);
        const ext = MIME_TO_EXT[format];

        nextResults.push({
          id: item.id,
          originalName: item.name,
          originalSize: item.size,
          originalUrl: item.previewUrl,
          originalWidth: res.originalWidth,
          originalHeight: res.originalHeight,
          outputName: `${getFileBaseName(item.name)}-${res.width}x${res.height}.${ext}`,
          outputBlob: res.blob,
          outputUrl,
          outputSize: res.blob.size,
          outputMime: format,
          width: res.width,
          height: res.height,
        });
      } catch (err) {
        nextErrors[item.id] =
          err instanceof Error ? err.message : "Failed to resize image.";
      }
    }

    setResults((prev) => {
      revokeResults(prev);
      return nextResults;
    });
    setFileErrors(nextErrors);
    setProcessing(false);
    if (nextResults.length > 0) {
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
      const used = new Set<string>();
      for (const r of results) {
        let name = r.outputName;
        let idx = 1;
        while (used.has(name)) {
          const dot = r.outputName.lastIndexOf(".");
          name = `${r.outputName.slice(0, dot)}-${idx}${r.outputName.slice(dot)}`;
          idx++;
        }
        used.add(name);
        zip.file(name, r.outputBlob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "sorts-resized-images.zip");
    } finally {
      setZipping(false);
    }
  };

  const handleRemoveSingle = (id: string) => {
    setResults((prev) => {
      revokeResults(prev.filter((r) => r.id === id));
      return prev.filter((r) => r.id !== id);
    });
    if (previewTarget?.id === id) setPreviewTarget(null);
    removeImage(id);
  };

  const handleResetAll = () => {
    revokeResults(results);
    setResults([]);
    setFileErrors({});
    setPreviewTarget(null);
    clearImages();
  };

  return (
    <div className="space-y-6">
      {/* Controls Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs space-y-5">
        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "custom", label: "Custom Dimensions" },
              { id: "percent", label: "By Percentage" },
              { id: "presets", label: "Preset Dimensions" },
              { id: "social", label: "Social Media Presets" },
            ] as { id: ResizeMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === tab.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mode-specific Controls */}
        {mode === "custom" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
            <div>
              <label
                htmlFor="resize-width"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5"
              >
                Width (px)
              </label>
              <input
                id="resize-width"
                type="number"
                min={1}
                max={MAX_RESIZE_DIMENSION}
                value={width}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="resize-height"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400"
                >
                  Height (px)
                </label>
                <button
                  type="button"
                  onClick={() => setLockAspect((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer"
                >
                  {lockAspect ? (
                    <Link2 className="h-3.5 w-3.5" />
                  ) : (
                    <Link2Off className="h-3.5 w-3.5" />
                  )}
                  {lockAspect ? "Aspect Locked" : "Unlocked"}
                </button>
              </div>
              <input
                id="resize-height"
                type="number"
                min={1}
                max={MAX_RESIZE_DIMENSION}
                value={height}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          </div>
        )}

        {mode === "percent" && (
          <div className="max-w-xl">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Scale Percentage
              </label>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {percent}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={300}
              step={5}
              value={percent}
              onChange={(e) => setPercent(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[25, 50, 75, 100, 150, 200].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPercent(p)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    percent === p
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "presets" && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {STANDARD_PRESETS.map((p) => {
              const active = width === p.width && height === p.height;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPresetDimensions(p.width, p.height)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      : "border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 hover:border-indigo-400"
                  }`}
                >
                  <div className="text-xs font-bold">{p.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">{p.tag}</div>
                </button>
              );
            })}
          </div>
        )}

        {mode === "social" && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {SOCIAL_PRESETS.map((p) => {
              const active = width === p.width && height === p.height;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPresetDimensions(p.width, p.height)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      : "border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 hover:border-indigo-400"
                  }`}
                >
                  <div className="text-xs font-bold">{p.label}</div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    {p.width} × {p.height} px
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Dimension Validation Warning */}
        {dimensionError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {dimensionError}
          </div>
        )}

        {/* Output Format, Quality & Action Row */}
        <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
          <div>
            <label
              htmlFor="resize-format"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5"
            >
              Output Format
            </label>
            <select
              id="resize-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputMime)}
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium"
            >
              <option value="image/png">PNG (.png)</option>
              <option value="image/jpeg">JPG (.jpg)</option>
              <option value="image/webp">WebP (.webp)</option>
            </select>
          </div>

          {format !== "image/png" ? (
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Quality
                </label>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {quality}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          ) : (
            <div className="text-xs text-slate-500 dark:text-zinc-400 pb-2">
              {mode === "percent"
                ? `Target scale: ${percent}% of each image's original size`
                : `Target output: ${width} × ${height} px`}
            </div>
          )}

          <button
            type="button"
            disabled={images.length === 0 || processing || Boolean(dimensionError)}
            onClick={handleResizeAll}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl sorts-btn-primary px-5 py-2.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Resizing...
              </>
            ) : (
              <>
                Resize {images.length > 0 ? `${images.length} ` : ""}
                {images.length === 1 ? "Image" : "Images"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Upload Dropzone or Queue */}
      {images.length === 0 ? (
        <Dropzone
          onFilesSelected={addFiles}
          multiple
          title="Drag & drop images to resize"
          subtitle="Supports batch resizing with JPG, PNG, and WebP output. 100% browser-side."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/60 px-4 py-3">
            <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              {images.length} {images.length === 1 ? "Image" : "Images"} in Queue
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                <Plus className="h-3.5 w-3.5" />
                Add More
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>

              {results.length > 0 && (
                <button
                  type="button"
                  disabled={zipping}
                  onClick={handleDownloadAllZip}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {zipping ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Archive className="h-3.5 w-3.5" />
                  )}
                  Download All as ZIP
                </button>
              )}

              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset All
              </button>
            </div>
          </div>

          <div ref={resultsRef} className="scroll-mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => {
              const res = results.find((r) => r.id === item.id);
              const err = fileErrors[item.id];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-100 dark:border-zinc-800">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={res ? res.outputUrl : item.previewUrl}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSingle(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute top-2 right-2 rounded-lg bg-slate-900/75 p-1.5 text-white hover:bg-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-3 truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {res ? res.outputName : item.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                      {res
                        ? `${res.originalWidth}×${res.originalHeight} → ${res.width}×${res.height} px • ${formatBytes(res.outputSize)}`
                        : `Original: ${formatBytes(item.size)}`}
                    </p>

                    {err && (
                      <p className="mt-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-300">
                        {err}
                      </p>
                    )}
                  </div>

                  {res && (
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewTarget(res)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer"
                      >
                        <Columns2 className="h-3.5 w-3.5" />
                        Compare
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadBlob(res.outputBlob, res.outputName)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Original vs Resized Side-by-Side Preview Modal */}
      {previewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Original vs resized preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setPreviewTarget(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Original vs. Resized Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                aria-label="Close preview"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-zinc-300">Original</span>
                  <span className="font-mono text-slate-500">
                    {previewTarget.originalWidth} × {previewTarget.originalHeight} px •{" "}
                    {formatBytes(previewTarget.originalSize)}
                  </span>
                </div>
                <div className="aspect-video w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewTarget.originalUrl}
                    alt="Original"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-indigo-600 dark:text-indigo-400">Resized</span>
                  <span className="font-mono text-slate-500">
                    {previewTarget.width} × {previewTarget.height} px •{" "}
                    {formatBytes(previewTarget.outputSize)}
                  </span>
                </div>
                <div className="aspect-video w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewTarget.outputUrl}
                    alt="Resized"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  downloadBlob(previewTarget.outputBlob, previewTarget.outputName)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Resized ({previewTarget.width}×{previewTarget.height})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
