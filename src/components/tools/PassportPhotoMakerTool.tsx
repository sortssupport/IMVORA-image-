"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Brush,
  ChevronDown,
  ChevronUp,
  Columns2,
  Crosshair,
  Download,
  Eraser,
  Eye,
  FileText,
  Grid,
  ImagePlus,
  Info,
  Loader2,
  Redo2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  downloadBlob,
  getFileBaseName,
  loadImageFromFile,
} from "@/lib/image-processing";
import {
  BACKGROUND_COLOUR_PRESETS,
  mmToPixels,
  PASSPORT_COUNTRY_PRESETS,
  type CountryPresetId,
} from "@/lib/passport-presets";
import {
  disposePortraitSegmenter,
  segmentPortraitAlphaMask,
  type SegmentationProgress,
} from "@/lib/portrait-segmentation";
import { trackEvent } from "@/lib/analytics";
import { Dropzone } from "@/components/Dropzone";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

type StudioStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;
type DpiOption = 150 | 300 | 600;
type Unit = "mm" | "in";
type BrushMode = "none" | "erase" | "restore";
type PreviewTab = "single" | "sheet-4x6" | "sheet-a4" | "before-after";

const STEPS: { id: StudioStep; label: string }[] = [
  { id: 1, label: "1. Upload" },
  { id: 2, label: "2. Remove BG" },
  { id: 3, label: "3. BG Colour" },
  { id: 4, label: "4. Adjust Face" },
  { id: 5, label: "5. Country & Size" },
  { id: 6, label: "6. Preview" },
  { id: 7, label: "7. Download" },
];

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const SHEET_4X6_W_MM = 152.4; // 6 inches landscape
const SHEET_4X6_H_MM = 101.6; // 4 inches

export function PassportPhotoMakerTool() {
  const { images, addFiles, clearImages } = useUploadedImages();
  const activeImage = images[0];

  const [step, setStep] = useState<StudioStep>(activeImage ? 2 : 1);

  // Step 2: Background Removal & Manual Brushes
  const [segmenting, setSegmenting] = useState(false);
  const [segProgress, setSegProgress] = useState<SegmentationProgress | null>(null);
  const [bgRemoved, setBgRemoved] = useState(false);
  const [segEngineNote, setSegEngineNote] = useState<string | null>(null);
  const [brushMode, setBrushMode] = useState<BrushMode>("none");
  const [brushSize, setBrushSize] = useState<number>(28);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 3: Background Colour & Advanced Adjustments
  const [bgColor, setBgColor] = useState<string>("#FFFFFF");
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null);
  const [showAdvancedBg, setShowAdvancedBg] = useState(false);
  const [bgBrightness, setBgBrightness] = useState<number>(100);
  const [bgSaturation, setBgSaturation] = useState<number>(100);
  const [bgIntensity, setBgIntensity] = useState<number>(100);
  const [edgeBlend, setEdgeBlend] = useState<number>(2);
  const [shadowLift, setShadowLift] = useState<number>(0);

  // Step 4: Face Positioning
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [showGuide, setShowGuide] = useState<boolean>(true);

  // Step 5: Country & Size
  const [countryId, setCountryId] = useState<CountryPresetId>("india");
  const [unit, setUnit] = useState<Unit>("mm");
  const [customW, setCustomW] = useState<number>(35);
  const [customH, setCustomH] = useState<number>(45);
  const [dpi, setDpi] = useState<DpiOption>(300);

  // Step 6 & 7: Preview, Layout & Download
  const [previewTab, setPreviewTab] = useState<PreviewTab>("single");
  const [compareMode, setCompareMode] = useState<"orig-vs-final" | "orig-vs-nobg">("orig-vs-final");
  const [compareUrls, setCompareUrls] = useState<{ finalUrl: string | null; nobgUrl: string | null }>({
    finalUrl: null,
    nobgUrl: null,
  });
  const [splitPos, setSplitPos] = useState<number>(50);
  const [copyCount, setCopyCount] = useState<number | "max">("max");
  const [sheetMarginMm, setSheetMarginMm] = useState<number>(8);
  const [sheetGapMm, setSheetGapMm] = useState<number>(4);
  const [downloadFormat, setDownloadFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");

  // Internal offscreen source & alpha mask
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cutoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const alphaMaskRef = useRef<Uint8ClampedArray | null>(null);
  const maskUndoRef = useRef<Uint8ClampedArray[]>([]);
  const maskRedoRef = useRef<Uint8ClampedArray[]>([]);
  const [historyCounts, setHistoryCounts] = useState({ undo: 0, redo: 0 });
  const [maskVersion, setMaskVersion] = useState(0);

  const bgImageObjRef = useRef<HTMLImageElement | null>(null);
  const singleCanvasRef = useRef<HTMLCanvasElement>(null);
  const transparentPreviewCanvasRef = useRef<HTMLCanvasElement>(null);
  const sheetCanvasRef = useRef<HTMLCanvasElement>(null);
  const compareBoxRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  }>({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });

  const brushDragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const isSlidingRef = useRef(false);

  // Release MediaPipe on unmount and revoke custom background URL on change/unmount
  useEffect(() => {
    return () => {
      disposePortraitSegmenter();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
    };
  }, [bgImageUrl]);

  const activePreset = useMemo(
    () => PASSPORT_COUNTRY_PRESETS.find((p) => p.id === countryId) ?? null,
    [countryId]
  );

  const physicalMm = useMemo(() => {
    if (activePreset) {
      return {
        w: activePreset.widthMm,
        h: activePreset.heightMm,
        label: activePreset.displaySize,
      };
    }
    const safeW = Math.max(5, customW || 35);
    const safeH = Math.max(5, customH || 45);
    return {
      w: unit === "in" ? safeW * 25.4 : safeW,
      h: unit === "in" ? safeH * 25.4 : safeH,
      label: `${safeW} × ${safeH} ${unit}`,
    };
  }, [activePreset, customW, customH, unit]);

  const outputPx = useMemo(
    () => ({
      w: mmToPixels(physicalMm.w, dpi),
      h: mmToPixels(physicalMm.h, dpi),
    }),
    [physicalMm, dpi]
  );

  // Sheet grid calculator
  const calcGrid = useCallback(
    (sheetW: number, sheetH: number) => {
      const usableW = Math.max(10, sheetW - sheetMarginMm * 2);
      const usableH = Math.max(10, sheetH - sheetMarginMm * 2);
      const cols = Math.max(
        1,
        Math.floor((usableW + sheetGapMm) / (physicalMm.w + sheetGapMm))
      );
      const rows = Math.max(
        1,
        Math.floor((usableH + sheetGapMm) / (physicalMm.h + sheetGapMm))
      );
      const maxCopies = cols * rows;
      const actualCopies = copyCount === "max" ? maxCopies : Math.min(copyCount, maxCopies);
      return { cols, rows, maxCopies, actualCopies };
    },
    [physicalMm, sheetMarginMm, sheetGapMm, copyCount]
  );

  const gridA4 = useMemo(() => calcGrid(A4_WIDTH_MM, A4_HEIGHT_MM), [calcGrid]);
  const grid4x6 = useMemo(() => calcGrid(SHEET_4X6_W_MM, SHEET_4X6_H_MM), [calcGrid]);

  // Rebuild cutoutCanvas from sourceCanvas + alphaMaskRef + shadowLift/edgeBlend
  const rebuildCutoutCanvas = useCallback(() => {
    const src = sourceCanvasRef.current;
    if (!src) return;

    if (!cutoutCanvasRef.current) {
      cutoutCanvasRef.current = document.createElement("canvas");
    }
    const cut = cutoutCanvasRef.current;
    cut.width = src.width;
    cut.height = src.height;

    const sCtx = src.getContext("2d");
    const cCtx = cut.getContext("2d");
    if (!sCtx || !cCtx) return;

    const srcData = sCtx.getImageData(0, 0, src.width, src.height);
    const out = cCtx.createImageData(src.width, src.height);
    const mask = alphaMaskRef.current;

    for (let i = 0; i < src.width * src.height; i++) {
      const p = i * 4;
      let r = srcData.data[p];
      let g = srcData.data[p + 1];
      let b = srcData.data[p + 2];
      const origA = srcData.data[p + 3];

      let a = mask ? Math.min(origA, mask[i]) : origA;

      // Optional subtle edge blending & shadow lift on edge pixels
      if (bgRemoved && shadowLift > 0 && a > 0 && a < 245) {
        const boost = (shadowLift / 100) * 35;
        r = Math.min(255, Math.round(r + boost));
        g = Math.min(255, Math.round(g + boost));
        b = Math.min(255, Math.round(b + boost));
      }

      if (bgRemoved && edgeBlend > 0 && a > 0 && a < 255) {
        a = Math.max(0, Math.round(a * (1 - edgeBlend * 0.03)));
      }

      out.data[p] = r;
      out.data[p + 1] = g;
      out.data[p + 2] = b;
      out.data[p + 3] = a;
    }

    cCtx.putImageData(out, 0, 0);
  }, [bgRemoved, edgeBlend, shadowLift]);

  // Load uploaded portrait into sourceCanvasRef
  useEffect(() => {
    if (!activeImage) {
      sourceCanvasRef.current = null;
      cutoutCanvasRef.current = null;
      alphaMaskRef.current = null;
      return;
    }

    let cancelled = false;
    loadImageFromFile(activeImage.file)
      .then((loaded) => {
        if (cancelled) {
          URL.revokeObjectURL(loaded.objectUrl);
          return;
        }
        const src = document.createElement("canvas");
        src.width = loaded.width;
        src.height = loaded.height;
        const ctx = src.getContext("2d");
        ctx?.drawImage(loaded.img, 0, 0);
        sourceCanvasRef.current = src;

        // Initialize full opaque mask
        const mask = new Uint8ClampedArray(loaded.width * loaded.height);
        mask.fill(255);
        alphaMaskRef.current = mask;
        maskUndoRef.current = [];
        maskRedoRef.current = [];
        setHistoryCounts({ undo: 0, redo: 0 });
        setBgRemoved(false);
        setSegEngineNote(null);
        setErrorMsg(null);

        setMaskVersion((v) => v + 1);
        setStep((prev) => (prev === 1 ? 2 : prev));

        URL.revokeObjectURL(loaded.objectUrl);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "Could not load photo.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeImage]);

  // Render composed passport photo (background + transformed cutout)
  const renderFinalPhoto = useCallback(
    (targetCanvas: HTMLCanvasElement, includeBackground = true) => {
      const cut = cutoutCanvasRef.current;
      if (!cut) return;

      targetCanvas.width = outputPx.w;
      targetCanvas.height = outputPx.h;
      const ctx = targetCanvas.getContext("2d", { alpha: !includeBackground });
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, outputPx.w, outputPx.h);

      if (includeBackground) {
        ctx.save();
        ctx.filter = `brightness(${bgBrightness}%) saturate(${bgSaturation}%)`;
        if (bgImageObjRef.current) {
          const bgImg = bgImageObjRef.current;
          const bgScale = Math.max(outputPx.w / bgImg.width, outputPx.h / bgImg.height);
          const bw = bgImg.width * bgScale;
          const bh = bgImg.height * bgScale;
          ctx.drawImage(bgImg, (outputPx.w - bw) / 2, (outputPx.h - bh) / 2, bw, bh);
        } else {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, outputPx.w, outputPx.h);
          ctx.globalAlpha = bgIntensity / 100;
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, outputPx.w, outputPx.h);
        }
        ctx.restore();
      }

      const baseScale = Math.max(outputPx.w / cut.width, outputPx.h / cut.height);
      const scale = baseScale * zoom;
      const drawW = cut.width * scale;
      const drawH = cut.height * scale;

      ctx.save();
      ctx.translate(outputPx.w / 2 + offsetX, outputPx.h / 2 + offsetY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(cut, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    },
    [outputPx, bgBrightness, bgSaturation, bgIntensity, bgColor, zoom, offsetX, offsetY, rotation]
  );

  // Render Print Sheet (4x6 or A4)
  const renderPrintSheet = useCallback(
    (targetCanvas: HTMLCanvasElement, sourcePhoto: HTMLCanvasElement, sheetWmm: number, sheetHmm: number) => {
      const sheetW = mmToPixels(sheetWmm, dpi);
      const sheetH = mmToPixels(sheetHmm, dpi);
      const marginPx = mmToPixels(sheetMarginMm, dpi);
      const gapPx = mmToPixels(sheetGapMm, dpi);
      const grid = calcGrid(sheetWmm, sheetHmm);

      targetCanvas.width = sheetW;
      targetCanvas.height = sheetH;
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, sheetW, sheetH);

      let placed = 0;
      for (let r = 0; r < grid.rows; r++) {
        for (let c = 0; c < grid.cols; c++) {
          if (placed >= grid.actualCopies) break;
          const x = marginPx + c * (outputPx.w + gapPx);
          const y = marginPx + r * (outputPx.h + gapPx);
          ctx.drawImage(sourcePhoto, x, y, outputPx.w, outputPx.h);
          ctx.strokeStyle = "#CBD5E1";
          ctx.lineWidth = Math.max(1, Math.round(dpi / 150));
          ctx.strokeRect(x, y, outputPx.w, outputPx.h);
          placed++;
        }
      }
    },
    [dpi, sheetMarginMm, sheetGapMm, calcGrid, outputPx]
  );

  // Sync preview canvases whenever state changes
  useEffect(() => {
    if (!activeImage) return;
    rebuildCutoutCanvas();

    if (singleCanvasRef.current) {
      renderFinalPhoto(singleCanvasRef.current, true);
    }
    if (transparentPreviewCanvasRef.current) {
      renderFinalPhoto(transparentPreviewCanvasRef.current, false);
    }
    if (sheetCanvasRef.current && singleCanvasRef.current) {
      if (previewTab === "sheet-4x6") {
        renderPrintSheet(sheetCanvasRef.current, singleCanvasRef.current, SHEET_4X6_W_MM, SHEET_4X6_H_MM);
      } else if (previewTab === "sheet-a4") {
        renderPrintSheet(sheetCanvasRef.current, singleCanvasRef.current, A4_WIDTH_MM, A4_HEIGHT_MM);
      }
    }
    if (previewTab === "before-after") {
      setCompareUrls({
        finalUrl: singleCanvasRef.current?.toDataURL("image/png") ?? null,
        nobgUrl: transparentPreviewCanvasRef.current?.toDataURL("image/png") ?? null,
      });
    }
  }, [activeImage, maskVersion, rebuildCutoutCanvas, renderFinalPhoto, renderPrintSheet, previewTab]);

  // Step 2: Automatic Background Removal
  const handleAutoRemoveBg = async () => {
    const src = sourceCanvasRef.current;
    if (!src) return;
    setSegmenting(true);
    setErrorMsg(null);
    setSegProgress({ stage: "Starting background removal...", percent: 10 });
    trackEvent("tool_use", { tool: "passport-photo-maker" });

    try {
      const { alphaMask, engine } = await segmentPortraitAlphaMask(src, setSegProgress);
      if (alphaMaskRef.current) {
        maskUndoRef.current.push(new Uint8ClampedArray(alphaMaskRef.current));
        if (maskUndoRef.current.length > 15) maskUndoRef.current.shift();
        maskRedoRef.current = [];
      }
      alphaMaskRef.current = alphaMask;
      setBgRemoved(true);
      setSegEngineNote(`Background removed locally (${engine}).`);
      setHistoryCounts({ undo: maskUndoRef.current.length, redo: 0 });
      setMaskVersion((v) => v + 1);
      trackEvent("process_success", { tool: "passport-photo-maker", count: 1 });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Background removal failed.");
      trackEvent("process_error", { tool: "passport-photo-maker", errorType: "segmentation_failed" });
    } finally {
      setSegmenting(false);
    }
  };

  // Manual Erase / Restore brush mapped from display canvas coordinates back to source mask
  const applyBrushAtCanvasPoint = (clientX: number, clientY: number) => {
    const disp = singleCanvasRef.current;
    const cut = cutoutCanvasRef.current;
    const mask = alphaMaskRef.current;
    if (!disp || !cut || !mask) return;

    const rect = disp.getBoundingClientRect();
    const outX = ((clientX - rect.left) / rect.width) * outputPx.w;
    const outY = ((clientY - rect.top) / rect.height) * outputPx.h;

    // Inverse transform from outputPx space to source cutout pixel space
    const baseScale = Math.max(outputPx.w / cut.width, outputPx.h / cut.height);
    const scale = baseScale * zoom;
    const dx = outX - (outputPx.w / 2 + offsetX);
    const dy = outY - (outputPx.h / 2 + offsetY);
    const rad = (-rotation * Math.PI) / 180;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
    const srcX = rx / scale + cut.width / 2;
    const srcY = ry / scale + cut.height / 2;

    const rSrc = Math.max(2, (brushSize / 2) / scale);
    const x0 = Math.max(0, Math.floor(srcX - rSrc));
    const x1 = Math.min(cut.width - 1, Math.ceil(srcX + rSrc));
    const y0 = Math.max(0, Math.floor(srcY - rSrc));
    const y1 = Math.min(cut.height - 1, Math.ceil(srcY + rSrc));

    const targetVal = brushMode === "erase" ? 0 : 255;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const distSq = (x - srcX) * (x - srcX) + (y - srcY) * (y - srcY);
        if (distSq <= rSrc * rSrc) {
          mask[y * cut.width + x] = targetVal;
        }
      }
    }
    setMaskVersion((v) => v + 1);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);

    if (brushMode !== "none") {
      if (alphaMaskRef.current) {
        maskUndoRef.current.push(new Uint8ClampedArray(alphaMaskRef.current));
        if (maskUndoRef.current.length > 15) maskUndoRef.current.shift();
        maskRedoRef.current = [];
        setHistoryCounts({ undo: maskUndoRef.current.length, redo: 0 });
      }
      brushDragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      applyBrushAtCanvasPoint(e.clientX, e.clientY);
      return;
    }

    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: offsetX,
      baseY: offsetY,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (brushMode !== "none" && brushDragRef.current.active) {
      applyBrushAtCanvasPoint(e.clientX, e.clientY);
      return;
    }
    if (!dragRef.current.active || !singleCanvasRef.current) return;
    const rect = singleCanvasRef.current.getBoundingClientRect();
    const scaleRatio = outputPx.w / Math.max(1, rect.width);
    setOffsetX(dragRef.current.baseX + Math.round((e.clientX - dragRef.current.startX) * scaleRatio));
    setOffsetY(dragRef.current.baseY + Math.round((e.clientY - dragRef.current.startY) * scaleRatio));
  };

  const handleCanvasPointerUp = () => {
    dragRef.current.active = false;
    brushDragRef.current.active = false;
  };

  const handleUndoMask = () => {
    if (maskUndoRef.current.length === 0 || !alphaMaskRef.current) return;
    maskRedoRef.current.push(new Uint8ClampedArray(alphaMaskRef.current));
    alphaMaskRef.current = maskUndoRef.current.pop()!;
    setHistoryCounts({ undo: maskUndoRef.current.length, redo: maskRedoRef.current.length });
    setMaskVersion((v) => v + 1);
  };

  const handleRedoMask = () => {
    if (maskRedoRef.current.length === 0 || !alphaMaskRef.current) return;
    maskUndoRef.current.push(new Uint8ClampedArray(alphaMaskRef.current));
    alphaMaskRef.current = maskRedoRef.current.pop()!;
    setHistoryCounts({ undo: maskUndoRef.current.length, redo: maskRedoRef.current.length });
    setMaskVersion((v) => v + 1);
  };

  const handleResetToOriginalBg = () => {
    const src = sourceCanvasRef.current;
    if (!src) return;
    if (alphaMaskRef.current) {
      maskUndoRef.current.push(new Uint8ClampedArray(alphaMaskRef.current));
    }
    const fresh = new Uint8ClampedArray(src.width * src.height);
    fresh.fill(255);
    alphaMaskRef.current = fresh;
    setBgRemoved(false);
    setBrushMode("none");
    setSegEngineNote(null);
    setHistoryCounts({ undo: maskUndoRef.current.length, redo: maskRedoRef.current.length });
    setMaskVersion((v) => v + 1);
  };

  const handleCustomBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
      bgImageObjRef.current = img;
      setBgImageUrl(url);
      setMaskVersion((v) => v + 1);
    };
    img.src = url;
    e.target.value = "";
  };

  // Exports
  const handleDownloadTransparentPng = async () => {
    if (!activeImage || !transparentPreviewCanvasRef.current) return;
    renderFinalPhoto(transparentPreviewCanvasRef.current, false);
    const blob = await canvasToBlob(transparentPreviewCanvasRef.current, "image/png", 1);
    downloadBlob(blob, `${getFileBaseName(activeImage.name)}-transparent.png`);
    trackEvent("download", { tool: "passport-photo-maker", format: "png" });
  };

  const handleDownloadSingle = async () => {
    if (!activeImage || !singleCanvasRef.current) return;
    renderFinalPhoto(singleCanvasRef.current, true);
    const blob = await canvasToBlob(singleCanvasRef.current, downloadFormat, 0.96);
    const ext = downloadFormat === "image/png" ? "png" : "jpg";
    downloadBlob(blob, `${getFileBaseName(activeImage.name)}-passport-${countryId}-${dpi}dpi.${ext}`);
    trackEvent("download", { tool: "passport-photo-maker", format: ext });
  };

  const handleDownloadSheetImage = async (kind: "4x6" | "a4") => {
    if (!activeImage || !singleCanvasRef.current) return;
    renderFinalPhoto(singleCanvasRef.current, true);
    const off = document.createElement("canvas");
    const wMm = kind === "4x6" ? SHEET_4X6_W_MM : A4_WIDTH_MM;
    const hMm = kind === "4x6" ? SHEET_4X6_H_MM : A4_HEIGHT_MM;
    renderPrintSheet(off, singleCanvasRef.current, wMm, hMm);
    const blob = await canvasToBlob(off, downloadFormat, 0.96);
    const ext = downloadFormat === "image/png" ? "png" : "jpg";
    downloadBlob(blob, `${getFileBaseName(activeImage.name)}-${kind}-sheet-${dpi}dpi.${ext}`);
    trackEvent("download", { tool: "passport-photo-maker", format: `${kind}-${ext}` });
  };

  const handleDownloadA4Pdf = async () => {
    if (!activeImage || !singleCanvasRef.current) return;
    renderFinalPhoto(singleCanvasRef.current, true);
    const photoDataUrl = singleCanvasRef.current.toDataURL("image/jpeg", 0.96);
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    pdf.setDrawColor(200, 205, 213);
    pdf.setLineWidth(0.2);

    let placed = 0;
    for (let r = 0; r < gridA4.rows; r++) {
      for (let c = 0; c < gridA4.cols; c++) {
        if (placed >= gridA4.actualCopies) break;
        const xMm = sheetMarginMm + c * (physicalMm.w + sheetGapMm);
        const yMm = sheetMarginMm + r * (physicalMm.h + sheetGapMm);
        pdf.addImage(photoDataUrl, "JPEG", xMm, yMm, physicalMm.w, physicalMm.h);
        pdf.rect(xMm, yMm, physicalMm.w, physicalMm.h);
        placed++;
      }
    }
    pdf.save(`${getFileBaseName(activeImage.name)}-a4-passport-sheet.pdf`);
    trackEvent("download", { tool: "passport-photo-maker", format: "pdf" });
  };

  const nudgeStepPx = Math.max(4, Math.round(outputPx.w * 0.02));

  return (
    <div className="space-y-6">
      {/* Guided 7-Step Progress Header */}
      <nav
        aria-label="Passport photo studio steps"
        className="rounded-2xl sorts-card p-3 flex flex-wrap gap-1.5"
      >
        {STEPS.map((s) => {
          const active = step === s.id;
          const disabled = !activeImage && s.id > 1;
          return (
            <button
              key={s.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                setStep(s.id);
                if (s.id === 6) setPreviewTab("before-after");
                if (s.id !== 2) setBrushMode("none");
              }}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                active
                  ? "sorts-gradient text-white shadow-xs"
                  : "text-slate-600 dark:text-[#AAB4D0] hover:bg-slate-100 dark:hover:bg-[#080B22]"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </nav>

      {errorMsg && (
        <ErrorBanner messages={[errorMsg]} onDismiss={() => setErrorMsg(null)} variant="error" />
      )}

      {/* STEP 1: Upload Photo */}
      {!activeImage ? (
        <Dropzone
          onFilesSelected={(files) => {
            addFiles([files[0]]);
          }}
          multiple={false}
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          title="STEP 1: Upload your portrait photograph"
          subtitle="Drag and drop a front-facing portrait photo or click Choose Photo. Everything stays private on your device."
          buttonLabel="Choose Photo"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Studio Controls (Steps 1-7) */}
          <div className="lg:col-span-5 rounded-2xl sorts-card p-5 space-y-5">
            {/* Step 1 Quick Change */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Step 1: Photo Uploaded
                </h2>
                <p className="text-xs text-slate-600 dark:text-[#AAB4D0]">
                  Your photo <strong>{activeImage.name}</strong> is ready. Continue to Step 2 to
                  remove the background, or choose a different photo.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearImages();
                      setStep(1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl sorts-btn-secondary px-4 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Change Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl sorts-btn-primary px-4 py-2.5 text-xs cursor-pointer"
                  >
                    Next: Remove Background
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Remove Background */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    Step 2: Remove Background
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#AAB4D0]">
                    Automatically detect the person and remove the background while keeping hair,
                    ears, shoulders, and clothing natural.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={segmenting}
                  onClick={handleAutoRemoveBg}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl sorts-btn-primary px-4 py-3 text-sm disabled:opacity-50 cursor-pointer"
                >
                  {segmenting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {segProgress?.stage ?? "Removing background..."}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Auto Remove Background
                    </>
                  )}
                </button>

                {segmenting && segProgress && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#080B22]">
                    <div
                      className="h-full sorts-gradient transition-all"
                      style={{ width: `${segProgress.percent}%` }}
                    />
                  </div>
                )}

                {segEngineNote && (
                  <p className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-700 dark:text-[#12D9F5]">
                    {segEngineNote}
                  </p>
                )}

                {/* Manual Erase & Restore Brushes */}
                <div className="pt-3 border-t border-[var(--border)] space-y-3">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#AAB4D0]">
                    Manual Touch-Up Brushes
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setBrushMode("none")}
                      className={`rounded-xl py-2 text-xs font-semibold border cursor-pointer ${
                        brushMode === "none"
                          ? "border-[#7828F5] bg-[#7828F5]/15 text-[#7828F5] dark:text-[#12D9F5]"
                          : "border-[var(--border)]"
                      }`}
                    >
                      Move Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setBrushMode("erase")}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold border cursor-pointer ${
                        brushMode === "erase"
                          ? "border-[#E52BEA] bg-[#E52BEA]/15 text-[#E52BEA]"
                          : "border-[var(--border)]"
                      }`}
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      Erase
                    </button>
                    <button
                      type="button"
                      onClick={() => setBrushMode("restore")}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold border cursor-pointer ${
                        brushMode === "restore"
                          ? "border-[#12D9F5] bg-[#12D9F5]/15 text-[#12D9F5]"
                          : "border-[var(--border)]"
                      }`}
                    >
                      <Brush className="h-3.5 w-3.5" />
                      Restore
                    </button>
                  </div>

                  {brushMode !== "none" && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Brush Size</span>
                        <span className="font-bold text-[#12D9F5]">{brushSize}px</span>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={80}
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-full accent-[#7828F5] cursor-pointer"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={historyCounts.undo === 0}
                      onClick={handleUndoMask}
                      className="inline-flex items-center gap-1 rounded-lg sorts-btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40 cursor-pointer"
                    >
                      <Undo2 className="h-3.5 w-3.5" /> Undo
                    </button>
                    <button
                      type="button"
                      disabled={historyCounts.redo === 0}
                      onClick={handleRedoMask}
                      className="inline-flex items-center gap-1 rounded-lg sorts-btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40 cursor-pointer"
                    >
                      <Redo2 className="h-3.5 w-3.5" /> Redo
                    </button>
                    <button
                      type="button"
                      onClick={handleResetToOriginalBg}
                      className="inline-flex items-center gap-1 rounded-lg sorts-btn-secondary px-2.5 py-1.5 text-xs cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reset Original
                    </button>
                    {bgRemoved && (
                      <button
                        type="button"
                        onClick={handleDownloadTransparentPng}
                        className="inline-flex items-center gap-1 rounded-lg sorts-btn-secondary px-2.5 py-1.5 text-xs text-[#12D9F5] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" /> Transparent PNG
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Select Background Colour */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    Step 3: Select Background Colour
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#AAB4D0]">
                    Pick a standard passport background colour or upload a custom backdrop.
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  {BACKGROUND_COLOUR_PRESETS.map((preset) => {
                    const active = !bgImageUrl && bgColor.toUpperCase() === preset.hex;
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => {
                          bgImageObjRef.current = null;
                          if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
                          setBgImageUrl(null);
                          setBgColor(preset.hex);
                        }}
                        className={`rounded-xl border p-2 text-center transition-all cursor-pointer ${
                          active
                            ? "border-[#12D9F5] ring-2 ring-[#7828F5]/40"
                            : "border-[var(--border)]"
                        }`}
                      >
                        <span
                          className="block h-7 w-full rounded-lg border border-slate-300/60"
                          style={{ backgroundColor: preset.hex }}
                        />
                        <span className="mt-1 block truncate text-[10px] font-medium">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}

                  <label className="rounded-xl border border-[var(--border)] p-2 text-center cursor-pointer hover:border-[#7828F5]">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => {
                        bgImageObjRef.current = null;
                        setBgImageUrl(null);
                        setBgColor(e.target.value);
                      }}
                      className="h-7 w-full cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="mt-1 block text-[10px] font-medium">Custom</span>
                  </label>
                </div>

                <div>
                  <label className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs font-semibold cursor-pointer hover:border-[#7828F5]">
                    <ImagePlus className="h-4 w-4 text-[#12D9F5]" />
                    {bgImageUrl ? "Change Custom Background Image" : "Upload Custom Background Image"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCustomBgImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Expandable Advanced Background Adjustments */}
                <div className="pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedBg((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#AAB4D0] cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Advanced Settings
                    {showAdvancedBg ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {showAdvancedBg && (
                    <div className="mt-3 space-y-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 text-xs">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Background Brightness</span>
                          <span>{bgBrightness}%</span>
                        </div>
                        <input
                          type="range"
                          min={50}
                          max={150}
                          value={bgBrightness}
                          onChange={(e) => setBgBrightness(Number(e.target.value))}
                          className="w-full accent-[#7828F5]"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Background Saturation</span>
                          <span>{bgSaturation}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={200}
                          value={bgSaturation}
                          onChange={(e) => setBgSaturation(Number(e.target.value))}
                          className="w-full accent-[#7828F5]"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Colour Intensity</span>
                          <span>{bgIntensity}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={bgIntensity}
                          onChange={(e) => setBgIntensity(Number(e.target.value))}
                          className="w-full accent-[#7828F5]"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Edge Blending</span>
                          <span>{edgeBlend}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          value={edgeBlend}
                          onChange={(e) => setEdgeBlend(Number(e.target.value))}
                          className="w-full accent-[#12D9F5]"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Shadow Correction</span>
                          <span>{shadowLift}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={shadowLift}
                          onChange={(e) => setShadowLift(Number(e.target.value))}
                          className="w-full accent-[#12D9F5]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Adjust Face & Crop */}
            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    Step 4: Adjust Face &amp; Crop
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#AAB4D0]">
                    Drag your photo on the right or use these controls to align your face inside the
                    guide.
                  </p>
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                    aria-label="Zoom out"
                    className="rounded-lg sorts-btn-secondary p-2 cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <input
                    type="range"
                    min={0.5}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="flex-1 accent-[#7828F5] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                    aria-label="Zoom in"
                    className="rounded-lg sorts-btn-secondary p-2 cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <span className="text-xs font-mono w-10 text-right">{Math.round(zoom * 100)}%</span>
                </div>

                {/* Move Up/Down/Left/Right */}
                <div className="flex items-center justify-between gap-4">
                  <div className="grid grid-cols-3 gap-1.5 w-32">
                    <div />
                    <button
                      type="button"
                      onClick={() => setOffsetY((y) => y - nudgeStepPx)}
                      aria-label="Move up"
                      className="rounded-lg sorts-btn-secondary p-2 flex justify-center cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <div />
                    <button
                      type="button"
                      onClick={() => setOffsetX((x) => x - nudgeStepPx)}
                      aria-label="Move left"
                      className="rounded-lg sorts-btn-secondary p-2 flex justify-center cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOffsetX(0);
                        setOffsetY(0);
                      }}
                      aria-label="Center face"
                      title="Center Face"
                      className="rounded-lg sorts-btn-secondary p-2 flex justify-center text-[#12D9F5] cursor-pointer"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOffsetX((x) => x + nudgeStepPx)}
                      aria-label="Move right"
                      className="rounded-lg sorts-btn-secondary p-2 flex justify-center cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <div />
                    <button
                      type="button"
                      onClick={() => setOffsetY((y) => y + nudgeStepPx)}
                      aria-label="Move down"
                      className="rounded-lg sorts-btn-secondary p-2 flex justify-center cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <div />
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span>Rotate ({rotation}°)</span>
                      <button
                        type="button"
                        onClick={() => setRotation((r) => ((r + 90 + 180) % 360) - 180)}
                        className="inline-flex items-center gap-1 rounded px-2 py-0.5 sorts-btn-secondary text-[11px] cursor-pointer"
                      >
                        <RotateCw className="h-3 w-3" /> +90°
                      </button>
                    </div>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      value={rotation}
                      onChange={(e) => setRotation(Number(e.target.value))}
                      className="w-full accent-[#7828F5] cursor-pointer"
                    />
                    <div className="flex justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setZoom(1);
                          setRotation(0);
                          setOffsetX(0);
                          setOffsetY(0);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[#AAB4D0] hover:text-[#12D9F5] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Reset Position
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Country & Photo Size */}
            {step === 5 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    Step 5: Country &amp; Photo Size
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#AAB4D0]">
                    General country dimensions. Official requirements can vary by issuing authority.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {PASSPORT_COUNTRY_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setCountryId(p.id)}
                      className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                        countryId === p.id
                          ? "border-[#7828F5] bg-[#7828F5]/15"
                          : "border-[var(--border)] hover:border-[#7828F5]/60"
                      }`}
                    >
                      <div className="text-xs font-bold">{p.country}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#AAB4D0]">
                        {p.displaySize}
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCountryId("custom")}
                    className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                      countryId === "custom"
                        ? "border-[#7828F5] bg-[#7828F5]/15"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <div className="text-xs font-bold">Custom Size</div>
                    <div className="text-[11px] text-slate-500 dark:text-[#AAB4D0]">mm or in</div>
                  </button>
                </div>

                {countryId === "custom" && (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      min={5}
                      max={200}
                      value={customW}
                      onChange={(e) => setCustomW(Number(e.target.value))}
                      className="rounded-lg sorts-input px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={5}
                      max={250}
                      value={customH}
                      onChange={(e) => setCustomH(Number(e.target.value))}
                      className="rounded-lg sorts-input px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value as Unit)}
                      className="rounded-lg sorts-input px-2 py-1.5 text-xs"
                    >
                      <option value="mm">mm</option>
                      <option value="in">inches</option>
                    </select>
                  </div>
                )}

                {activePreset && (
                  <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3 text-xs space-y-1">
                    <p>
                      <strong>Head Guide:</strong> {activePreset.headHeightGuide}
                    </p>
                    <p>
                      <strong>Background:</strong> {activePreset.recommendedBgLabel}
                    </p>
                    <p className="text-slate-500 dark:text-[#AAB4D0]">{activePreset.faceGuideline}</p>
                    <button
                      type="button"
                      onClick={() => {
                        bgImageObjRef.current = null;
                        setBgImageUrl(null);
                        setBgColor(activePreset.recommendedBgHex);
                      }}
                      className="mt-1 inline-block font-semibold text-[#12D9F5] hover:underline cursor-pointer"
                    >
                      Apply Recommended Background ({activePreset.recommendedBgHex})
                    </button>
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold">Print Resolution (DPI)</span>
                    <span className="font-mono text-[#12D9F5]">
                      {outputPx.w} × {outputPx.h} px
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([150, 300, 600] as DpiOption[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDpi(d)}
                        className={`rounded-xl py-2 text-xs font-bold border cursor-pointer ${
                          dpi === d
                            ? "sorts-gradient text-white border-transparent"
                            : "border-[var(--border)]"
                        }`}
                      >
                        {d} DPI
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Preview */}
            {step === 6 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Step 6: Before &amp; After Preview
                </h2>
                <p className="text-xs text-slate-600 dark:text-[#AAB4D0]">
                  Compare your original photo, background-removed cutout, and final passport photo,
                  or inspect the 4×6 and A4 print sheets on the right.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewTab("before-after");
                      setCompareMode("orig-vs-final");
                    }}
                    className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                      previewTab === "before-after" && compareMode === "orig-vs-final"
                        ? "border-[#12D9F5] bg-[#12D9F5]/15 text-[#12D9F5]"
                        : "border-[var(--border)]"
                    }`}
                  >
                    Original vs Final
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewTab("before-after");
                      setCompareMode("orig-vs-nobg");
                    }}
                    className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                      previewTab === "before-after" && compareMode === "orig-vs-nobg"
                        ? "border-[#12D9F5] bg-[#12D9F5]/15 text-[#12D9F5]"
                        : "border-[var(--border)]"
                    }`}
                  >
                    Original vs Cutout
                  </button>
                </div>
              </div>
            )}

            {/* Step 7: Download */}
            {step === 7 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    Step 7: Download &amp; Print Layout
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#AAB4D0]">
                    Output: {physicalMm.label} • {outputPx.w} × {outputPx.h} px ({dpi} DPI)
                  </p>
                </div>

                {/* Sheet Layout Controls */}
                <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] mb-1">Copies</label>
                      <select
                        value={String(copyCount)}
                        onChange={(e) =>
                          setCopyCount(e.target.value === "max" ? "max" : Number(e.target.value))
                        }
                        className="w-full rounded-lg sorts-input px-2 py-1.5 text-xs"
                      >
                        <option value="max">Auto-Fill</option>
                        {[2, 4, 6, 8, 12].map((n) => (
                          <option key={n} value={n}>
                            {n} copies
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] mb-1">Spacing (mm)</label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={sheetGapMm}
                        onChange={(e) => setSheetGapMm(Math.max(0, Number(e.target.value)))}
                        className="w-full rounded-lg sorts-input px-2 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] mb-1">Margin (mm)</label>
                      <input
                        type="number"
                        min={0}
                        max={25}
                        value={sheetMarginMm}
                        onChange={(e) => setSheetMarginMm(Math.max(0, Number(e.target.value)))}
                        className="w-full rounded-lg sorts-input px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Format + Download Buttons */}
                <div className="flex items-center gap-2">
                  <select
                    value={downloadFormat}
                    onChange={(e) =>
                      setDownloadFormat(e.target.value as "image/jpeg" | "image/png")
                    }
                    aria-label="Download format"
                    className="rounded-xl sorts-input px-3 py-2.5 text-xs font-semibold"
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
                    Single Passport Photo
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadSheetImage("4x6")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl sorts-btn-secondary px-3 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Grid className="h-3.5 w-3.5 text-[#12D9F5]" />
                    4×6 Sheet ({grid4x6.actualCopies}×)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSheetImage("a4")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl sorts-btn-secondary px-3 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Grid className="h-3.5 w-3.5 text-[#7828F5]" />
                    A4 Image ({gridA4.actualCopies}×)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadA4Pdf}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl sorts-btn-primary px-4 py-2.5 text-xs cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  Download A4 Print Sheet (PDF • {gridA4.actualCopies} copies)
                </button>
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1) as StudioStep)}
                className="inline-flex items-center gap-1 rounded-xl sorts-btn-secondary px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              {step < 7 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(7, step + 1) as StudioStep;
                    setStep(next);
                    if (next !== 2) setBrushMode("none");
                    if (next === 6) setPreviewTab("before-after");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl sorts-btn-primary px-4 py-2 text-xs cursor-pointer"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Live Studio Preview */}
          <div className="lg:col-span-7 rounded-2xl sorts-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "single", label: "Single Photo", icon: Eye },
                    { id: "sheet-4x6", label: `4×6 Sheet (${grid4x6.actualCopies}×)`, icon: Grid },
                    { id: "sheet-a4", label: `A4 Sheet (${gridA4.actualCopies}×)`, icon: Grid },
                    { id: "before-after", label: "Before / After", icon: Columns2 },
                  ] as { id: PreviewTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setPreviewTab(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        previewTab === t.id
                          ? "sorts-gradient text-white"
                          : "bg-slate-100 dark:bg-[#080B22] text-slate-600 dark:text-[#AAB4D0]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {previewTab === "single" && (
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showGuide}
                    onChange={(e) => setShowGuide(e.target.checked)}
                    className="rounded accent-[#7828F5]"
                  />
                  Face Guide
                </label>
              )}
            </div>

            {/* Canvas Viewport */}
            <div className="rounded-xl bg-slate-100 dark:bg-[#03051C] border border-[var(--border)] p-4 flex flex-col items-center justify-center min-h-[420px]">
              {/* Always keep singleCanvasRef & transparentPreviewCanvasRef mounted */}
              <div
                className={`relative inline-block shadow-md rounded-lg overflow-hidden border border-[var(--border)] ${
                  previewTab === "single" ? "" : "hidden"
                }`}
              >
                <canvas
                  ref={singleCanvasRef}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  className={`max-h-[460px] w-auto max-w-full block touch-none ${
                    brushMode !== "none"
                      ? "cursor-crosshair"
                      : "cursor-grab active:cursor-grabbing"
                  }`}
                />
                {showGuide && (
                  <div className="pointer-events-none absolute inset-0">
                    <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-[#12D9F5]/70" />
                    <div className="absolute inset-x-0 top-[42%] h-px border-t border-dashed border-emerald-400/80" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-[62%] w-[52%] -translate-y-[4%] rounded-full border-2 border-dashed border-[#7828F5]/80" />
                    </div>
                  </div>
                )}
              </div>

              <canvas ref={transparentPreviewCanvasRef} className="hidden" />

              {(previewTab === "sheet-4x6" || previewTab === "sheet-a4") && (
                <canvas
                  ref={sheetCanvasRef}
                  className="max-h-[480px] w-auto max-w-full rounded-lg shadow-md border border-[var(--border)]"
                />
              )}

              {previewTab === "before-after" && (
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
                  className="relative aspect-[35/45] max-h-[460px] w-full max-w-sm overflow-hidden rounded-xl checkerboard-bg border border-[var(--border)] select-none touch-none cursor-ew-resize"
                >
                  {/* After (Final or Cutout) */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      compareMode === "orig-vs-nobg"
                        ? compareUrls.nobgUrl ?? activeImage.previewUrl
                        : compareUrls.finalUrl ?? activeImage.previewUrl
                    }
                    alt="After"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  {/* Before (Original) */}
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
                  <span className="pointer-events-none absolute top-2 left-2 rounded bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Original
                  </span>
                  <span className="pointer-events-none absolute top-2 right-2 rounded bg-[#7828F5]/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {compareMode === "orig-vs-nobg" ? "BG Removed" : "Final"}
                  </span>
                  <div
                    style={{ left: `${splitPos}%` }}
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full sorts-gradient text-white border-2 border-white shadow">
                      <Columns2 className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              )}

              <p className="mt-3 text-xs text-slate-500 dark:text-[#AAB4D0] text-center flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-[#12D9F5] shrink-0" />
                <span>
                  {physicalMm.label} • {outputPx.w}×{outputPx.h} px ({dpi} DPI). Presets are general
                  dimensions; verify official authority rules.
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
