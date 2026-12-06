"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, Pipette } from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  canvasToBlob,
  downloadBlob,
  getFileBaseName,
  loadImageFromFile,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

export function BackgroundRemoverTool() {
  const { images, addFiles } = useUploadedImages();
  const activeImage = images[0];

  const [targetRgb, setTargetRgb] = useState<[number, number, number]>([255, 255, 255]);
  const [tolerance, setTolerance] = useState<number>(42);
  const [feather, setFeather] = useState<number>(14);
  const [bgReplace, setBgReplace] = useState<"transparent" | "white" | "custom">("transparent");
  const [customBg, setCustomBg] = useState<string>("#eef2ff");

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const sourceDataRef = useRef<{ data: Uint8ClampedArray; width: number; height: number } | null>(
    null
  );

  const renderProcessed = useCallback(() => {
    const src = sourceDataRef.current;
    const canvas = previewCanvasRef.current;
    if (!src || !canvas) return;

    canvas.width = src.width;
    canvas.height = src.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const out = new ImageData(new Uint8ClampedArray(src.data), src.width, src.height);
    const d = out.data;
    const [tr, tg, tb] = targetRgb;
    const tol = tolerance;
    const soft = Math.max(1, feather);

    for (let i = 0; i < d.length; i += 4) {
      const dr = d[i] - tr;
      const dg = d[i + 1] - tg;
      const db = d[i + 2] - tb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= tol) {
        d[i + 3] = 0;
      } else if (dist < tol + soft) {
        const factor = (dist - tol) / soft;
        d[i + 3] = Math.round(d[i + 3] * factor);
      }
    }

    if (bgReplace !== "transparent") {
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = src.width;
      tempCanvas.height = src.height;
      const tCtx = tempCanvas.getContext("2d");
      if (tCtx) {
        tCtx.putImageData(out, 0, 0);
        ctx.fillStyle = bgReplace === "white" ? "#ffffff" : customBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(tempCanvas, 0, 0);
      }
    } else {
      ctx.putImageData(out, 0, 0);
    }
  }, [targetRgb, tolerance, feather, bgReplace, customBg]);

  useEffect(() => {
    if (!activeImage) return;
    let cancelled = false;

    loadImageFromFile(activeImage.file)
      .then((loaded) => {
        if (cancelled) {
          URL.revokeObjectURL(loaded.objectUrl);
          return;
        }
        const off = document.createElement("canvas");
        off.width = loaded.width;
        off.height = loaded.height;
        const ctx = off.getContext("2d");
        if (ctx) {
          ctx.drawImage(loaded.img, 0, 0);
          const imgData = ctx.getImageData(0, 0, loaded.width, loaded.height);
          sourceDataRef.current = {
            data: imgData.data,
            width: loaded.width,
            height: loaded.height,
          };
          // Auto-sample top-left corner pixel as initial background color
          setTargetRgb([imgData.data[0], imgData.data[1], imgData.data[2]]);
        }
        URL.revokeObjectURL(loaded.objectUrl);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeImage]);

  useEffect(() => {
    renderProcessed();
  }, [renderProcessed]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = previewCanvasRef.current;
    const src = sourceDataRef.current;
    if (!canvas || !src) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(src.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * src.width)));
    const y = Math.min(src.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * src.height)));
    const idx = (y * src.width + x) * 4;
    setTargetRgb([src.data[idx], src.data[idx + 1], src.data[idx + 2]]);
  };

  const handleDownload = async () => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !activeImage) return;
    const blob = await canvasToBlob(canvas, "image/png", 1);
    downloadBlob(blob, `${getFileBaseName(activeImage.name)}-no-bg.png`);
  };

  if (!activeImage) {
    return (
      <Dropzone
        onFilesSelected={addFiles}
        multiple={false}
        title="Drop an image to remove background"
        subtitle="Click anywhere on the image to pick the background color, then fine-tune tolerance."
      />
    );
  }

  const sampledHex = `#${targetRgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-end">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
            Sampled Background
          </span>
          <div className="flex items-center gap-2.5">
            <span
              className="h-8 w-8 rounded-lg border border-slate-300 dark:border-zinc-700 shadow-xs"
              style={{ backgroundColor: sampledHex }}
            />
            <span className="text-xs font-mono text-slate-600 dark:text-zinc-300">
              {sampledHex.toUpperCase()}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400">
              <Pipette className="h-3.5 w-3.5" /> Click image to pick
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Tolerance
            </label>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {tolerance}
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={150}
            value={tolerance}
            onChange={(e) => setTolerance(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Edge Feathering
            </label>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {feather}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            value={feather}
            onChange={(e) => setFeather(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={bgReplace}
            onChange={(e) =>
              setBgReplace(e.target.value as "transparent" | "white" | "custom")
            }
            className="flex-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs font-semibold"
          >
            <option value="transparent">Transparent (PNG)</option>
            <option value="white">White Fill</option>
            <option value="custom">Custom Color</option>
          </select>
          {bgReplace === "custom" && (
            <input
              type="color"
              value={customBg}
              onChange={(e) => setCustomBg(e.target.value)}
              className="h-9 w-10 rounded-lg border border-slate-200 dark:border-zinc-700 cursor-pointer"
            />
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl sorts-btn-primary px-4 py-2 text-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-4 checkerboard-bg flex justify-center overflow-hidden">
        <canvas
          ref={previewCanvasRef}
          onClick={handleCanvasClick}
          title="Click anywhere to sample background color"
          className="max-h-[520px] w-auto max-w-full rounded-lg cursor-crosshair shadow-sm"
        />
      </div>
    </div>
  );
}

