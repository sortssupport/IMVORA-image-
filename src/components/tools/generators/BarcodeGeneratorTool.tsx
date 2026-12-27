"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { Barcode, Download, RotateCcw } from "lucide-react";
import { downloadBlob } from "@/lib/image-processing";
import { BARCODE_FORMATS, checkBarcode, type BarcodeFormat } from "@/lib/generators/barcode-rules";
import { ColorField, Field, InlineError, InlineNote, Panel, SecondaryButton, Toggle, inputClass } from "./ui";

const PNG_SCALES = [1, 2, 4];

interface BarcodeStyle {
  barWidth: number;
  height: number;
  showText: boolean;
  lineColor: string;
  background: string;
  margin: number;
}

const DEFAULT_STYLE: BarcodeStyle = {
  barWidth: 2,
  height: 100,
  showText: true,
  lineColor: "#000000",
  background: "#ffffff",
  margin: 10,
};

function jsOptions(format: BarcodeFormat, style: BarcodeStyle, scale = 1) {
  return {
    format,
    width: style.barWidth * scale,
    height: style.height * scale,
    displayValue: style.showText,
    fontSize: 18 * scale,
    textMargin: 2 * scale,
    margin: style.margin * scale,
    lineColor: style.lineColor,
    background: style.background,
  };
}

/** Encode into a plain object (no drawing) to find out whether JsBarcode accepts the value. */
function canEncode(value: string, format: BarcodeFormat): boolean {
  try {
    let valid = true;
    JsBarcode({}, value, { format, valid: (v: boolean) => { valid = v; } });
    return valid;
  } catch {
    return false;
  }
}

export function BarcodeGeneratorTool() {
  const [format, setFormat] = useState<BarcodeFormat>("CODE128");
  const [value, setValue] = useState(BARCODE_FORMATS[0].example);
  const [style, setStyle] = useState<BarcodeStyle>(DEFAULT_STYLE);
  const [scale, setScale] = useState(2);
  const svgRef = useRef<SVGSVGElement>(null);

  const info = BARCODE_FORMATS.find((f) => f.id === format)!;
  const check = value.trim() ? checkBarcode(format, value) : null;
  const encoded = check?.ok ? check.value : null;
  const renderError = useMemo(
    () => (encoded && !canEncode(encoded, format) ? "This value cannot be encoded in the selected format." : null),
    [encoded, format],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (!encoded || renderError) {
      svg.innerHTML = "";
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      return;
    }
    JsBarcode(svg, encoded, jsOptions(format, style));
  }, [encoded, renderError, format, style]);

  const ready = Boolean(encoded && !renderError);
  const update = (patch: Partial<BarcodeStyle>) => setStyle((s) => ({ ...s, ...patch }));
  const fileBase = `imvora-barcode-${format.toLowerCase()}-${(encoded ?? "").replace(/[^\w-]+/g, "_").slice(0, 40)}`;

  const downloadPng = () => {
    if (!encoded) return;
    const canvas = document.createElement("canvas");
    JsBarcode(canvas, encoded, jsOptions(format, style, scale));
    canvas.toBlob((b) => b && downloadBlob(b, `${fileBase}@${scale}x.png`), "image/png");
  };

  const downloadSvg = () => {
    const svg = svgRef.current;
    if (!svg || !encoded) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const xml = new XMLSerializer().serializeToString(clone);
    downloadBlob(new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${xml}`], { type: "image/svg+xml" }), `${fileBase}.svg`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <Panel
            title="1. Format and value"
            actions={
              <SecondaryButton onClick={() => { setValue(info.example); setStyle(DEFAULT_STYLE); }}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </SecondaryButton>
            }
          >
            <Field label="Barcode type" htmlFor="bc-format" hint={info.hint}>
              <select
                id="bc-format"
                value={format}
                onChange={(e) => {
                  const next = e.target.value as BarcodeFormat;
                  setFormat(next);
                  setValue(BARCODE_FORMATS.find((f) => f.id === next)!.example);
                }}
                className={inputClass}
              >
                {BARCODE_FORMATS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Value to encode" htmlFor="bc-value">
              <input
                id="bc-value"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={info.example}
                spellCheck={false}
                autoComplete="off"
                inputMode={format === "CODE128" || format === "CODE39" ? "text" : "numeric"}
                className={`${inputClass} font-mono`}
              />
            </Field>
            <InlineError message={check && !check.ok ? check.error : renderError} />
            {check?.ok && <InlineNote message={check.note ?? null} />}
          </Panel>

          <Panel title="2. Appearance">
            <div className="grid grid-cols-2 gap-3">
              <Field label={`Bar width: ${style.barWidth}`} htmlFor="bc-width">
                <input id="bc-width" type="range" min={1} max={4} value={style.barWidth} onChange={(e) => update({ barWidth: Number(e.target.value) })} className="w-full accent-[#7828F5]" />
              </Field>
              <Field label={`Height: ${style.height}px`} htmlFor="bc-height">
                <input id="bc-height" type="range" min={40} max={200} step={10} value={style.height} onChange={(e) => update({ height: Number(e.target.value) })} className="w-full accent-[#7828F5]" />
              </Field>
              <ColorField id="bc-fg" label="Bar colour" value={style.lineColor} onChange={(v) => update({ lineColor: v })} />
              <ColorField id="bc-bg" label="Background" value={style.background} onChange={(v) => update({ background: v })} />
              <Field label={`Quiet zone: ${style.margin}px`} htmlFor="bc-margin">
                <input id="bc-margin" type="range" min={0} max={40} value={style.margin} onChange={(e) => update({ margin: Number(e.target.value) })} className="w-full accent-[#7828F5]" />
              </Field>
              <div className="flex items-end pb-2">
                <Toggle id="bc-text" label="Show text below bars" checked={style.showText} onChange={(v) => update({ showText: v })} />
              </div>
            </div>
          </Panel>
        </div>

        <div className="lg:col-span-5">
          <Panel title="Barcode Preview">
            <div className="flex min-h-[180px] items-center justify-center overflow-x-auto rounded-2xl border border-[var(--border)] bg-white p-3">
              <svg ref={svgRef} role="img" aria-label={ready ? `${info.label} barcode for ${encoded}` : "Barcode preview"} className={ready ? "max-w-full h-auto" : "hidden"} />
              {!ready && (
                <div className="flex flex-col items-center gap-2 text-center text-slate-400">
                  <Barcode className="h-12 w-12" aria-hidden="true" />
                  <p className="text-xs">Enter a valid value to see your barcode.</p>
                </div>
              )}
            </div>
            <Field label="PNG resolution" htmlFor="bc-scale" hint="2× or 4× for printing on labels.">
              <select id="bc-scale" value={scale} onChange={(e) => setScale(Number(e.target.value))} className={inputClass}>
                {PNG_SCALES.map((s) => (
                  <option key={s} value={s}>
                    {s}× {s === 1 ? "(screen)" : s === 2 ? "(high)" : "(print)"}
                  </option>
                ))}
              </select>
            </Field>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={downloadPng} disabled={!ready} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl sorts-btn-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                <Download className="h-4 w-4" />
                Download PNG
              </button>
              <button type="button" onClick={downloadSvg} disabled={!ready} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl sorts-btn-secondary border px-4 py-2.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                <Download className="h-4 w-4" />
                Download SVG
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-[#AAB4D0]/80">
              Generated in your browser. For retail EAN/UPC codes, use numbers assigned to your company by GS1.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
