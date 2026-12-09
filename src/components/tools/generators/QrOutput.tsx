"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, QrCode, RotateCcw } from "lucide-react";
import { downloadBlob } from "@/lib/image-processing";
import { qrColorWarning, type ValidationResult } from "@/lib/generators/qr-payloads";
import {
  DEFAULT_QR_STYLE,
  EC_LEVELS,
  qrErrorMessage,
  renderQrPng,
  renderQrSvg,
  type EcLevel,
  type QrStyle,
} from "@/lib/generators/qr-render";
import { ColorField, CopyButton, Field, InlineError, InlineNote, Panel, SecondaryButton, inputClass } from "./ui";

const PNG_SIZES = [256, 512, 1024, 2048];

interface QrOutputProps {
  /** null means the form is still empty: show a placeholder, not an error. */
  result: ValidationResult | null;
  /** Base file name for downloads, without extension. */
  fileBase: string;
  defaultEcLevel?: EcLevel;
}

export function QrOutput({ result, fileBase, defaultEcLevel = "M" }: QrOutputProps) {
  const [style, setStyle] = useState<QrStyle>({ ...DEFAULT_QR_STYLE, ecLevel: defaultEcLevel });
  const [pngSize, setPngSize] = useState(1024);
  const [svg, setSvg] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const payload = result?.ok ? result.payload : null;

  useEffect(() => {
    if (!payload) {
      setSvg(null);
      setRenderError(null);
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const out = await renderQrSvg(payload, style);
        if (!cancelled) {
          setSvg(out);
          setRenderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg(null);
          setRenderError(qrErrorMessage(err));
        }
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [payload, style]);

  const update = (patch: Partial<QrStyle>) => setStyle((s) => ({ ...s, ...patch }));
  const colorWarning = qrColorWarning(style.foreground, style.background);
  const ready = Boolean(payload && svg && !renderError);

  const downloadPng = async () => {
    if (!payload) return;
    setBusy(true);
    try {
      downloadBlob(await renderQrPng(payload, style, pngSize), `${fileBase}-${pngSize}px.png`);
    } catch (err) {
      setRenderError(qrErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const downloadSvg = () => {
    if (!svg) return;
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${fileBase}.svg`);
  };

  return (
    <Panel title="QR Code Preview">
      <div className="flex justify-center">
        <div className="relative flex aspect-square w-full max-w-[280px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-white">
          {ready ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg!)}`}
              alt="Generated QR code preview"
              className="h-full w-full"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
              <QrCode className="h-12 w-12" aria-hidden="true" />
              <p className="text-xs">
                {result && !result.ok ? "Fix the highlighted issue to see your QR code." : "Your QR code will appear here."}
              </p>
            </div>
          )}
        </div>
      </div>

      <InlineError message={result && !result.ok ? result.error : renderError} />
      {ready && <InlineNote message={colorWarning} />}

      <div className="grid grid-cols-2 gap-3">
        <ColorField id={`${fileBase}-fg`} label="QR colour" value={style.foreground} onChange={(v) => update({ foreground: v })} />
        <ColorField id={`${fileBase}-bg`} label="Background" value={style.background} onChange={(v) => update({ background: v })} />
        <Field label="Error correction" htmlFor={`${fileBase}-ec`} hint={EC_LEVELS.find((l) => l.id === style.ecLevel)?.hint}>
          <select
            id={`${fileBase}-ec`}
            value={style.ecLevel}
            onChange={(e) => update({ ecLevel: e.target.value as EcLevel })}
            className={inputClass}
          >
            {EC_LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="PNG size" htmlFor={`${fileBase}-size`} hint="Use 1024px or more for print.">
          <select
            id={`${fileBase}-size`}
            value={pngSize}
            onChange={(e) => setPngSize(Number(e.target.value))}
            className={inputClass}
          >
            {PNG_SIZES.map((s) => (
              <option key={s} value={s}>
                {s} × {s} px
              </option>
            ))}
          </select>
        </Field>
        <Field label={`Quiet zone (margin): ${style.margin}`} htmlFor={`${fileBase}-margin`}>
          <input
            id={`${fileBase}-margin`}
            type="range"
            min={0}
            max={10}
            value={style.margin}
            onChange={(e) => update({ margin: Number(e.target.value) })}
            className="w-full accent-[#7828F5]"
          />
        </Field>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={downloadPng}
          disabled={!ready || busy}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl sorts-btn-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Download PNG
        </button>
        <button
          type="button"
          onClick={downloadSvg}
          disabled={!ready}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl sorts-btn-secondary border px-4 py-2.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Download SVG
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={payload ?? ""} label="Copy encoded text" disabled={!payload} />
        <SecondaryButton onClick={() => setStyle({ ...DEFAULT_QR_STYLE, ecLevel: defaultEcLevel })}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset style
        </SecondaryButton>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-[#AAB4D0]/80">
        Generated in your browser. Nothing is uploaded or stored. Always test-scan a code before printing it.
      </p>
    </Panel>
  );
}
