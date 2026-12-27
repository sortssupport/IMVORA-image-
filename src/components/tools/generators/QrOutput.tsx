"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, Loader2, QrCode, RotateCcw, X } from "lucide-react";
import { downloadBlob } from "@/lib/image-processing";
import { qrColorWarning, type ValidationResult } from "@/lib/generators/qr-payloads";
import {
  DEFAULT_QR_STYLE,
  EC_LEVELS,
  LOGO_SCALE,
  prepareLogo,
  qrErrorMessage,
  renderQrPng,
  renderQrSvg,
  type EcLevel,
  type QrLogo,
  type QrStyle,
} from "@/lib/generators/qr-render";
import { ColorField, CopyButton, Field, InlineError, InlineNote, Panel, SecondaryButton, Toggle, inputClass } from "./ui";

const PNG_SIZES = [256, 512, 1024, 2048];
const LOGO_TYPES = "image/png,image/jpeg,image/webp,image/svg+xml,image/gif";
const LOGO_MAX_BYTES = 5 * 1024 * 1024;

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
  const [logo, setLogo] = useState<QrLogo | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoNote, setLogoNote] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [trimLogo, setTrimLogo] = useState(true);
  const [logoTrimmed, setLogoTrimmed] = useState(false);

  const payload = result?.ok ? result.payload : null;

  useEffect(() => {
    if (!payload) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const out = await renderQrSvg(payload, style, logo);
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
  }, [payload, style, logo]);

  const update = (patch: Partial<QrStyle>) => setStyle((s) => ({ ...s, ...patch }));

  const loadLogo = async (file: File, trim: boolean) => {
    const prepared = await prepareLogo(file, trim);
    setLogoTrimmed(prepared.trimmed);
    setLogo((prev) => ({
      src: prepared.src,
      width: prepared.width,
      height: prepared.height,
      scale: prev?.scale ?? LOGO_SCALE.default,
      backing: prev?.backing ?? true,
    }));
  };

  const onTrimChange = async (v: boolean) => {
    setTrimLogo(v);
    if (logoFile) {
      try {
        await loadLogo(logoFile, v);
      } catch {
        setLogoError("Could not read that image. Try another file.");
      }
    }
  };

  const onLogoFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    setLogoError(null);
    if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)) {
      setLogoError("Use a PNG, JPG, WebP, SVG or GIF image for the logo.");
      return;
    }
    if (file.size > LOGO_MAX_BYTES) {
      setLogoError("That image is over 5 MB. Use a smaller logo file.");
      return;
    }
    try {
      await loadLogo(file, trimLogo);
      setLogoFile(file);
      // A logo hides part of the code, so give it the most error correction.
      if (style.ecLevel !== "H") {
        update({ ecLevel: "H" });
        setLogoNote("Error correction was set to High (30%) so the code still scans with a logo in the middle.");
      } else {
        setLogoNote(null);
      }
    } catch {
      setLogoError("Could not read that image. Try another file.");
    }
  };

  const removeLogo = () => {
    setLogo(null);
    setLogoFile(null);
    setLogoNote(null);
    setLogoError(null);
  };

  const logoRisk =
    logo && style.ecLevel !== "H"
      ? "With a logo, keep error correction on High (30%). Lower levels may not scan."
      : logo && logo.scale > 0.28
        ? "A large logo hides more of the code. Test-scan it before printing."
        : null;
  const colorWarning = qrColorWarning(style.foreground, style.background);
  const ready = Boolean(payload && svg && !renderError);

  const downloadPng = async () => {
    if (!payload) return;
    setBusy(true);
    try {
      downloadBlob(await renderQrPng(payload, style, pngSize, logo), `${fileBase}-${pngSize}px.png`);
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
            <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-500">
              <QrCode className="h-12 w-12" aria-hidden="true" />
              <p className="text-xs">
                {result && !result.ok ? "Fix the highlighted issue to see your QR code." : "Your QR code will appear here."}
              </p>
            </div>
          )}
        </div>
      </div>

      <InlineError message={result && !result.ok ? result.error : payload ? renderError : null} />
      {ready && <InlineNote message={colorWarning} />}

      <div className="space-y-3 rounded-xl border border-[var(--border)] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-white">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo.src} alt="Uploaded logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <ImagePlus className="h-5 w-5 text-slate-400" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-white">Logo in the centre</p>
              <p className="text-xs text-slate-500 dark:text-[#AAB4D0]">{logo ? "Shown in the preview and both downloads." : "Optional. PNG, JPG, WebP, SVG or GIF, up to 5 MB."}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <input
              ref={fileRef}
              id={`${fileBase}-logo`}
              type="file"
              aria-label="Logo image for the centre of the QR code"
              tabIndex={-1}
              accept={LOGO_TYPES}
              className="sr-only"
              onChange={(e) => onLogoFile(e.target.files?.[0])}
            />
            <SecondaryButton onClick={() => fileRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" />
              {logo ? "Change" : "Add logo"}
            </SecondaryButton>
            {logo && (
              <SecondaryButton onClick={removeLogo}>
                <X className="h-3.5 w-3.5" />
                Remove
              </SecondaryButton>
            )}
          </div>
        </div>
        {logo && (
          <div className="grid grid-cols-1 gap-3">
            <Field label={`Logo size: ${Math.round(logo.scale * 100)}%`} htmlFor={`${fileBase}-logo-size`}>
              <input
                id={`${fileBase}-logo-size`}
                type="range"
                min={LOGO_SCALE.min}
                max={LOGO_SCALE.max}
                step={LOGO_SCALE.step}
                value={logo.scale}
                onChange={(e) => setLogo({ ...logo, scale: Number(e.target.value) })}
                className="w-full accent-[#7828F5]"
              />
            </Field>
            <Toggle
              id={`${fileBase}-logo-backing`}
              label="Background behind logo"
              checked={logo.backing}
              onChange={(v) => setLogo({ ...logo, backing: v })}
            />
            <Toggle
              id={`${fileBase}-logo-trim`}
              label={`Trim empty border${trimLogo && logoTrimmed ? " (trimmed)" : ""}`}
              checked={trimLogo}
              onChange={onTrimChange}
            />
            <p className="text-[11px] text-slate-500 dark:text-[#AAB4D0]/80">
              For the biggest logo, use a square image with little empty space around it. Turning off the background lets the logo cover more of the code.
            </p>
          </div>
        )}
        <InlineError message={logoError} />
        <InlineNote message={logoRisk ?? logoNote} />
      </div>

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
        <SecondaryButton
          onClick={() => {
            setStyle({ ...DEFAULT_QR_STYLE, ecLevel: logo ? "H" : defaultEcLevel });
            if (logo) setLogo({ ...logo, scale: LOGO_SCALE.default, backing: true });
          }}
        >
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
