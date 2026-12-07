"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  Download,
  Info,
  Loader2,
  Pencil,
  Plus,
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

interface ConvertedPngResult {
  id: string;
  originalName: string;
  originalSize: number;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  width: number;
  height: number;
}

function isJpgFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === "image/jpeg" || mime === "image/jpg") return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "jpg" || ext === "jpeg";
}

function normalizePngName(name: string, fallbackBase: string): string {
  const trimmed = name.trim();
  if (!trimmed) return `${fallbackBase}.png`;
  return trimmed.toLowerCase().endsWith(".png") ? trimmed : `${trimmed}.png`;
}

export function JpgToPngTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [results, setResults] = useState<ConvertedPngResult[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<string[]>([]);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [zipping, setZipping] = useState(false);

  const resultUrlsRef = useRef<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const revokeResults = (list: ConvertedPngResult[]) => {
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
      if (!isJpgFile(file)) {
        nextWarnings.push(`"${file.name}" skipped: only JPG and JPEG files are accepted.`);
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
    const custom = customNames[id];
    return normalizePngName(custom ?? `${base}.png`, base);
  };

  const handleConvertAll = async () => {
    if (images.length === 0) return;
    setConverting(true);
    setProgress({ current: 0, total: images.length });
    setFileErrors({});

    const nextResults: ConvertedPngResult[] = [];
    const nextErrors: Record<string, string> = {};

    for (let i = 0; i < images.length; i++) {
      const item = images[i];
      try {
        if (!isJpgFile(item.file)) {
          nextErrors[item.id] = "Unsupported file type. Please upload a JPG or JPEG image.";
        } else {
          const { blob, width, height } = await processImageConversion(
            item.file,
            "image/png"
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
          err instanceof Error ? err.message : "Failed to convert JPG to PNG.";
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
          finalName = `${base}-${idx}.png`;
          idx++;
        }
        used.add(finalName);
        zip.file(finalName, r.outputBlob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "sorts-jpg-to-png.zip");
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
      {/* Honest lossless note */}
      <div className="flex items-start gap-3 rounded-2xl border border-indigo-200/70 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/30 p-4 text-xs sm:text-sm text-indigo-900 dark:text-indigo-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" />
        <p>
          JPG images are decoded natively in your browser and re-encoded as lossless{" "}
          <strong>PNG</strong> files at their original dimensions. Converting to PNG preserves
          current visual detail without adding new compression loss, though existing JPG
          compression artifacts cannot be reversed.
        </p>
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
          accept="image/jpeg,.jpg,.jpeg"
          title="Drag & drop JPG or JPEG images here"
          subtitle="Convert single or multiple JPG files to PNG locally in your browser."
        />
      ) : (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {images.length} {images.length === 1 ? "File" : "Files"} Selected
              </span>
              {results.length > 0 && !converting && (
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {results.length} Converted to PNG
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
                <Plus className="h-3.5 w-3.5" />
                Add More
                <input
                  type="file"
                  accept="image/jpeg,.jpg,.jpeg"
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
                  <>Convert to PNG ({images.length})</>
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
                customNames[item.id] ?? `${getFileBaseName(item.name)}.png`;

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
                        htmlFor={`rename-${item.id}`}
                        className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1"
                      >
                        <Pencil className="h-3 w-3" />
                        Output Filename
                      </label>
                      <input
                        id={`rename-${item.id}`}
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
                      <span>Original: {formatBytes(item.size)}</span>
                      {res && (
                        <>
                          <span>→</span>
                          <span className="font-semibold text-slate-900 dark:text-zinc-100">
                            PNG: {formatBytes(res.outputSize)}
                          </span>
                        </>
                      )}
                    </div>

                    {res && (
                      <p className="mt-1 text-[11px] text-slate-400 dark:text-zinc-500">
                        Dimensions preserved: {res.width} × {res.height} px
                      </p>
                    )}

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
                      Download PNG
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

