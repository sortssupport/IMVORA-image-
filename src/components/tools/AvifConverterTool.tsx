"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import JSZip from "jszip";
import {
  Archive,
  CheckCircle2,
  Columns2,
  Cpu,
  Download,
  Loader2,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  checkAvifEncodeSupport,
  downloadBlob,
  formatBytes,
  getFileBaseName,
  loadImageFromFile,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type AvifTargetMime = "image/avif" | "image/png" | "image/jpeg";

interface AvifResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalUrl: string;
  outputBlob: Blob;
  outputUrl: string;
  outputSize: number;
  outputMime: AvifTargetMime;
  width: number;
  height: number;
  engine: "Native Browser" | "WebAssembly";
}

const MIME_TO_EXT: Record<AvifTargetMime, string> = {
  "image/avif": "avif",
  "image/png": "png",
  "image/jpeg": "jpg",
};

import { decodeAvifWasm, encodeAvifWasm } from "@/lib/avif-wasm";
// Minimal valid 1x1 AVIF image for browser decode capability probing
const TINY_AVIF_DATA_URL =
  "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=";

function testNativeAvifDecode(): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.width === 1 && img.height === 1);
    img.onerror = () => resolve(false);
    img.src = TINY_AVIF_DATA_URL;
  });
}

function isAvifFile(file: File): boolean {
  if (file.type.toLowerCase() === "image/avif") return true;
  return file.name.split(".").pop()?.toLowerCase() === "avif";
}

async function decodeToCanvas(
  file: File,
  nativeDecodeSupported: boolean
): Promise<{ canvas: HTMLCanvasElement; usedWasmDecode: boolean }> {
  // Try native browser decode first unless it's an AVIF on a browser without native AVIF decode
  if (!isAvifFile(file) || nativeDecodeSupported) {
    try {
      const loaded = await loadImageFromFile(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = loaded.width;
        canvas.height = loaded.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas 2D context unavailable");
        ctx.drawImage(loaded.img, 0, 0);
        return { canvas, usedWasmDecode: false };
      } finally {
        URL.revokeObjectURL(loaded.objectUrl);
      }
    } catch {
      if (!isAvifFile(file)) throw new Error(`Unable to decode image: ${file.name}`);
    }
  }

  // Fallback to WebAssembly AVIF decoder
  const buffer = await file.arrayBuffer();
  const imageData = await decodeAvifWasm(buffer);
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.putImageData(imageData, 0, 0);
  return { canvas, usedWasmDecode: true };
}

export function AvifConverterTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const nativeEncode = useSyncExternalStore(
    () => () => {},
    () => checkAvifEncodeSupport(),
    () => true
  );
  const [nativeDecode, setNativeDecode] = useState<boolean | null>(null);

  const [targetMime, setTargetMime] = useState<AvifTargetMime>("image/avif");
  const [quality, setQuality] = useState<number>(75);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [results, setResults] = useState<AvifResult[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [converting, setConverting] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [compareTarget, setCompareTarget] = useState<AvifResult | null>(null);

  const resultUrlsRef = useRef<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const revokeResults = (list: AvifResult[]) => {
    list.forEach((r) => {
      URL.revokeObjectURL(r.outputUrl);
      resultUrlsRef.current.delete(r.outputUrl);
    });
  };

  useEffect(() => {
    let cancelled = false;
    testNativeAvifDecode().then((ok) => {
      if (!cancelled) setNativeDecode(ok);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const urls = resultUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const handleConvertAll = async () => {
    if (images.length === 0) return;
    setConverting(true);
    setFileErrors({});

    const nextResults: AvifResult[] = [];
    const nextErrors: Record<string, string> = {};

    for (const item of images) {
      try {
        const { canvas: decodedCanvas, usedWasmDecode } = await decodeToCanvas(
          item.file,
          Boolean(nativeDecode)
        );
        const w = decodedCanvas.width;
        const h = decodedCanvas.height;

        let blob: Blob;
        let engine: "Native Browser" | "WebAssembly" = usedWasmDecode
          ? "WebAssembly"
          : "Native Browser";

        if (targetMime === "image/avif") {
          if (nativeEncode) {
            blob = await canvasToBlob(decodedCanvas, "image/avif", quality / 100);
          } else {
            const ctx = decodedCanvas.getContext("2d");
            if (!ctx) throw new Error("Canvas 2D context unavailable");
            const imgData = ctx.getImageData(0, 0, w, h);
            blob = await encodeAvifWasm(imgData, quality);
            engine = "WebAssembly";
          }
        } else if (targetMime === "image/jpeg") {
          const outCanvas = document.createElement("canvas");
          outCanvas.width = w;
          outCanvas.height = h;
          const outCtx = outCanvas.getContext("2d", { alpha: false });
          if (!outCtx) throw new Error("Canvas 2D context unavailable");
          outCtx.fillStyle = bgColor;
          outCtx.fillRect(0, 0, w, h);
          outCtx.drawImage(decodedCanvas, 0, 0);
          blob = await canvasToBlob(outCanvas, "image/jpeg", quality / 100);
        } else {
          // image/png preserves transparency
          blob = await canvasToBlob(decodedCanvas, "image/png", 1);
        }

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
          width: w,
          height: h,
          engine,
        });
      } catch (err) {
        nextErrors[item.id] =
          err instanceof Error ? err.message : "Failed to convert image.";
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
        const ext = MIME_TO_EXT[r.outputMime];
        const base = getFileBaseName(r.originalName);
        let name = `${base}.${ext}`;
        let idx = 1;
        while (used.has(name)) {
          name = `${base}-${idx}.${ext}`;
          idx++;
        }
        used.add(name);
        zip.file(name, r.outputBlob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "sorts-avif-converted.zip");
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
      {/* Separate Decode & Encode Capability Status */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-xs">
          {nativeEncode ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          ) : (
            <Cpu className="h-4 w-4 text-indigo-500 shrink-0" />
          )}
          <div>
            <span className="font-semibold text-slate-900 dark:text-zinc-100">
              AVIF Encoding:{" "}
            </span>
            <span className="text-slate-600 dark:text-zinc-400">
              {nativeEncode ? "Native Browser Support" : "WebAssembly Encoder (@jsquash/avif)"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-xs">
          {nativeDecode ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          ) : (
            <Cpu className="h-4 w-4 text-indigo-500 shrink-0" />
          )}
          <div>
            <span className="font-semibold text-slate-900 dark:text-zinc-100">
              AVIF Decoding:{" "}
            </span>
            <span className="text-slate-600 dark:text-zinc-400">
              {nativeDecode === null
                ? "Checking..."
                : nativeDecode
                ? "Native Browser Support"
                : "WebAssembly Decoder (@jsquash/avif)"}
            </span>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs grid grid-cols-1 gap-5 md:grid-cols-3 items-end">
        <div>
          <label
            htmlFor="avif-target-format"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2"
          >
            Target Output Format
          </label>
          <select
            id="avif-target-format"
            value={targetMime}
            onChange={(e) => setTargetMime(e.target.value as AvifTargetMime)}
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="image/avif">AVIF (.avif) — Transparent + Next-Gen</option>
            <option value="image/png">PNG (.png) — Lossless + Transparent</option>
            <option value="image/jpeg">JPG (.jpg) — Universal, Opaque</option>
          </select>
        </div>

        {targetMime !== "image/png" ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="avif-quality"
                className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {targetMime === "image/avif" ? "AVIF Quality" : "JPG Quality"}
              </label>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {quality}%
              </span>
            </div>
            <input
              id="avif-quality"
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
            Transparency is preserved for AVIF &amp; PNG outputs.
          </div>
        )}
      </div>

      {/* Dropzone or Queue */}
      {images.length === 0 ? (
        <Dropzone
          onFilesSelected={addFiles}
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
          title="Drag & drop images to convert to or from AVIF"
          subtitle="Convert JPG, PNG, or WebP to AVIF, or decode AVIF into PNG or JPG. 100% client-side."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {images.length} {images.length === 1 ? "File" : "Files"}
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
                  accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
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

          <div ref={resultsRef} className="scroll-mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => {
              const res = results.find((r) => r.id === item.id);
              const err = fileErrors[item.id];
              const savedPct = res
                ? Math.round(((item.size - res.outputSize) / item.size) * 100)
                : 0;
              const ext = MIME_TO_EXT[res?.outputMime ?? targetMime];
              const outName = `${getFileBaseName(item.name)}.${ext}`;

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

                    <p className="mt-3 truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {res ? outName : item.name}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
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

                    {res && (
                      <p className="mt-1 text-[11px] text-slate-400 dark:text-zinc-500">
                        {res.width} × {res.height} px • {res.engine}
                      </p>
                    )}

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
                        onClick={() => downloadBlob(res.outputBlob, outName)}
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
                    `${getFileBaseName(compareTarget.originalName)}.${
                      MIME_TO_EXT[compareTarget.outputMime]
                    }`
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

