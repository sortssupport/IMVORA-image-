"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import {
  Download,
  Eye,
  FileText,
  Grid,
  Info,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  downloadBlob,
  getFileBaseName,
  loadImageFromFile,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type PresetId = "india" | "us" | "custom";
type DpiOption = 150 | 300 | 600;
type Unit = "mm" | "in";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const SHEET_MARGIN_MM = 10;
const SHEET_GAP_MM = 5;

function mmToPx(mm: number, dpi: number): number {
  return Math.max(10, Math.round((mm / 25.4) * dpi));
}

export function PassportPhotoMakerTool() {
  const { images, addFiles, removeImage } = useUploadedImages();
  const activeImage = images[0];

  const [presetId, setPresetId] = useState<PresetId>("india");
  const [unit, setUnit] = useState<Unit>("mm");
  const [customW, setCustomW] = useState<number>(35);
  const [customH, setCustomH] = useState<number>(45);
  const [dpi, setDpi] = useState<DpiOption>(300);

  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [singleFormat, setSingleFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");

  const [previewTab, setPreviewTab] = useState<"single" | "sheet">("single");
  const [copyCount, setCopyCount] = useState<number | "max">("max");

  const singleCanvasRef = useRef<HTMLCanvasElement>(null);
  const sheetCanvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; baseX: number; baseY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    baseX: 0,
    baseY: 0,
  });

  // Physical dimensions in mm
  const physicalMm = useMemo(() => {
    if (presetId === "india") return { w: 35, h: 45, label: "35 × 45 mm" };
    if (presetId === "us") return { w: 50.8, h: 50.8, label: "2 × 2 in (50.8 × 50.8 mm)" };
    const safeW = Math.max(5, customW);
    const safeH = Math.max(5, customH);
    const wMm = unit === "in" ? safeW * 25.4 : safeW;
    const hMm = unit === "in" ? safeH * 25.4 : safeH;
    return {
      w: wMm,
      h: hMm,
      label: `${safeW} × ${safeH} ${unit}`,
    };
  }, [presetId, unit, customW, customH]);

  const outputPx = useMemo(
    () => ({
      w: mmToPx(physicalMm.w, dpi),
      h: mmToPx(physicalMm.h, dpi),
    }),
    [physicalMm, dpi]
  );

  // A4 layout grid calculations
  const a4Grid = useMemo(() => {
    const usableW = A4_WIDTH_MM - SHEET_MARGIN_MM * 2;
    const usableH = A4_HEIGHT_MM - SHEET_MARGIN_MM * 2;
    const cols = Math.max(1, Math.floor((usableW + SHEET_GAP_MM) / (physicalMm.w + SHEET_GAP_MM)));
    const rows = Math.max(1, Math.floor((usableH + SHEET_GAP_MM) / (physicalMm.h + SHEET_GAP_MM)));
    const maxCopies = cols * rows;
    const actualCopies = copyCount === "max" ? maxCopies : Math.min(copyCount, maxCopies);
    return { cols, rows, maxCopies, actualCopies };
  }, [physicalMm, copyCount]);

  const renderSinglePhoto = useCallback(
    async (targetCanvas: HTMLCanvasElement) => {
      if (!activeImage) return;
      const loaded = await loadImageFromFile(activeImage.file);
      try {
        targetCanvas.width = outputPx.w;
        targetCanvas.height = outputPx.h;
        const ctx = targetCanvas.getContext("2d");
        if (!ctx) return;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, outputPx.w, outputPx.h);

        const baseScale = Math.max(outputPx.w / loaded.width, outputPx.h / loaded.height);
        const scale = baseScale * zoom;
        const drawW = loaded.width * scale;
        const drawH = loaded.height * scale;

        ctx.save();
        ctx.translate(outputPx.w / 2 + offsetX, outputPx.h / 2 + offsetY);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(loaded.img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      } finally {
        URL.revokeObjectURL(loaded.objectUrl);
      }
    },
    [activeImage, outputPx, bgColor, zoom, offsetX, offsetY, rotation]
  );

  const renderA4Sheet = useCallback(
    async (targetCanvas: HTMLCanvasElement, sourcePhotoCanvas: HTMLCanvasElement) => {
      const sheetW = mmToPx(A4_WIDTH_MM, dpi);
      const sheetH = mmToPx(A4_HEIGHT_MM, dpi);
      const marginPx = mmToPx(SHEET_MARGIN_MM, dpi);
      const gapPx = mmToPx(SHEET_GAP_MM, dpi);

      targetCanvas.width = sheetW;
      targetCanvas.height = sheetH;
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sheetW, sheetH);

      let placed = 0;
      for (let r = 0; r < a4Grid.rows; r++) {
        for (let c = 0; c < a4Grid.cols; c++) {
          if (placed >= a4Grid.actualCopies) break;
          const x = marginPx + c * (outputPx.w + gapPx);
          const y = marginPx + r * (outputPx.h + gapPx);
          ctx.drawImage(sourcePhotoCanvas, x, y, outputPx.w, outputPx.h);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = Math.max(1, Math.round(dpi / 150));
          ctx.strokeRect(x, y, outputPx.w, outputPx.h);
          placed++;
        }
      }
    },
    [dpi, a4Grid, outputPx]
  );

  useEffect(() => {
    let cancelled = false;
    async function updateCanvases() {
      if (!activeImage || !singleCanvasRef.current) return;
      await renderSinglePhoto(singleCanvasRef.current);
      if (!cancelled && previewTab === "sheet" && sheetCanvasRef.current) {
        await renderA4Sheet(sheetCanvasRef.current, singleCanvasRef.current);
      }
    }
    updateCanvases();
    return () => {
      cancelled = true;
    };
  }, [activeImage, renderSinglePhoto, renderA4Sheet, previewTab]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: offsetX,
      baseY: offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !singleCanvasRef.current) return;
    const rect = singleCanvasRef.current.getBoundingClientRect();
    const scaleRatio = outputPx.w / Math.max(1, rect.width);
    const dx = Math.round((e.clientX - dragRef.current.startX) * scaleRatio);
    const dy = Math.round((e.clientY - dragRef.current.startY) * scaleRatio);
    setOffsetX(dragRef.current.baseX + dx);
    setOffsetY(dragRef.current.baseY + dy);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleResetFraming = () => {
    setZoom(1);
    setRotation(0);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleDownloadSingle = async () => {
    if (!activeImage || !singleCanvasRef.current) return;
    await renderSinglePhoto(singleCanvasRef.current);
    const blob = await canvasToBlob(singleCanvasRef.current, singleFormat, 0.96);
    const ext = singleFormat === "image/png" ? "png" : "jpg";
    downloadBlob(
      blob,
      `${getFileBaseName(activeImage.name)}-passport-${presetId}-${dpi}dpi.${ext}`
    );
  };

  const handleDownloadA4Pdf = async () => {
    if (!activeImage || !singleCanvasRef.current) return;
    await renderSinglePhoto(singleCanvasRef.current);
    const photoDataUrl = singleCanvasRef.current.toDataURL("image/jpeg", 0.96);

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    let placed = 0;
    pdf.setDrawColor(200, 205, 213);
    pdf.setLineWidth(0.2);

    for (let r = 0; r < a4Grid.rows; r++) {
      for (let c = 0; c < a4Grid.cols; c++) {
        if (placed >= a4Grid.actualCopies) break;
        const xMm = SHEET_MARGIN_MM + c * (physicalMm.w + SHEET_GAP_MM);
        const yMm = SHEET_MARGIN_MM + r * (physicalMm.h + SHEET_GAP_MM);
        pdf.addImage(photoDataUrl, "JPEG", xMm, yMm, physicalMm.w, physicalMm.h);
        pdf.rect(xMm, yMm, physicalMm.w, physicalMm.h);
        placed++;
      }
    }

    pdf.save(`${getFileBaseName(activeImage.name)}-a4-passport-sheet.pdf`);
  };

  if (!activeImage) {
    return (
      <Dropzone
        onFilesSelected={addFiles}
        multiple={false}
        title="Drag & drop a portrait photograph"
        subtitle="Frame passport or ID photos at 150, 300, or 600 DPI and generate an A4 printable PDF sheet locally."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* General Dimensions Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-indigo-200/70 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/30 p-4 text-xs sm:text-sm text-indigo-900 dark:text-indigo-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" />
        <p>
          Presets reflect <strong>general photo dimensions</strong>; official biometric, head
          ratio, background, and sizing requirements can vary by issuing authority. Always verify
          your final photo against your authority&apos;s official guidelines.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-5 shadow-xs">
          {/* Presets */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
              General Photo Size Preset
            </label>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: "india" as PresetId,
                  title: "India Passport Photo",
                  sub: "35 × 45 mm (general dimension)",
                },
                {
                  id: "us" as PresetId,
                  title: "US Passport Photo",
                  sub: "2 × 2 inches (general dimension)",
                },
                {
                  id: "custom" as PresetId,
                  title: "Custom Dimensions",
                  sub: "Set custom width & height in mm or inches",
                },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer ${
                    presetId === p.id
                      ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50"
                      : "border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50"
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {p.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{p.sub}</p>
                </button>
              ))}
            </div>

            {presetId === "custom" && (
              <div className="mt-3 grid grid-cols-3 gap-2 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Width
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={200}
                    step={0.5}
                    value={customW}
                    onChange={(e) => setCustomW(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Height
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={250}
                    step={0.5}
                    value={customH}
                    onChange={(e) => setCustomH(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Unit
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as Unit)}
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1.5 text-xs font-semibold"
                  >
                    <option value="mm">mm</option>
                    <option value="in">inches</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* DPI Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Print Resolution (DPI)
              </span>
              <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {outputPx.w} × {outputPx.h} px
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([150, 300, 600] as DpiOption[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDpi(d)}
                  className={`rounded-xl border py-2 text-xs font-bold cursor-pointer transition-colors ${
                    dpi === d
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300"
                  }`}
                >
                  {d} DPI
                </button>
              ))}
            </div>
          </div>

          {/* Zoom & Rotate */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Zoom
                </label>
                <span className="text-xs font-bold text-indigo-600">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Rotate
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-indigo-600">
                    {rotation}°
                  </span>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => ((r + 90 + 180) % 360) - 180)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                  >
                    <RotateCw className="h-3 w-3" /> +90°
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleResetFraming}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-indigo-600 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Framing
              </button>
              <button
                type="button"
                onClick={() => removeImage(activeImage.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Change Photo
              </button>
            </div>
          </div>

          {/* Background Color */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Background
            </span>
            <div className="flex items-center gap-2">
              {["#ffffff", "#f8fafc", "#e0f2fe"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBgColor(c)}
                  style={{ backgroundColor: c }}
                  aria-label={`Select background ${c}`}
                  className={`h-7 w-7 rounded-full border cursor-pointer ${
                    bgColor.toLowerCase() === c
                      ? "ring-2 ring-indigo-600 border-white"
                      : "border-slate-300"
                  }`}
                />
              ))}
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                aria-label="Custom background color"
                className="h-7 w-9 rounded border border-slate-300 cursor-pointer"
              />
            </div>
          </div>

          {/* A4 Print Sheet Copies */}
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                A4 Print Sheet Copies
              </label>
              <span className="text-xs text-slate-500">
                Max fit: {a4Grid.maxCopies} ({a4Grid.cols}×{a4Grid.rows})
              </span>
            </div>
            <select
              value={String(copyCount)}
              onChange={(e) =>
                setCopyCount(e.target.value === "max" ? "max" : Number(e.target.value))
              }
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs font-semibold"
            >
              <option value="max">Auto-Fill A4 ({a4Grid.maxCopies} copies)</option>
              {[2, 4, 6, 8, 12]
                .filter((n) => n <= a4Grid.maxCopies)
                .map((n) => (
                  <option key={n} value={n}>
                    {n} copies on A4
                  </option>
                ))}
            </select>
          </div>

          {/* Downloads */}
          <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <select
                value={singleFormat}
                onChange={(e) =>
                  setSingleFormat(e.target.value as "image/jpeg" | "image/png")
                }
                aria-label="Single photo format"
                className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2.5 text-xs font-semibold"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl sorts-btn-primary px-4 py-2.5 text-xs cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download Photo ({dpi} DPI)
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadA4Pdf}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              Download A4 Print Sheet (PDF • {a4Grid.actualCopies} copies)
            </button>
          </div>
        </div>

        {/* Right Preview & Face Positioning Guidance */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTab("single")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    previewTab === "single"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Single Photo ({physicalMm.label})
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("sheet")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    previewTab === "sheet"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  A4 Print Sheet ({a4Grid.actualCopies}×)
                </button>
              </div>

              {previewTab === "single" && (
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showGuide}
                    onChange={(e) => setShowGuide(e.target.checked)}
                    className="rounded accent-indigo-600"
                  />
                  Head Positioning Guide
                </label>
              )}
            </div>

            {/* Canvas Container */}
            <div className="rounded-xl bg-slate-100 dark:bg-zinc-950 p-4 flex flex-col items-center justify-center">
              {previewTab === "single" ? (
                <div className="relative inline-block shadow-md rounded-lg overflow-hidden border border-slate-300 dark:border-zinc-700">
                  <canvas
                    ref={singleCanvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    title="Drag to reposition portrait"
                    className="max-h-[440px] w-auto max-w-full block cursor-grab active:cursor-grabbing touch-none"
                  />
                  {showGuide && (
                    <div className="pointer-events-none absolute inset-0">
                      {/* Center vertical line */}
                      <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-indigo-400/70" />
                      {/* Eye level horizontal line (~42% from top) */}
                      <div className="absolute inset-x-0 top-[42%] h-px border-t border-dashed border-emerald-400/80" />
                      {/* Head oval */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-[62%] w-[52%] -translate-y-[4%] rounded-full border-2 border-dashed border-indigo-400/80" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <canvas ref={singleCanvasRef} className="hidden" />
                  <canvas
                    ref={sheetCanvasRef}
                    className="max-h-[500px] w-auto max-w-full rounded-lg shadow-md border border-slate-300 dark:border-zinc-700"
                  />
                </>
              )}

              <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400 text-center">
                {previewTab === "single"
                  ? "Drag the photo to reposition. Alignment guides are visual only and are not included in downloads."
                  : `A4 Print Sheet (210 × 297 mm @ ${dpi} DPI) with ${a4Grid.actualCopies} copies and cut lines.`}
              </p>
            </div>
          </div>

          {/* Face Positioning Guidance */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 text-xs text-slate-600 dark:text-zinc-400 space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Face Positioning Guidance
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Center your face along the vertical dashed line with eyes near the green eye-line.</li>
              <li>Leave balanced headroom above the crown of the head inside the oval guide.</li>
              <li>Use even lighting without harsh shadows and face the camera directly with a neutral expression.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
