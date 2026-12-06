"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Brush,
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  Eraser,
  ImageIcon,
  Loader2,
  Redo2,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Undo2,
  X,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  downloadBlob,
  getFileBaseName,
  loadImageFromFile,
  MAX_RESIZE_PIXELS,
} from "@/lib/image-processing";
import {
  inpaintTraditionalAsync,
  inpaintWithOnnx,
  type InpaintEngine,
  type InpaintProgress,
} from "@/lib/inpainting";
import { trackEvent } from "@/lib/analytics";
import { Dropzone } from "@/components/Dropzone";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

type RemovalCategory = "text" | "logo" | "date-stamp" | "object";
type OutputMime = "image/png" | "image/jpeg" | "image/webp";

const CATEGORIES: { id: RemovalCategory; label: string; tip: string }[] = [
  {
    id: "text",
    label: "Text",
    tip: "Paint over the letters and a small border around them for cleaner blending.",
  },
  {
    id: "logo",
    label: "Logo",
    tip: "Cover the entire logo mark evenly before clicking Remove Selected Area.",
  },
  {
    id: "date-stamp",
    label: "Date Stamp",
    tip: "Use a smaller brush size to trace tightly over the numbers.",
  },
  {
    id: "object",
    label: "Unwanted Object",
    tip: "Paint over the whole object you want removed from the picture.",
  },
];

const SUPPORTED_MIMES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MIME_TO_EXT: Record<OutputMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

function isSupportedImage(file: File): boolean {
  if (SUPPORTED_MIMES.has(file.type.toLowerCase())) return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "jpg" || ext === "jpeg" || ext === "png" || ext === "webp";
}

export function WatermarkRemoverTool() {
  const { images, addFiles, clearImages } = useUploadedImages();
  const activeImage = images[0];

  const [category, setCategory] = useState<RemovalCategory>("text");
  const [brushSize, setBrushSize] = useState<number>(30);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [engine, setEngine] = useState<InpaintEngine>("traditional");
  const [customModelBuffer, setCustomModelBuffer] = useState<ArrayBuffer | undefined>();
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [format, setFormat] = useState<OutputMime>("image/png");

  const [processing, setProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<InpaintProgress | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Result & Comparison state
  const [processedResult, setProcessedResult] = useState<{
    url: string;
    blob: Blob;
    engineLabel: string;
  } | null>(null);
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [splitPos, setSplitPos] = useState<number>(50);

  // Brush cursor preview
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; visible: boolean; scale: number }>({
    x: 0,
    y: 0,
    visible: false,
    scale: 1,
  });

  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageDataRef = useRef<ImageData | null>(null);
  const processedUrlRef = useRef<string | null>(null);

  // Undo / Redo stacks
  const maskHistoryRef = useRef<ImageData[]>([]);
  const maskRedoRef = useRef<ImageData[]>([]);
  const imageHistoryRef = useRef<ImageData[]>([]);
  const imageRedoRef = useRef<ImageData[]>([]);
  const [historyCounts, setHistoryCounts] = useState({ undo: 0, redo: 0 });

  const drawingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const abortRef = useRef<AbortController | null>(null);
  const compareBoxRef = useRef<HTMLDivElement>(null);
  const isSlidingRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (processedUrlRef.current) URL.revokeObjectURL(processedUrlRef.current);
    };
  }, []);

  const syncHistoryCounts = useCallback(() => {
    setHistoryCounts({
      undo: maskHistoryRef.current.length + imageHistoryRef.current.length,
      redo: maskRedoRef.current.length + imageRedoRef.current.length,
    });
  }, []);

  // Load image into canvas
  useEffect(() => {
    if (!activeImage) return;
    let cancelled = false;

    loadImageFromFile(activeImage.file)
      .then((loaded) => {
        if (cancelled) {
          URL.revokeObjectURL(loaded.objectUrl);
          return;
        }
        if (loaded.width * loaded.height > MAX_RESIZE_PIXELS) {
          setErrorMsg("This picture is too large for browser memory (over 50 MP).");
          URL.revokeObjectURL(loaded.objectUrl);
          return;
        }

        setErrorMsg(null);
        const imgCanvas = imageCanvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (imgCanvas && maskCanvas) {
          imgCanvas.width = loaded.width;
          imgCanvas.height = loaded.height;
          maskCanvas.width = loaded.width;
          maskCanvas.height = loaded.height;

          const ctx = imgCanvas.getContext("2d");
          const mCtx = maskCanvas.getContext("2d");
          if (ctx && mCtx) {
            ctx.drawImage(loaded.img, 0, 0);
            originalImageDataRef.current = ctx.getImageData(0, 0, loaded.width, loaded.height);
            mCtx.clearRect(0, 0, loaded.width, loaded.height);
          }
        }

        maskHistoryRef.current = [];
        maskRedoRef.current = [];
        imageHistoryRef.current = [];
        imageRedoRef.current = [];
        syncHistoryCounts();

        URL.revokeObjectURL(loaded.objectUrl);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "Could not load this image.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeImage, syncHistoryCounts]);

  const handleValidatedFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    const valid: File[] = [];
    const nextWarnings: string[] = [];

    for (const f of incoming) {
      if (!isSupportedImage(f)) {
        nextWarnings.push(`"${f.name}" is not supported. Please choose a JPG, PNG, or WebP image.`);
        continue;
      }
      valid.push(f);
    }

    setWarnings(nextWarnings);
    if (valid.length > 0) {
      if (processedUrlRef.current) {
        URL.revokeObjectURL(processedUrlRef.current);
        processedUrlRef.current = null;
      }
      setProcessedResult(null);
      setShowCompare(false);
      clearImages();
      addFiles([valid[0]]);
    }
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = maskCanvasRef.current;
    if (!canvas) return { x: 0, y: 0, scale: 1, localX: 0, localY: 0 };
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width > 0 ? rect.width / canvas.width : 1;
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      scale,
      localX: e.clientX - rect.left,
      localY: e.clientY - rect.top,
    };
  };

  const pushMaskSnapshot = () => {
    const mCanvas = maskCanvasRef.current;
    const mCtx = mCanvas?.getContext("2d");
    if (!mCanvas || !mCtx) return;
    maskHistoryRef.current.push(mCtx.getImageData(0, 0, mCanvas.width, mCanvas.height));
    if (maskHistoryRef.current.length > 25) maskHistoryRef.current.shift();
    maskRedoRef.current = [];
    syncHistoryCounts();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y, scale, localX, localY } = getCanvasCoords(e);
    setCursorPos({ x: localX, y: localY, visible: true, scale });
    pushMaskSnapshot();

    const mCtx = maskCanvasRef.current?.getContext("2d");
    if (!mCtx) return;

    drawingRef.current = { active: true, lastX: x, lastY: y };
    mCtx.fillStyle = "rgba(124, 58, 237, 0.5)";
    mCtx.beginPath();
    mCtx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    mCtx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y, scale, localX, localY } = getCanvasCoords(e);
    setCursorPos({ x: localX, y: localY, visible: true, scale });

    if (!drawingRef.current.active) return;
    const mCtx = maskCanvasRef.current?.getContext("2d");
    if (!mCtx) return;

    mCtx.strokeStyle = "rgba(124, 58, 237, 0.5)";
    mCtx.lineWidth = brushSize;
    mCtx.lineCap = "round";
    mCtx.lineJoin = "round";
    mCtx.beginPath();
    mCtx.moveTo(drawingRef.current.lastX, drawingRef.current.lastY);
    mCtx.lineTo(x, y);
    mCtx.stroke();

    drawingRef.current.lastX = x;
    drawingRef.current.lastY = y;
  };

  const handlePointerUp = () => {
    drawingRef.current.active = false;
  };

  const handleUndo = () => {
    const mCanvas = maskCanvasRef.current;
    const mCtx = mCanvas?.getContext("2d");
    const iCanvas = imageCanvasRef.current;
    const iCtx = iCanvas?.getContext("2d");

    if (maskHistoryRef.current.length > 0 && mCanvas && mCtx) {
      maskRedoRef.current.push(mCtx.getImageData(0, 0, mCanvas.width, mCanvas.height));
      mCtx.putImageData(maskHistoryRef.current.pop()!, 0, 0);
    } else if (imageHistoryRef.current.length > 0 && iCanvas && iCtx) {
      imageRedoRef.current.push(iCtx.getImageData(0, 0, iCanvas.width, iCanvas.height));
      iCtx.putImageData(imageHistoryRef.current.pop()!, 0, 0);
    }
    syncHistoryCounts();
  };

  const handleRedo = () => {
    const mCanvas = maskCanvasRef.current;
    const mCtx = mCanvas?.getContext("2d");
    const iCanvas = imageCanvasRef.current;
    const iCtx = iCanvas?.getContext("2d");

    if (maskRedoRef.current.length > 0 && mCanvas && mCtx) {
      maskHistoryRef.current.push(mCtx.getImageData(0, 0, mCanvas.width, mCanvas.height));
      mCtx.putImageData(maskRedoRef.current.pop()!, 0, 0);
    } else if (imageRedoRef.current.length > 0 && iCanvas && iCtx) {
      imageHistoryRef.current.push(iCtx.getImageData(0, 0, iCanvas.width, iCanvas.height));
      iCtx.putImageData(imageRedoRef.current.pop()!, 0, 0);
    }
    syncHistoryCounts();
  };

  const handleClearSelection = () => {
    const mCanvas = maskCanvasRef.current;
    const mCtx = mCanvas?.getContext("2d");
    if (!mCanvas || !mCtx) return;
    pushMaskSnapshot();
    mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);
  };

  const handleResetOriginal = () => {
    const iCanvas = imageCanvasRef.current;
    const iCtx = iCanvas?.getContext("2d");
    if (!iCanvas || !iCtx || !originalImageDataRef.current) return;
    imageHistoryRef.current.push(iCtx.getImageData(0, 0, iCanvas.width, iCanvas.height));
    iCtx.putImageData(originalImageDataRef.current, 0, 0);
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = null;
    }
    setProcessedResult(null);
    setShowCompare(false);
    syncHistoryCounts();
  };

  const handleRemoveSelected = async () => {
    const iCanvas = imageCanvasRef.current;
    const mCanvas = maskCanvasRef.current;
    const iCtx = iCanvas?.getContext("2d");
    const mCtx = mCanvas?.getContext("2d");
    if (!iCanvas || !mCanvas || !iCtx || !mCtx || !activeImage) return;

    setErrorMsg(null);
    setProcessing(true);
    setProgress({ stage: "Starting removal...", percent: 10 });

    const controller = new AbortController();
    abortRef.current = controller;
    trackEvent("tool_use", { tool: "watermark-remover" });

    try {
      const srcData = iCtx.getImageData(0, 0, iCanvas.width, iCanvas.height);
      const maskData = mCtx.getImageData(0, 0, mCanvas.width, mCanvas.height);

      let resultData: ImageData;
      let engineLabel = "Fast Image Repair";

      if (engine === "ai-onnx") {
        const res = await inpaintWithOnnx(srcData, maskData, {
          customModelBuffer,
          onProgress: setProgress,
          signal: controller.signal,
        });
        resultData = res.result;
        engineLabel = `AI Inpainting (${res.provider})`;
      } else {
        resultData = await inpaintTraditionalAsync(
          srcData,
          maskData,
          setProgress,
          controller.signal
        );
      }

      imageHistoryRef.current.push(srcData);
      imageRedoRef.current = [];
      iCtx.putImageData(resultData, 0, 0);
      syncHistoryCounts();

      const blob = await canvasToBlob(iCanvas, format, 0.92);
      if (processedUrlRef.current) URL.revokeObjectURL(processedUrlRef.current);
      const url = URL.createObjectURL(blob);
      processedUrlRef.current = url;

      setProcessedResult({ url, blob, engineLabel });
      trackEvent("process_success", { tool: "watermark-remover", count: 1 });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not remove the selected area. Please try painting a slightly larger area."
      );
      trackEvent("process_error", { tool: "watermark-remover", errorType: "inpaint_failed" });
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const handleDownload = async () => {
    const iCanvas = imageCanvasRef.current;
    if (!iCanvas || !activeImage) return;
    const blob = await canvasToBlob(iCanvas, format, 0.92);
    downloadBlob(blob, `${getFileBaseName(activeImage.name)}-cleaned.${MIME_TO_EXT[format]}`);
    trackEvent("download", { tool: "watermark-remover", format: MIME_TO_EXT[format] });
  };

  const handleChangeImage = () => {
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = null;
    }
    setProcessedResult(null);
    setShowCompare(false);
    setErrorMsg(null);
    clearImages();
  };

  const activeCategory = CATEGORIES.find((c) => c.id === category)!;
  const cursorDiameter = Math.max(6, brushSize * cursorPos.scale);

  return (
    <div className="space-y-6">
      {/* Simple Heading */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
          Remove Unwanted Marks
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Select anything you want to remove from your picture.
        </p>

        {/* Four Easy Category Helpers */}
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === cat.id
                  ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                  : "border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:border-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-slate-500 dark:text-zinc-400">
          Tip for <strong>{activeCategory.label}</strong>: {activeCategory.tip}
        </p>
      </div>

      {/* Responsible Usage Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200"
      >
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <p>
          Use this tool only on images you own or have permission to edit. Do not remove ownership
          marks, copyright notices or attribution to misrepresent the origin of an image.
        </p>
      </div>

      <ErrorBanner messages={warnings} onDismiss={() => setWarnings([])} variant="warning" />
      {errorMsg && (
        <ErrorBanner messages={[errorMsg]} onDismiss={() => setErrorMsg(null)} variant="error" />
      )}

      {/* Upload or Editor */}
      {!activeImage ? (
        <Dropzone
          onFilesSelected={handleValidatedFiles}
          multiple={false}
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          title="Drag and drop a picture here"
          subtitle="Supports JPG, JPEG, PNG, and WebP. Everything stays private on your device."
          buttonLabel="Choose Image"
        />
      ) : (
        <div className="space-y-5">
          {/* Simple Brush Toolbar */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Brush className="h-3.5 w-3.5" />
                Brush Active
              </span>

              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="simple-brush-size"
                  className="text-xs font-medium text-slate-600 dark:text-zinc-300"
                >
                  Brush Size
                </label>
                <input
                  id="simple-brush-size"
                  type="range"
                  min={8}
                  max={100}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-28 accent-indigo-600 cursor-pointer"
                />
                <span className="text-xs font-semibold text-indigo-600 w-8">{brushSize}px</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={historyCounts.undo === 0}
                onClick={handleUndo}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
              <button
                type="button"
                disabled={historyCounts.redo === 0}
                onClick={handleRedo}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              >
                <Redo2 className="h-3.5 w-3.5" /> Redo
              </button>
              <button
                type="button"
                onClick={handleClearSelection}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Eraser className="h-3.5 w-3.5" /> Clear Selection
              </button>
              <button
                type="button"
                onClick={handleChangeImage}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-rose-600 cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Change Image
              </button>
            </div>
          </div>

          {/* Paintable Picture Area */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 p-4 flex flex-col items-center justify-center">
            <div className="relative inline-block overflow-hidden rounded-lg shadow-sm border border-slate-300 dark:border-zinc-700">
              <canvas ref={imageCanvasRef} className="max-h-[500px] w-auto max-w-full block" />
              <canvas
                ref={maskCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={() => {
                  handlePointerUp();
                  setCursorPos((p) => ({ ...p, visible: false }));
                }}
                className="absolute inset-0 h-full w-full touch-none cursor-none"
              />
              {/* Circular Brush Cursor */}
              {cursorPos.visible && (
                <div
                  aria-hidden="true"
                  style={{
                    left: cursorPos.x,
                    top: cursorPos.y,
                    width: cursorDiameter,
                    height: cursorDiameter,
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-indigo-600 bg-indigo-500/20 shadow-xs"
                />
              )}
            </div>
            <p className="mt-2.5 text-xs text-slate-500 dark:text-zinc-400">
              Paint over the unwanted area with your mouse or finger, then click{" "}
              <strong>Remove Selected Area</strong>.
            </p>
          </div>

          {/* Primary Action + Collapsible Advanced Settings */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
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

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {processing ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRemoveSelected}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl sorts-btn-primary px-6 py-3 text-sm cursor-pointer"
                  >
                    Remove Selected Area
                  </button>
                )}
              </div>
            </div>

            {processing && progress && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-zinc-300 flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                    {progress.stage}
                  </span>
                  <span className="text-indigo-600 font-semibold">{progress.percent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                  <div
                    className="h-full sorts-gradient transition-all"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}

            {showAdvanced && (
              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl bg-slate-50 dark:bg-zinc-950 p-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Removal Method
                  </label>
                  <select
                    value={engine}
                    onChange={(e) => setEngine(e.target.value as InpaintEngine)}
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium"
                  >
                    <option value="traditional">Fast Image Repair (Offline)</option>
                    <option value="ai-onnx">AI Inpainting (ONNX WebGPU/WASM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                    Download Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as OutputMime)}
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium"
                  >
                    <option value="image/png">PNG (.png)</option>
                    <option value="image/jpeg">JPG (.jpg)</option>
                    <option value="image/webp">WebP (.webp)</option>
                  </select>
                </div>

                {engine === "ai-onnx" ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1.5">
                      Optional Local AI Model (.onnx)
                    </label>
                    <label className="block w-full truncate rounded-lg border border-dashed border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer hover:border-indigo-400">
                      {customModelName ?? "Use built-in download"}
                      <input
                        type="file"
                        accept=".onnx"
                        className="sr-only"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setCustomModelBuffer(await f.arrayBuffer());
                            setCustomModelName(f.name);
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center">
                    {processedResult
                      ? `Last run: ${processedResult.engineLabel}`
                      : "Runs completely offline using local pixel reconstruction."}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Clear Results Section */}
          {processedResult && (
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                    Your Updated Picture
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Processed locally with {processedResult.engineLabel}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCompare((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Columns2 className="h-3.5 w-3.5" />
                    {showCompare ? "Side-by-Side" : "Before / After"}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveSelected}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={handleResetOriginal}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Undo / Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 rounded-lg sorts-btn-primary px-4 py-2 text-xs cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Image
                  </button>
                </div>
              </div>

              {showCompare ? (
                <div
                  ref={compareBoxRef}
                  onPointerDown={(e) => {
                    isSlidingRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    const rect = e.currentTarget.getBoundingClientRect();
                    setSplitPos(
                      Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
                    );
                  }}
                  onPointerMove={(e) => {
                    if (!isSlidingRef.current || !compareBoxRef.current) return;
                    const rect = compareBoxRef.current.getBoundingClientRect();
                    setSplitPos(
                      Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
                    );
                  }}
                  onPointerUp={() => {
                    isSlidingRef.current = false;
                  }}
                  className="relative mx-auto aspect-video max-h-[480px] w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800 select-none touch-none cursor-ew-resize"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={processedResult.url}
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
                      src={activeImage.previewUrl}
                      alt="Original"
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="pointer-events-none absolute top-3 left-3 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
                    Before
                  </span>
                  <span className="pointer-events-none absolute top-3 right-3 rounded-lg bg-indigo-600/90 px-2.5 py-1 text-xs font-semibold text-white">
                    After
                  </span>
                  <div
                    style={{ left: `${splitPos}%` }}
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white border-2 border-white shadow">
                      <Columns2 className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1.5">
                      Original
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImage.previewUrl}
                      alt="Original"
                      className="max-h-[380px] w-full object-contain rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5">
                      Processed
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={processedResult.url}
                      alt="Processed"
                      className="max-h-[380px] w-full object-contain rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
