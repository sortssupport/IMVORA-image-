"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Loader2, Plus, Trash2, AlertTriangle } from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  checkAvifEncodeSupport,
  downloadBlob,
  formatBytes,
  getFileBaseName,
  processImageConversion,
} from "@/lib/image-processing";
import type { ToolSlug } from "@/lib/tools";
import { Dropzone } from "@/components/Dropzone";

type OutputFormat = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

interface ProcessedResult {
  id: string;
  originalName: string;
  originalSize: number;
  outputName: string;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  width: number;
  height: number;
}

const MIME_TO_EXT: Record<OutputFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export function BatchConverterTool({ slug }: { slug: ToolSlug }) {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const defaultFormat: OutputFormat =
    slug === "jpg-to-png"
      ? "image/png"
      : slug === "png-to-jpg"
      ? "image/jpeg"
      : slug === "webp-converter"
      ? "image/webp"
      : slug === "avif-converter"
      ? "image/avif"
      : "image/webp";

  const [targetFormat, setTargetFormat] = useState<OutputFormat>(defaultFormat);
  const [quality, setQuality] = useState<number>(slug === "image-compressor" ? 75 : 90);
  const [bgFill, setBgFill] = useState<string>("#ffffff");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ProcessedResult[]>([]);
  const avifSupported = useSyncExternalStore(
    () => () => {},
    () => checkAvifEncodeSupport(),
    () => true
  );

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.outputUrl));
    };
  }, [results]);

  const handleProcessAll = async () => {
    if (images.length === 0) return;
    setProcessing(true);
    setError(null);

    try {
      const nextResults: ProcessedResult[] = [];
      for (const item of images) {
        let formatToUse: OutputFormat = targetFormat;
        if (slug === "image-compressor") {
          if (item.type === "image/png") formatToUse = targetFormat;
          else if (item.type === "image/webp") formatToUse = "image/webp";
          else formatToUse = targetFormat;
        }

        const { blob, width, height } = await processImageConversion(item.file, formatToUse, {
          quality: quality / 100,
          backgroundFill: formatToUse === "image/jpeg" ? bgFill : undefined,
        });

        const ext = MIME_TO_EXT[formatToUse];
        const outputName = `${getFileBaseName(item.name)}${
          slug === "image-compressor" ? "-compressed" : ""
        }.${ext}`;

        nextResults.push({
          id: item.id,
          originalName: item.name,
          originalSize: item.size,
          outputName,
          outputBlob: blob,
          outputUrl: URL.createObjectURL(blob),
          outputSize: blob.size,
          width,
          height,
        });
      }

      setResults((prev) => {
        prev.forEach((r) => URL.revokeObjectURL(r.outputUrl));
        return nextResults;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed");
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadAll = () => {
    results.forEach((r, idx) => {
      setTimeout(() => downloadBlob(r.outputBlob, r.outputName), idx * 150);
    });
  };

  const showFormatSelector =
    slug === "image-compressor" || slug === "webp-converter" || slug === "avif-converter";

  const showQualitySlider = targetFormat !== "image/png";

  return (
    <div className="space-y-6">
      {slug === "avif-converter" && !avifSupported && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Browser AVIF Encoding Notice</p>
            <p className="mt-0.5 text-xs opacity-90">
              Your current browser does not natively support encoding to AVIF via Canvas. You can
              still decode AVIF images to WebP, PNG, or JPG locally.
            </p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 items-end">
          {showFormatSelector && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
                Output Format
              </label>
              <select
                value={targetFormat}
                onChange={(e) => setTargetFormat(e.target.value as OutputFormat)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
              >
                {slug === "image-compressor" && (
                  <>
                    <option value="image/webp">WebP (Best compression)</option>
                    <option value="image/jpeg">JPG (Universal)</option>
                    <option value="image/png">PNG (Lossless)</option>
                  </>
                )}
                {slug === "webp-converter" && (
                  <>
                    <option value="image/webp">WebP (.webp)</option>
                    <option value="image/png">PNG (.png)</option>
                    <option value="image/jpeg">JPG (.jpg)</option>
                  </>
                )}
                {slug === "avif-converter" && (
                  <>
                    <option value="image/avif" disabled={!avifSupported}>
                      AVIF (.avif) {!avifSupported ? "(Unsupported in browser)" : ""}
                    </option>
                    <option value="image/webp">WebP (.webp)</option>
                    <option value="image/png">PNG (.png)</option>
                    <option value="image/jpeg">JPG (.jpg)</option>
                  </>
                )}
              </select>
            </div>
          )}

          {showQualitySlider && (
            <div>
              <div className="flex items-center justify-between mb-2">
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
          )}

          {targetFormat === "image/jpeg" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
                Transparency Fill Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={bgFill}
                  onChange={(e) => setBgFill(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-zinc-700 bg-transparent p-0.5"
                />
                <span className="text-xs font-mono text-slate-600 dark:text-zinc-300">
                  {bgFill.toUpperCase()}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1 lg:justify-end">
            <button
              type="button"
              disabled={images.length === 0 || processing}
              onClick={handleProcessAll}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {slug === "image-compressor" ? "Compress" : "Convert"} {images.length || ""}{" "}
                  {images.length === 1 ? "Image" : "Images"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Upload Dropzone */}
      {images.length === 0 ? (
        <Dropzone
          onFilesSelected={addFiles}
          multiple
          title="Drop images to process"
          subtitle="Select one or multiple images. Everything runs locally in your browser."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Queue ({images.length} {images.length === 1 ? "file" : "files"})
            </h3>
            <div className="flex items-center gap-2">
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
              <button
                type="button"
                onClick={() => {
                  clearImages();
                  setResults([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => {
              const res = results.find((r) => r.id === item.id);
              const savedPct = res
                ? Math.round(((item.size - res.outputSize) / item.size) * 100)
                : 0;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl checkerboard-bg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={res ? res.outputUrl : item.previewUrl}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute top-2 right-2 rounded-lg bg-slate-900/75 p-1.5 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-3 truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {res ? res.outputName : item.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                      <span>Original: {formatBytes(item.size)}</span>
                      {res && (
                        <>
                          <span>→</span>
                          <span className="font-semibold text-slate-900 dark:text-zinc-100">
                            {formatBytes(res.outputSize)}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              savedPct >= 0
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            }`}
                          >
                            {savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {res && (
                    <button
                      type="button"
                      onClick={() => downloadBlob(res.outputBlob, res.outputName)}
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {results.length > 1 && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleDownloadAll}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer shadow-sm"
              >
                <Download className="h-4 w-4" />
                Download All ({results.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
