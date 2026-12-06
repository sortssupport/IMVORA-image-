"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Eye,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  downloadBlob,
  formatBytes,
  getFileBaseName,
  loadImageFromFile,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type AspectPresetId =
  | "freeform"
  | "1:1"
  | "4:3"
  | "16:9"
  | "3:2"
  | "9:16"
  | "4:5"
  | "custom";

type OutputMime = "image/png" | "image/jpeg" | "image/webp";

type DragHandle = "move" | "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

interface CropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ASPECT_PRESETS: { id: AspectPresetId; label: string; ratio?: number }[] = [
  { id: "freeform", label: "Freeform" },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 },
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "custom", label: "Custom" },
];

const MIME_TO_EXT: Record<OutputMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

const MIN_CROP_PX = 24;

function clampCropToAspect(
  box: CropBox,
  aspect: number | null,
  maxW: number,
  maxH: number
): CropBox {
  let { x, y, w, h } = box;
  w = Math.max(MIN_CROP_PX, Math.min(maxW, w));
  h = Math.max(MIN_CROP_PX, Math.min(maxH, h));

  if (aspect && aspect > 0) {
    if (w / h > aspect) {
      w = h * aspect;
    } else {
      h = w / aspect;
    }
    if (w > maxW) {
      w = maxW;
      h = w / aspect;
    }
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
  }

  x = Math.max(0, Math.min(maxW - w, x));
  y = Math.max(0, Math.min(maxH - h, y));
  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.max(1, Math.round(w)),
    h: Math.max(1, Math.round(h)),
  };
}

export function ImageCropperTool() {
  const { images, addFiles, removeImage } = useUploadedImages();
  const activeImage = images[0];

  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [presetId, setPresetId] = useState<AspectPresetId>("freeform");
  const [customW, setCustomW] = useState<number>(4);
  const [customH, setCustomH] = useState<number>(3);
  const [format, setFormat] = useState<OutputMime>("image/png");

  const [transformedDims, setTransformedDims] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const [crop, setCrop] = useState<CropBox>({ x: 0, y: 0, w: 100, h: 100 });
  const [activeHandle, setActiveHandle] = useState<DragHandle | null>(null);

  const [previewData, setPreviewData] = useState<{
    url: string;
    size: number;
    width: number;
    height: number;
  } | null>(null);

  // Transformed image canvas (rotated + flipped) so display & export share 1:1 coordinates
  const transformedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const dragRef = useRef<{
    handle: DragHandle | null;
    startClientX: number;
    startClientY: number;
    startCrop: CropBox;
  }>({
    handle: null,
    startClientX: 0,
    startClientY: 0,
    startCrop: { x: 0, y: 0, w: 0, h: 0 },
  });

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const currentAspect = useMemo<number | null>(() => {
    if (presetId === "freeform") return null;
    if (presetId === "custom") {
      return customH > 0 && customW > 0 ? customW / customH : 1;
    }
    return ASPECT_PRESETS.find((p) => p.id === presetId)?.ratio ?? null;
  }, [presetId, customW, customH]);

  // Render rotated + flipped source image onto transformedCanvas & displayCanvas
  useEffect(() => {
    if (!activeImage) return;
    let cancelled = false;

    loadImageFromFile(activeImage.file)
      .then((loaded) => {
        if (cancelled) {
          URL.revokeObjectURL(loaded.objectUrl);
          return;
        }

        const rad = (rotation * Math.PI) / 180;
        const sin = Math.abs(Math.sin(rad));
        const cos = Math.abs(Math.cos(rad));
        const rotW = Math.max(1, Math.round(loaded.width * cos + loaded.height * sin));
        const rotH = Math.max(1, Math.round(loaded.width * sin + loaded.height * cos));

        const off = document.createElement("canvas");
        off.width = rotW;
        off.height = rotH;
        const offCtx = off.getContext("2d");
        if (offCtx) {
          offCtx.translate(rotW / 2, rotH / 2);
          offCtx.rotate(rad);
          offCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          offCtx.translate(-loaded.width / 2, -loaded.height / 2);
          offCtx.drawImage(loaded.img, 0, 0);
        }

        transformedCanvasRef.current = off;
        setTransformedDims({ w: rotW, h: rotH });

        const disp = displayCanvasRef.current;
        if (disp) {
          disp.width = rotW;
          disp.height = rotH;
          const dCtx = disp.getContext("2d");
          dCtx?.drawImage(off, 0, 0);
        }

        // Initialize centered 80% crop box matching active aspect ratio
        const initW = Math.round(rotW * 0.8);
        const initH = Math.round(rotH * 0.8);
        const initX = Math.round((rotW - initW) / 2);
        const initY = Math.round((rotH - initH) / 2);
        setCrop(clampCropToAspect({ x: initX, y: initY, w: initW, h: initH }, currentAspect, rotW, rotH));

        URL.revokeObjectURL(loaded.objectUrl);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeImage, rotation, flipH, flipV, currentAspect]);

  // Apply aspect ratio immediately when preset or custom W/H changes
  const applyAspectToCurrentCrop = useCallback(
    (nextAspect: number | null) => {
      if (transformedDims.w === 0 || transformedDims.h === 0) return;
      setCrop((prev) => {
        if (!nextAspect) return prev;
        const cx = prev.x + prev.w / 2;
        const cy = prev.y + prev.h / 2;
        let nextW = prev.w;
        let nextH = nextW / nextAspect;
        if (nextH > transformedDims.h) {
          nextH = transformedDims.h;
          nextW = nextH * nextAspect;
        }
        if (nextW > transformedDims.w) {
          nextW = transformedDims.w;
          nextH = nextW / nextAspect;
        }
        return clampCropToAspect(
          {
            x: cx - nextW / 2,
            y: cy - nextH / 2,
            w: nextW,
            h: nextH,
          },
          nextAspect,
          transformedDims.w,
          transformedDims.h
        );
      });
    },
    [transformedDims]
  );

  const handlePresetClick = (p: (typeof ASPECT_PRESETS)[number]) => {
    setPresetId(p.id);
    const ratio =
      p.id === "freeform"
        ? null
        : p.id === "custom"
        ? customH > 0 && customW > 0
          ? customW / customH
          : 1
        : p.ratio ?? null;
    applyAspectToCurrentCrop(ratio);
  };

  const handlePointerDown = (e: React.PointerEvent, handle: DragHandle) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setActiveHandle(handle);
    dragRef.current = {
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const hdl = dragRef.current.handle;
    if (!hdl || !overlayRef.current || transformedDims.w === 0) return;

    const rect = overlayRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const scaleX = transformedDims.w / rect.width;
    const scaleY = transformedDims.h / rect.height;
    const dx = (e.clientX - dragRef.current.startClientX) * scaleX;
    const dy = (e.clientY - dragRef.current.startClientY) * scaleY;
    const sc = dragRef.current.startCrop;
    const maxW = transformedDims.w;
    const maxH = transformedDims.h;

    if (hdl === "move") {
      setCrop({
        x: Math.max(0, Math.min(maxW - sc.w, Math.round(sc.x + dx))),
        y: Math.max(0, Math.min(maxH - sc.h, Math.round(sc.y + dy))),
        w: sc.w,
        h: sc.h,
      });
      return;
    }

    const aspect = currentAspect;
    const minSize = Math.min(MIN_CROP_PX, maxW, maxH);

    if (!aspect) {
      // FREEFORM: all 8 handles move independently
      let left = sc.x;
      let top = sc.y;
      let right = sc.x + sc.w;
      let bottom = sc.y + sc.h;

      if (hdl === "nw" || hdl === "w" || hdl === "sw") {
        left = Math.max(0, Math.min(right - minSize, sc.x + dx));
      }
      if (hdl === "ne" || hdl === "e" || hdl === "se") {
        right = Math.min(maxW, Math.max(left + minSize, sc.x + sc.w + dx));
      }
      if (hdl === "nw" || hdl === "n" || hdl === "ne") {
        top = Math.max(0, Math.min(bottom - minSize, sc.y + dy));
      }
      if (hdl === "sw" || hdl === "s" || hdl === "se") {
        bottom = Math.min(maxH, Math.max(top + minSize, sc.y + sc.h + dy));
      }

      setCrop({
        x: Math.round(left),
        y: Math.round(top),
        w: Math.max(1, Math.round(right - left)),
        h: Math.max(1, Math.round(bottom - top)),
      });
      return;
    }

    // FIXED / CUSTOM ASPECT RATIO
    const anchorRight = sc.x + sc.w;
    const anchorBottom = sc.y + sc.h;
    const anchorCenterX = sc.x + sc.w / 2;
    const anchorCenterY = sc.y + sc.h / 2;

    let nextW = sc.w;
    let nextH = sc.h;
    let nextX = sc.x;
    let nextY = sc.y;

    if (hdl === "se") {
      const availW = maxW - sc.x;
      const availH = maxH - sc.y;
      const candW = Math.abs(dx) >= Math.abs(dy * aspect) ? sc.w + dx : (sc.h + dy) * aspect;
      nextW = Math.max(minSize, Math.min(availW, candW));
      nextH = nextW / aspect;
      if (nextH > availH) {
        nextH = availH;
        nextW = nextH * aspect;
      }
    } else if (hdl === "nw") {
      const availW = anchorRight;
      const availH = anchorBottom;
      const candW = Math.abs(dx) >= Math.abs(dy * aspect) ? sc.w - dx : (sc.h - dy) * aspect;
      nextW = Math.max(minSize, Math.min(availW, candW));
      nextH = nextW / aspect;
      if (nextH > availH) {
        nextH = availH;
        nextW = nextH * aspect;
      }
      nextX = anchorRight - nextW;
      nextY = anchorBottom - nextH;
    } else if (hdl === "ne") {
      const availW = maxW - sc.x;
      const availH = anchorBottom;
      const candW = Math.abs(dx) >= Math.abs(dy * aspect) ? sc.w + dx : (sc.h - dy) * aspect;
      nextW = Math.max(minSize, Math.min(availW, candW));
      nextH = nextW / aspect;
      if (nextH > availH) {
        nextH = availH;
        nextW = nextH * aspect;
      }
      nextY = anchorBottom - nextH;
    } else if (hdl === "sw") {
      const availW = anchorRight;
      const availH = maxH - sc.y;
      const candW = Math.abs(dx) >= Math.abs(dy * aspect) ? sc.w - dx : (sc.h + dy) * aspect;
      nextW = Math.max(minSize, Math.min(availW, candW));
      nextH = nextW / aspect;
      if (nextH > availH) {
        nextH = availH;
        nextW = nextH * aspect;
      }
      nextX = anchorRight - nextW;
    } else if (hdl === "e") {
      const availW = maxW - sc.x;
      nextW = Math.max(minSize, Math.min(availW, sc.w + dx));
      nextH = nextW / aspect;
      if (nextH > maxH) {
        nextH = maxH;
        nextW = nextH * aspect;
      }
      nextY = Math.max(0, Math.min(maxH - nextH, anchorCenterY - nextH / 2));
    } else if (hdl === "w") {
      const availW = anchorRight;
      nextW = Math.max(minSize, Math.min(availW, sc.w - dx));
      nextH = nextW / aspect;
      if (nextH > maxH) {
        nextH = maxH;
        nextW = nextH * aspect;
      }
      nextX = anchorRight - nextW;
      nextY = Math.max(0, Math.min(maxH - nextH, anchorCenterY - nextH / 2));
    } else if (hdl === "s") {
      const availH = maxH - sc.y;
      nextH = Math.max(minSize, Math.min(availH, sc.h + dy));
      nextW = nextH * aspect;
      if (nextW > maxW) {
        nextW = maxW;
        nextH = nextW / aspect;
      }
      nextX = Math.max(0, Math.min(maxW - nextW, anchorCenterX - nextW / 2));
    } else if (hdl === "n") {
      const availH = anchorBottom;
      nextH = Math.max(minSize, Math.min(availH, sc.h - dy));
      nextW = nextH * aspect;
      if (nextW > maxW) {
        nextW = maxW;
        nextH = nextW / aspect;
      }
      nextY = anchorBottom - nextH;
      nextX = Math.max(0, Math.min(maxW - nextW, anchorCenterX - nextW / 2));
    }

    setCrop({
      x: Math.max(0, Math.round(nextX)),
      y: Math.max(0, Math.round(nextY)),
      w: Math.max(1, Math.round(nextW)),
      h: Math.max(1, Math.round(nextH)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.handle = null;
    setActiveHandle(null);
  };

  const exportCroppedBlob = async (): Promise<{ blob: Blob; width: number; height: number } | null> => {
    const srcCanvas = transformedCanvasRef.current;
    if (!srcCanvas) return null;

    const outW = Math.max(1, crop.w);
    const outH = Math.max(1, crop.h);
    const outCanvas = document.createElement("canvas");
    outCanvas.width = outW;
    outCanvas.height = outH;

    const ctx = outCanvas.getContext("2d", { alpha: format !== "image/jpeg" });
    if (!ctx) return null;

    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.drawImage(srcCanvas, crop.x, crop.y, outW, outH, 0, 0, outW, outH);
    const blob = await canvasToBlob(outCanvas, format, 0.92);
    return { blob, width: outW, height: outH };
  };

  const handlePreview = async () => {
    const res = await exportCroppedBlob();
    if (!res) return;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(res.blob);
    previewUrlRef.current = url;
    setPreviewData({ url, size: res.blob.size, width: res.width, height: res.height });
  };

  const handleDownload = async () => {
    if (!activeImage) return;
    const res = await exportCroppedBlob();
    if (!res) return;
    downloadBlob(res.blob, `${getFileBaseName(activeImage.name)}-cropped.${MIME_TO_EXT[format]}`);
  };

  const handleResetCrop = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setPresetId("freeform");
    if (transformedDims.w > 0 && transformedDims.h > 0) {
      const w = Math.round(transformedDims.w * 0.8);
      const h = Math.round(transformedDims.h * 0.8);
      setCrop({
        x: Math.round((transformedDims.w - w) / 2),
        y: Math.round((transformedDims.h - h) / 2),
        w,
        h,
      });
    }
  };

  if (!activeImage) {
    return (
      <Dropzone
        onFilesSelected={addFiles}
        multiple={false}
        title="Drag & drop an image to crop"
        subtitle="Resize any of the 8 crop handles, rotate, flip, and export in PNG, JPG, or WebP."
      />
    );
  }

  const leftPct = transformedDims.w ? (crop.x / transformedDims.w) * 100 : 0;
  const topPct = transformedDims.h ? (crop.y / transformedDims.h) * 100 : 0;
  const widthPct = transformedDims.w ? (crop.w / transformedDims.w) * 100 : 100;
  const heightPct = transformedDims.h ? (crop.h / transformedDims.h) * 100 : 100;

  return (
    <div className="space-y-6">
      {/* Controls Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs space-y-5">
        {/* Aspect Ratios */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1">
            Aspect Ratio:
          </span>
          {ASPECT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePresetClick(p)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                presetId === p.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700"
              }`}
            >
              {p.label}
            </button>
          ))}

          {presetId === "custom" && (
            <div className="flex items-center gap-1.5 ml-2">
              <input
                type="number"
                min={1}
                max={100}
                value={customW}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value));
                  setCustomW(val);
                  applyAspectToCurrentCrop(customH > 0 ? val / customH : 1);
                }}
                aria-label="Custom aspect ratio width"
                className="w-16 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1 text-xs font-semibold text-center"
              />
              <span className="text-xs font-bold text-slate-400">:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={customH}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value));
                  setCustomH(val);
                  applyAspectToCurrentCrop(val > 0 ? customW / val : 1);
                }}
                aria-label="Custom aspect ratio height"
                className="w-16 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1 text-xs font-semibold text-center"
              />
            </div>
          )}
        </div>

        {/* Zoom, Rotate & Flip */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-center pt-3 border-t border-slate-100 dark:border-zinc-800">
          <div className="md:col-span-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="rounded-lg border border-slate-200 dark:border-zinc-700 p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Zoom level"
              className="flex-1 accent-indigo-600 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="rounded-lg border border-slate-200 dark:border-zinc-700 p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono font-semibold text-slate-600 dark:text-zinc-300 w-10 text-right">
              {zoom.toFixed(1)}×
            </span>
          </div>

          <div className="md:col-span-7 flex flex-wrap items-center gap-2 md:justify-end">
            {[90, 180, 270].map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => setRotation((r) => (r === deg ? 0 : deg))}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                  rotation === deg
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                    : "border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800"
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" />
                {deg}°
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFlipH((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                flipH
                  ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                  : "border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800"
              }`}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              Flip H
            </button>
            <button
              type="button"
              onClick={() => setFlipV((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                flipV
                  ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                  : "border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800"
              }`}
            >
              <FlipVertical2 className="h-3.5 w-3.5" />
              Flip V
            </button>
            <button
              type="button"
              onClick={handleResetCrop}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => removeImage(activeImage.id)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Change Image
            </button>
          </div>
        </div>

        {/* Selection info & Export */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <div className="text-xs font-mono text-slate-500 dark:text-zinc-400">
            Crop: <strong>{crop.w} × {crop.h} px</strong> (at {crop.x}, {crop.y})
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputMime)}
              aria-label="Output format"
              className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-xs font-semibold"
            >
              <option value="image/png">PNG (.png)</option>
              <option value="image/jpeg">JPG (.jpg)</option>
              <option value="image/webp">WebP (.webp)</option>
            </select>

            <button
              type="button"
              onClick={handlePreview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-700 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Crop
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl sorts-btn-primary px-5 py-2 text-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download Cropped
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 8-Handle Crop Viewport */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-zinc-950 p-6 sm:p-8 overflow-auto flex items-center justify-center min-h-[420px]">
        <div
          ref={overlayRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
          }}
          className="relative inline-block select-none touch-none transition-transform duration-75"
        >
          <canvas
            ref={displayCanvasRef}
            className="max-h-[500px] w-auto max-w-full block rounded"
          />

          {/* Crop Box + 8 Handles */}
          <div
            onPointerDown={(e) => handlePointerDown(e, "move")}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
            }}
            className="absolute border-2 border-indigo-400 shadow-[0_0_0_9999px_rgba(9,9,11,0.62)] cursor-move"
          >
            {/* Rule of thirds grid */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-white/25" />
              <div className="border-r border-white/25" />
              <div />
            </div>

            {/* Dimension Badge */}
            <div className="pointer-events-none absolute top-2 left-2 rounded bg-zinc-900/80 px-1.5 py-0.5 text-[10px] font-mono text-white">
              {crop.w} × {crop.h}
            </div>

            {/* 4 Corner Handles (Circular with generous hit target) */}
            {(
              [
                { id: "nw", pos: "-top-3.5 -left-3.5", cursor: "cursor-nwse-resize" },
                { id: "ne", pos: "-top-3.5 -right-3.5", cursor: "cursor-nesw-resize" },
                { id: "se", pos: "-bottom-3.5 -right-3.5", cursor: "cursor-nwse-resize" },
                { id: "sw", pos: "-bottom-3.5 -left-3.5", cursor: "cursor-nesw-resize" },
              ] as { id: DragHandle; pos: string; cursor: string }[]
            ).map((h) => (
              <div
                key={h.id}
                onPointerDown={(e) => handlePointerDown(e, h.id)}
                aria-label={`Resize ${h.id} corner`}
                className={`absolute ${h.pos} ${h.cursor} z-20 flex h-7 w-7 items-center justify-center group`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border-2 border-white bg-indigo-600 shadow-md transition-transform group-hover:scale-125 ${
                    activeHandle === h.id ? "scale-125 bg-indigo-500" : ""
                  }`}
                />
              </div>
            ))}

            {/* 4 Edge Handles (Rectangular with generous hit target) */}
            {(
              [
                {
                  id: "n",
                  pos: "-top-3.5 left-1/2 -translate-x-1/2 h-7 w-10",
                  bar: "h-1.5 w-6",
                  cursor: "cursor-ns-resize",
                },
                {
                  id: "s",
                  pos: "-bottom-3.5 left-1/2 -translate-x-1/2 h-7 w-10",
                  bar: "h-1.5 w-6",
                  cursor: "cursor-ns-resize",
                },
                {
                  id: "w",
                  pos: "top-1/2 -left-3.5 -translate-y-1/2 h-10 w-7",
                  bar: "h-6 w-1.5",
                  cursor: "cursor-ew-resize",
                },
                {
                  id: "e",
                  pos: "top-1/2 -right-3.5 -translate-y-1/2 h-10 w-7",
                  bar: "h-6 w-1.5",
                  cursor: "cursor-ew-resize",
                },
              ] as { id: DragHandle; pos: string; bar: string; cursor: string }[]
            ).map((h) => (
              <div
                key={h.id}
                onPointerDown={(e) => handlePointerDown(e, h.id)}
                aria-label={`Resize ${h.id} edge`}
                className={`absolute ${h.pos} ${h.cursor} z-20 flex items-center justify-center group`}
              >
                <span
                  className={`${h.bar} rounded-full border border-white bg-indigo-600 shadow transition-transform group-hover:scale-125 ${
                    activeHandle === h.id ? "scale-125 bg-indigo-500" : ""
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cropped image preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setPreviewData(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Cropped Preview
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {previewData.width} × {previewData.height} px • {formatBytes(previewData.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                aria-label="Close preview"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-video w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-200 dark:border-zinc-800 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewData.url}
                alt="Cropped preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="rounded-xl border border-slate-200 dark:border-zinc-700 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download {MIME_TO_EXT[format].toUpperCase()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
