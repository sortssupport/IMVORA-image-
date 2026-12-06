"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import {
  Archive,
  Download,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  downloadBlob,
  getFileBaseName,
  loadImageFromFile,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type WatermarkMode = "text" | "logo";
type WatermarkPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "center"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
  | "custom";

type OutputMime = "image/png" | "image/jpeg" | "image/webp";

const POSITIONS: { id: WatermarkPosition; label: string }[] = [
  { id: "top-left", label: "Top Left" },
  { id: "top-center", label: "Top Center" },
  { id: "top-right", label: "Top Right" },
  { id: "center", label: "Center" },
  { id: "bottom-left", label: "Bottom Left" },
  { id: "bottom-center", label: "Bottom Center" },
  { id: "bottom-right", label: "Bottom Right" },
  { id: "custom", label: "Custom X/Y" },
];

const FONT_FAMILIES = [
  { label: "Sans-Serif", value: "sans-serif" },
  { label: "Serif", value: "serif" },
  { label: "Monospace", value: "monospace" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Impact", value: "Impact, sans-serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
];

const MIME_TO_EXT: Record<OutputMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function ImageWatermarkTool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeImage = images[Math.min(selectedIndex, Math.max(0, images.length - 1))];

  const [mode, setMode] = useState<WatermarkMode>("text");
  // Text options
  const [text, setText] = useState("© IMVORA");
  const [fontFamily, setFontFamily] = useState("sans-serif");
  const [fontSize, setFontSize] = useState(42);
  const [fontWeight, setFontWeight] = useState<"400" | "500" | "700" | "800">("700");
  const [color, setColor] = useState("#ffffff");

  // Logo options
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [logoScalePct, setLogoScalePct] = useState(22);

  // Shared layer options
  const [opacity, setOpacity] = useState(70);
  const [rotation, setRotation] = useState(-20);
  const [position, setPosition] = useState<WatermarkPosition>("bottom-right");
  const [customX, setCustomX] = useState(50);
  const [customY, setCustomY] = useState(50);
  const [repeatPattern, setRepeatPattern] = useState(false);

  // Export options
  const [format, setFormat] = useState<OutputMime>("image/png");
  const [quality, setQuality] = useState(92);
  const [zipping, setZipping] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    };
  }, [logoPreviewUrl]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
    e.target.value = "";
  };

  const renderWatermarkedCanvas = useCallback(
    async (file: File, targetCanvas: HTMLCanvasElement) => {
      const loaded = await loadImageFromFile(file);
      let loadedLogo: Awaited<ReturnType<typeof loadImageFromFile>> | null = null;
      if (mode === "logo" && logoFile) {
        loadedLogo = await loadImageFromFile(logoFile);
      }

      try {
        const w = loaded.width;
        const h = loaded.height;
        targetCanvas.width = w;
        targetCanvas.height = h;
        const ctx = targetCanvas.getContext("2d", { alpha: format !== "image/jpeg" });
        if (!ctx) return;

        if (format === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
        }

        ctx.drawImage(loaded.img, 0, 0, w, h);

        ctx.save();
        ctx.globalAlpha = opacity / 100;
        const rad = (rotation * Math.PI) / 180;

        if (mode === "text") {
          ctx.fillStyle = color;
          ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
          ctx.textBaseline = "middle";
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0,0,0,0.35)";
          ctx.shadowBlur = 4;

          const textW = ctx.measureText(text || " ").width;
          const pad = Math.max(24, fontSize * 0.8);

          if (repeatPattern) {
            const stepX = Math.max(160, textW + 80);
            const stepY = Math.max(110, fontSize * 3.2);
            for (let y = 0; y < h + stepY; y += stepY) {
              for (let x = 0; x < w + stepX; x += stepX) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(rad);
                ctx.fillText(text, 0, 0);
                ctx.restore();
              }
            }
          } else {
            let x = w / 2;
            let y = h / 2;
            if (position === "top-left") {
              x = pad + textW / 2;
              y = pad;
            } else if (position === "top-center") {
              x = w / 2;
              y = pad;
            } else if (position === "top-right") {
              x = w - pad - textW / 2;
              y = pad;
            } else if (position === "bottom-left") {
              x = pad + textW / 2;
              y = h - pad;
            } else if (position === "bottom-center") {
              x = w / 2;
              y = h - pad;
            } else if (position === "bottom-right") {
              x = w - pad - textW / 2;
              y = h - pad;
            } else if (position === "custom") {
              x = (customX / 100) * w;
              y = (customY / 100) * h;
            }

            ctx.translate(x, y);
            ctx.rotate(rad);
            ctx.fillText(text, 0, 0);
          }
        } else if (mode === "logo" && loadedLogo) {
          const logoW = Math.max(16, (w * logoScalePct) / 100);
          const logoH = (logoW / loadedLogo.width) * loadedLogo.height;
          const pad = Math.max(20, Math.round(w * 0.03));

          if (repeatPattern) {
            const stepX = logoW + Math.max(60, logoW * 0.6);
            const stepY = logoH + Math.max(60, logoH * 0.6);
            for (let y = 0; y < h + stepY; y += stepY) {
              for (let x = 0; x < w + stepX; x += stepX) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(rad);
                ctx.drawImage(loadedLogo.img, -logoW / 2, -logoH / 2, logoW, logoH);
                ctx.restore();
              }
            }
          } else {
            let cx = w / 2;
            let cy = h / 2;
            if (position === "top-left") {
              cx = pad + logoW / 2;
              cy = pad + logoH / 2;
            } else if (position === "top-center") {
              cx = w / 2;
              cy = pad + logoH / 2;
            } else if (position === "top-right") {
              cx = w - pad - logoW / 2;
              cy = pad + logoH / 2;
            } else if (position === "bottom-left") {
              cx = pad + logoW / 2;
              cy = h - pad - logoH / 2;
            } else if (position === "bottom-center") {
              cx = w / 2;
              cy = h - pad - logoH / 2;
            } else if (position === "bottom-right") {
              cx = w - pad - logoW / 2;
              cy = h - pad - logoH / 2;
            } else if (position === "custom") {
              cx = (customX / 100) * w;
              cy = (customY / 100) * h;
            }

            ctx.translate(cx, cy);
            ctx.rotate(rad);
            ctx.drawImage(loadedLogo.img, -logoW / 2, -logoH / 2, logoW, logoH);
          }
        }

        ctx.restore();
      } finally {
        URL.revokeObjectURL(loaded.objectUrl);
        if (loadedLogo) URL.revokeObjectURL(loadedLogo.objectUrl);
      }
    },
    [
      mode,
      logoFile,
      format,
      opacity,
      rotation,
      color,
      fontWeight,
      fontSize,
      fontFamily,
      text,
      repeatPattern,
      position,
      customX,
      customY,
      logoScalePct,
    ]
  );

  useEffect(() => {
    if (!activeImage || !canvasRef.current) return;
    renderWatermarkedCanvas(activeImage.file, canvasRef.current);
  }, [activeImage, renderWatermarkedCanvas]);

  const handleDownloadCurrent = async () => {
    if (!activeImage || !canvasRef.current) return;
    const blob = await canvasToBlob(canvasRef.current, format, quality / 100);
    downloadBlob(
      blob,
      `${getFileBaseName(activeImage.name)}-watermarked.${MIME_TO_EXT[format]}`
    );
  };

  const handleDownloadAllZip = async () => {
    if (images.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      const ext = MIME_TO_EXT[format];

      for (const item of images) {
        const off = document.createElement("canvas");
        await renderWatermarkedCanvas(item.file, off);
        const blob = await canvasToBlob(off, format, quality / 100);
        const base = getFileBaseName(item.name);
        let name = `${base}-watermarked.${ext}`;
        let idx = 1;
        while (used.has(name)) {
          name = `${base}-watermarked-${idx}.${ext}`;
          idx++;
        }
        used.add(name);
        zip.file(name, blob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "sorts-watermarked-images.zip");
    } finally {
      setZipping(false);
    }
  };

  if (!activeImage) {
    return (
      <Dropzone
        onFilesSelected={addFiles}
        multiple
        title="Drag & drop images to watermark"
        subtitle="Add custom text or transparent logo watermarks to single or multiple images locally."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Sidebar Controls */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs space-y-5">
        {/* Watermark Type Tabs */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("text")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "text"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
            }`}
          >
            <Type className="h-4 w-4" />
            Text Watermark
          </button>
          <button
            type="button"
            onClick={() => setMode("logo")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "logo"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
            }`}
          >
            <ImagePlus className="h-4 w-4" />
            Logo / Image
          </button>
        </div>

        {mode === "text" ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5">
                Watermark Text
              </label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5">
                  Font Family
                </label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs font-medium"
                >
                  {FONT_FAMILIES.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5">
                  Font Weight
                </label>
                <select
                  value={fontWeight}
                  onChange={(e) =>
                    setFontWeight(e.target.value as "400" | "500" | "700" | "800")
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs font-medium"
                >
                  <option value="400">Regular (400)</option>
                  <option value="500">Medium (500)</option>
                  <option value="700">Bold (700)</option>
                  <option value="800">Extra Bold (800)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 items-end">
              <div className="col-span-2">
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Font Size
                  </label>
                  <span className="text-xs font-mono font-bold text-indigo-600">
                    {fontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={160}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Color
                </label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 dark:border-zinc-700 cursor-pointer"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5">
                Watermark Logo (PNG / WebP / SVG)
              </label>
              <div className="flex items-center gap-3">
                <label className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-xs font-semibold hover:border-indigo-500 cursor-pointer">
                  <ImagePlus className="h-4 w-4 text-indigo-500" />
                  {logoFile ? logoFile.name : "Choose Logo Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
                {logoPreviewUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoPreviewUrl}
                    alt="Logo preview"
                    className="h-10 w-10 rounded-lg object-contain checkerboard-bg border border-slate-200 dark:border-zinc-700"
                  />
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Watermark Size (% Width)
                </label>
                <span className="text-xs font-bold text-indigo-600">{logoScalePct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={80}
                value={logoScalePct}
                onChange={(e) => setLogoScalePct(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Opacity & Rotation */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Opacity
              </label>
              <span className="text-xs font-bold text-indigo-600">{opacity}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Rotation
              </label>
              <span className="text-xs font-mono font-bold text-indigo-600">{rotation}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Position & Repeat Pattern */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Position
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer">
              <input
                type="checkbox"
                checked={repeatPattern}
                onChange={(e) => setRepeatPattern(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Repeat Pattern
            </label>
          </div>

          {!repeatPattern && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {POSITIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPosition(p.id)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold border cursor-pointer transition-colors ${
                    position === p.id
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {!repeatPattern && position === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>X Position</span>
                  <span>{customX}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={customX}
                  onChange={(e) => setCustomX(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>Y Position</span>
                  <span>{customY}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={customY}
                  onChange={(e) => setCustomY(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Export Controls */}
        <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputMime)}
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs font-semibold"
              >
                <option value="image/png">PNG (.png)</option>
                <option value="image/jpeg">JPG (.jpg)</option>
                <option value="image/webp">WebP (.webp)</option>
              </select>
            </div>
            {format !== "image/png" && (
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Quality</span>
                  <span className="font-bold text-indigo-600">{quality}%</span>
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
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleDownloadCurrent}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl sorts-btn-primary px-4 py-2.5 text-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download {MIME_TO_EXT[format].toUpperCase()}
            </button>
            {images.length > 1 && (
              <button
                type="button"
                disabled={zipping}
                onClick={handleDownloadAllZip}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
              >
                {zipping ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Archive className="h-3.5 w-3.5" />
                )}
                All as ZIP ({images.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Live Preview & Batch Strip */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 p-4 flex justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            className="max-h-[520px] w-auto max-w-full rounded-lg shadow-sm"
          />
        </div>

        {/* Batch Image Switcher */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
              Batch Images ({images.length}) — click to preview
            </span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800">
                <Plus className="h-3.5 w-3.5" />
                Add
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
                  setSelectedIndex(0);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-semibold text-rose-600 cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {images.map((item, idx) => (
              <div
                key={item.id}
                className={`relative group rounded-xl border p-1 cursor-pointer transition-all ${
                  idx === selectedIndex
                    ? "border-indigo-600 ring-2 ring-indigo-500/30"
                    : "border-slate-200 dark:border-zinc-800"
                }`}
                onClick={() => setSelectedIndex(idx)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.name}
                  className="h-12 w-16 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(item.id);
                  }}
                  aria-label={`Remove ${item.name}`}
                  className="absolute -top-1.5 -right-1.5 hidden group-hover:flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-rose-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
