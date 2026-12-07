"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  Columns2,
  Download,
  Loader2,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  checkWebpEncodeSupport,
  compressImageWithBitmap,
  downloadBlob,
  formatBytes,
  getFileBaseName,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type WebpTargetMime = "image/webp" | "image/png" | "image/jpeg";

interface WebpResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalUrl: string;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  outputMime: WebpTargetMime;
  width: number;
  height: number;
}

const MIME_TO_EXT: Record<WebpTargetMime, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
};

function normalizeTargetName(
  name: string,
  fallbackBase: string,
  targetMime: WebpTargetMime
): string {
  const ext = MIME_TO_EXT[targetMime];
  const trimmed = name.trim();
  if (!trimmed) return `${fallbackBase}.${ext}`;
  const lower = trimmed.toLowerCase();
  if (lower.endsWith(`.${ext}`)) return trimmed;
  if (targetMime === "image/jpeg" && lower.endsWith(".jpeg")) return trimmed;
  const base = getFileBaseName(trimmed);
  return `${base}.${ext}`;
}

export function WebpConverterTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const webpSupported = useSyncExternalStore(
    () => () => {},
    () => checkWebpEncodeSupport(),
    () => true
  );

  const [targetMime, setTargetMime] = useState<WebpTargetMime>("image/webp");
  const [quality, setQuality] = useState<number>(85);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [results, setResults] = useState<WebpResult[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [converting, setConverting] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [compareTarget, setCompareTarget] = useState<WebpResult | null>(null);

  const resultUrlsRef = useRef<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const revokeResults = (list: WebpResult[]) => {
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

  const getOutputFileName = (id: string, originalName: string): string => {
    const base = getFileBaseName(originalName);
    const ext = MIME_TO_EXT[targetMime];
    return normalizeTargetName(customNames[id] ?? `${base}.${ext}`, base, targetMime);
  };

  const handleConvertAll = async () => {
    if (images.length === 0) return;
    if (targetMime === "image/webp" && !webpSupported) return;

    setConverting(true);
    setFileErrors({});

    const nextResults: WebpResult[] = [];
    const nextErrors: Record<string, string> = {};

    for (const item of images) {
      try {
        const { blob, width, height } = await compressImageWithBitmap(
          item.file,
          targetMime,
          {
            quality: quality / 100,
            backgroundFill: targetMime === "image/jpeg" ? bgColor : undefined,
          }
        );

        const outputUrl = URL.createObjectURL(blob);
        resultUrlsRef.current.add(outputUrl);

        nextResults.push({
          id: item.id,
          originalName: item.name,
          originalSize: item.size,
          originalUrl: item.previewUrl,
          outputBlob: blob,
          outputUrl,
          outputSize: blob.size,
          outputMime: targetMime,
          width,
          height,
        });
      } catch (err) {
        nextErrors[item.id] =
          err instanceof Error
            ? err.message
            : "Failed to convert image. Format may not be supported by your browser.";
      }
    }

    setResults((prev) => {
      revokeResults(prev);
      return nextResults;
    });
    setFileErrors(nextErrors);
    setConverting(false);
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
        const desired = normalizeTargetName(
          customNames[r.id] ?? `${getFileBaseName(r.originalName)}.${MIME_TO_EXT[r.outputMime]}`,
          getFileBaseName(r.originalName),
          r.outputMime
        );
        let finalName = desired;
        let idx = 1;
        while (used.has(finalName)) {
          const base = getFileBaseName(desired);
          finalName = `${base}-${idx}.${MIME_TO_EXT[r.outputMime]}`;
          idx++;
        }
        used.add(finalName);
        zip.file(finalName, r.outputBlob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "sorts-webp-converted.zip");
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

  const handleClearAll = () => {
    revokeResults(results);
    setResults([]);
    setFileErrors({});
    setCustomNames({});
    setCompareTarget(null);
    clearImages();
  };

  const totals = useMemo(() => {
    if (results.length === 0) return null;
    const orig = results.reduce((acc, r) => acc + r.originalSize, 0);
    const out = results.reduce((acc, r) => acc + r.outputSize, 0);
    const pct = orig > 0 ? Math.round(((orig - out) / orig) * 100) : 0;
    return { orig, out, pct };
  }, [results]);

  return (
    <div className="space-y-6">
      {!webpSupported && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Browser WebP Encoding Unsupported</p>
            <p className="mt-0.5 text-xs opacity-90">
              Your browser does not support encoding to WebP via Canvas. You can still convert
              existing WebP files to PNG or JPG locally.
            </p>
          </div>
        </div>
      )}

      {/* Settings Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs grid grid-cols-1 gap-5 md:grid-cols-3 items-end">
        <div>
          <label
            htmlFor="webp-target-format"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2"
          >
            Target Output Format
          </label>
          <select
            id="webp-target-format"
            value={targetMime}
            onChange={(e) => setTargetMime(e.target.value as WebpTargetMime)}
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="image/webp" disabled={!webpSupported}>
              WebP (.webp) — Transparent + Small {!webpSupported ? "(Unsupported)" : ""}
            </option>
            <option value="image/png">PNG (.png) — Lossless + Transparent</option>
            <option value="image/jpeg">JPG (.jpg) — Universal, Opaque</option>
          </select>
        </div>

        {targetMime !== "image/png" ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="webp-quality"
                className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {targetMime === "image/webp" ? "WebP Quality" : "JPG Quality"}
              </label>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {quality}%
              </span>
            </div>
            <input
              id="webp-quality"
              type="range"
              min={1}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-zinc-400 pb-2">
            PNG output is lossless and preserves full alpha transparency.
          </div>
        )}

        {targetMime === "image/jpeg" ? (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
              JPG Background Fill
            </label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-zinc-700 bg-transparent p-0.5"
              />
              <span className="text-xs font-mono text-slate-600 dark:text-zinc-300">
                {bgColor.toUpperCase()}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-zinc-400 pb-2">
            Alpha transparency is preserved for WebP &amp; PNG outputs.
          </div>
        )}
      </div>

      {/* Upload Dropzone or Queue */}
      {images.length === 0 ? (
        <Dropzone
          onFilesSelected={addFiles}
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp"
          title="Drag & drop images to convert to or from WebP"
          subtitle="Convert JPG/PNG to WebP, or convert WebP back to PNG or JPG. 100% browser-side."
        />
      ) : (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {images.length} {images.length === 1 ? "Image" : "Images"}
              </span>
              {totals && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {formatBytes(totals.orig)} →{" "}
                    <strong className="text-slate-900 dark:text-zinc-100">
                      {formatBytes(totals.out)}
                    </strong>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      totals.pct >= 0
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300"
                    }`}
                  >
                    {totals.pct >= 0
                      ? `-${totals.pct}%`
                      : `+${Math.abs(totals.pct)}%`}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
                <Plus className="h-3.5 w-3.5" />
                Add More
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp"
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
                disabled={converting || (targetMime === "image/webp" && !webpSupported)}
                onClick={handleConvertAll}
                className="inline-flex items-center gap-2 rounded-xl sorts-btn-primary px-4 py-2 text-xs disabled:opacity-50 cursor-pointer"
              >
                {converting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    Convert to {MIME_TO_EXT[targetMime].toUpperCase()} ({images.length})
                  </>
                )}
              </button>

              {results.length > 0 && (
                <button
                  type="button"
                  disabled={zipping}
                  onClick={handleDownloadAllZip}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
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
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div ref={resultsRef} className="scroll-mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => {
              const res = results.find((r) => r.id === item.id);
              const err = fileErrors[item.id];
              const ext = MIME_TO_EXT[res?.outputMime ?? targetMime];
              const currentName =
                customNames[item.id] ?? `${getFileBaseName(item.name)}.${ext}`;
              const savedPct = res
                ? Math.round(((item.size - res.outputSize) / item.size) * 100)
                : 0;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs flex flex-col justify-between space-y-3"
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

                    <div className="mt-3">
                      <label
                        htmlFor={`rename-webp-${item.id}`}
                        className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1"
                      >
                        <Pencil className="h-3 w-3" />
                        Output Filename
                      </label>
                      <input
                        id={`rename-webp-${item.id}`}
                        type="text"
                        value={currentName}
                        onChange={(e) =>
                          setCustomNames((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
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

                    {err && (
                      <p className="mt-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-300">
                        {err}
                      </p>
                    )}
                  </div>

                  {res && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCompareTarget(res)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer"
                      >
                        <Columns2 className="h-3.5 w-3.5" />
                        Compare
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadBlob(
                            res.outputBlob,
                            getOutputFileName(item.id, item.name)
                          )
                        }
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

      {/* Side-by-Side Comparison Modal */}
      {compareTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Original vs converted preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setCompareTarget(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Original vs. Converted Preview
              </h3>
              <button
                type="button"
                onClick={() => setCompareTarget(null)}
                aria-label="Close comparison"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Original</span>
                  <span className="font-mono text-slate-500">
                    {formatBytes(compareTarget.originalSize)}
                  </span>
                </div>
                <div className="aspect-video overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={compareTarget.originalUrl}
                    alt="Original"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-indigo-600 dark:text-indigo-400">
                    Converted ({MIME_TO_EXT[compareTarget.outputMime].toUpperCase()})
                  </span>
                  <span className="font-mono text-slate-500">
                    {formatBytes(compareTarget.outputSize)}
                  </span>
                </div>
                <div className="aspect-video overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={compareTarget.outputUrl}
                    alt="Converted"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    compareTarget.outputBlob,
                    getOutputFileName(compareTarget.id, compareTarget.originalName)
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download {MIME_TO_EXT[compareTarget.outputMime].toUpperCase()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

