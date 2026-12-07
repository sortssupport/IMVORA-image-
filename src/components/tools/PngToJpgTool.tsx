"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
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
  downloadBlob,
  formatBytes,
  getFileBaseName,
  processImageConversion,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

interface ConvertedJpgResult {
  id: string;
  originalName: string;
  originalSize: number;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  width: number;
  height: number;
}

const BG_SWATCHES = [
  { label: "White (Default)", hex: "#ffffff" },
  { label: "Black", hex: "#000000" },
  { label: "Light Gray", hex: "#f1f5f9" },
  { label: "Cream", hex: "#fefce8" },
  { label: "Sky", hex: "#e0f2fe" },
];

function isPngFile(file: File): boolean {
  if (file.type.toLowerCase() === "image/png") return true;
  return file.name.split(".").pop()?.toLowerCase() === "png";
}

function normalizeJpgName(name: string, fallbackBase: string): string {
  const trimmed = name.trim();
  if (!trimmed) return `${fallbackBase}.jpg`;
  const lower = trimmed.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return trimmed;
  return `${trimmed}.jpg`;
}

export function PngToJpgTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const [quality, setQuality] = useState<number>(90);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [results, setResults] = useState<ConvertedJpgResult[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<string[]>([]);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [zipping, setZipping] = useState(false);

  const resultUrlsRef = useRef<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const revokeResults = (list: ConvertedJpgResult[]) => {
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
    const nextWarnings: string[] = [];

    for (const file of incoming) {
      if (!isPngFile(file)) {
        nextWarnings.push(`"${file.name}" skipped: only PNG files are accepted.`);
        continue;
      }
      valid.push(file);
    }

    setWarnings(nextWarnings);
    if (valid.length > 0) {
      addFiles(valid);
    }
  };

  const getOutputFileName = (id: string, originalName: string): string => {
    const base = getFileBaseName(originalName);
    return normalizeJpgName(customNames[id] ?? `${base}.jpg`, base);
  };

  const handleConvertAll = async () => {
    if (images.length === 0) return;
    setConverting(true);
    setProgress({ current: 0, total: images.length });
    setFileErrors({});

    const nextResults: ConvertedJpgResult[] = [];
    const nextErrors: Record<string, string> = {};

    for (let i = 0; i < images.length; i++) {
      const item = images[i];
      try {
        if (!isPngFile(item.file)) {
          nextErrors[item.id] = "Unsupported file type. Please upload a PNG image.";
        } else {
          const { blob, width, height } = await processImageConversion(
            item.file,
            "image/jpeg",
            {
              quality: quality / 100,
              backgroundFill: bgColor,
            }
          );
          const outputUrl = URL.createObjectURL(blob);
          resultUrlsRef.current.add(outputUrl);

          nextResults.push({
            id: item.id,
            originalName: item.name,
            originalSize: item.size,
            outputBlob: blob,
            outputUrl,
            outputSize: blob.size,
            width,
            height,
          });
        }
      } catch (err) {
        nextErrors[item.id] =
          err instanceof Error ? err.message : "Failed to convert PNG to JPG.";
      } finally {
        setProgress({ current: i + 1, total: images.length });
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
        const desired = getOutputFileName(r.id, r.originalName);
        let finalName = desired;
        let idx = 1;
        while (used.has(finalName)) {
          const base = getFileBaseName(desired);
          finalName = `${base}-${idx}.jpg`;
          idx++;
        }
        used.add(finalName);
        zip.file(finalName, r.outputBlob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "sorts-png-to-jpg.zip");
    } finally {
      setZipping(false);
    }
  };

  const handleRemoveSingle = (id: string) => {
    setResults((prev) => {
      revokeResults(prev.filter((r) => r.id === id));
      return prev.filter((r) => r.id !== id);
    });
    setFileErrors((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    removeImage(id);
  };

  const handleClearAll = () => {
    revokeResults(results);
    setResults([]);
    setFileErrors({});
    setWarnings([]);
    setCustomNames({});
    setProgress({ current: 0, total: 0 });
    clearImages();
  };

  const progressPct =
    progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Settings Panel: Quality + Transparency Background Fill */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs grid grid-cols-1 gap-6 md:grid-cols-2 items-center">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="jpg-quality"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              JPG Quality
            </label>
            <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-0.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {quality}%
            </span>
          </div>
          <input
            id="jpg-quality"
            type="range"
            min={10}
            max={100}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <p className="mt-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
            Higher quality preserves more detail; lower quality produces smaller JPG files.
          </p>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
            Background Color for Transparent Areas
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            {BG_SWATCHES.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                title={swatch.label}
                aria-label={swatch.label}
                onClick={() => setBgColor(swatch.hex)}
                style={{ backgroundColor: swatch.hex }}
                className={`h-8 w-8 rounded-full border cursor-pointer transition-transform ${
                  bgColor.toLowerCase() === swatch.hex
                    ? "ring-2 ring-indigo-600 ring-offset-2 dark:ring-offset-zinc-900 scale-110 border-white"
                    : "border-slate-300 dark:border-zinc-700"
                }`}
              />
            ))}

            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 cursor-pointer">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                aria-label="Custom background color"
                className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
              <span className="text-xs font-mono text-slate-700 dark:text-zinc-300">
                {bgColor.toUpperCase()}
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Unsupported file warnings */}
      {warnings.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-800 dark:text-amber-200 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <ul className="space-y-1 text-xs sm:text-sm">
              {warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setWarnings([])}
            aria-label="Dismiss warnings"
            className="rounded-lg p-1 hover:bg-amber-200/50 dark:hover:bg-amber-900/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Upload Dropzone or Queue */}
      {images.length === 0 ? (
        <Dropzone
          onFilesSelected={handleValidatedFiles}
          multiple
          accept="image/png,.png"
          title="Drag & drop PNG images here"
          subtitle="Transparent PNG areas are composited onto your selected background color before saving as JPG."
        />
      ) : (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {images.length} {images.length === 1 ? "PNG File" : "PNG Files"}
              </span>
              {results.length > 0 && !converting && (
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {results.length} Converted to JPG
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
                <Plus className="h-3.5 w-3.5" />
                Add More
                <input
                  type="file"
                  accept="image/png,.png"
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
                disabled={converting}
                onClick={handleConvertAll}
                className="inline-flex items-center gap-2 rounded-xl sorts-btn-primary px-4 py-2 text-xs disabled:opacity-50 cursor-pointer"
              >
                {converting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>Convert to JPG ({images.length})</>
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </button>
            </div>
          </div>

          {/* Conversion Progress Bar */}
          {converting && (
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-zinc-900 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-zinc-200">
                  Converting {progress.current} of {progress.total} images...
                </span>
                <span className="text-indigo-600 dark:text-indigo-400">{progressPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  className="h-full sorts-gradient transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* File Cards */}
          <div ref={resultsRef} className="scroll-mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => {
              const res = results.find((r) => r.id === item.id);
              const err = fileErrors[item.id];
              const currentName =
                customNames[item.id] ?? `${getFileBaseName(item.name)}.jpg`;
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

                    {/* Editable Output Filename */}
                    <div className="mt-3">
                      <label
                        htmlFor={`rename-jpg-${item.id}`}
                        className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1"
                      >
                        <Pencil className="h-3 w-3" />
                        Output Filename
                      </label>
                      <input
                        id={`rename-jpg-${item.id}`}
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

                    {/* Size Info */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                      <span>PNG: {formatBytes(item.size)}</span>
                      {res && (
                        <>
                          <span>→</span>
                          <span className="font-semibold text-slate-900 dark:text-zinc-100">
                            JPG: {formatBytes(res.outputSize)}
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
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(
                          res.outputBlob,
                          getOutputFileName(item.id, item.name)
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download JPG
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

