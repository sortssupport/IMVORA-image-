import QRCode, { type QRCodeSegment } from "qrcode";

export type EcLevel = "L" | "M" | "Q" | "H";

export interface QrStyle {
  foreground: string;
  background: string;
  ecLevel: EcLevel;
  margin: number;
}

export const DEFAULT_QR_STYLE: QrStyle = {
  foreground: "#000000",
  background: "#ffffff",
  ecLevel: "M",
  margin: 4,
};

export const EC_LEVELS: { id: EcLevel; label: string; hint: string }[] = [
  { id: "L", label: "Low (7%)", hint: "Smallest code; best for clean, printed use." },
  { id: "M", label: "Medium (15%)", hint: "Good default for most uses." },
  { id: "Q", label: "Quartile (25%)", hint: "Better for codes that may get scratched or dirty." },
  { id: "H", label: "High (30%)", hint: "Most robust; use if the code may be damaged." },
];

/**
 * ASCII text uses qrcode's automatic mode splitting (most compact). Anything
 * else is encoded as one UTF-8 byte segment: mixed segments with non-ASCII
 * bytes are misread by some scanners, while a single UTF-8 segment decodes
 * reliably.
 */
function qrInput(payload: string): string | QRCodeSegment[] {
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7F]*$/.test(payload)) return payload;
  return [{ data: new TextEncoder().encode(payload), mode: "byte" } as unknown as QRCodeSegment];
}

function baseOptions(style: QrStyle) {
  return {
    errorCorrectionLevel: style.ecLevel,
    margin: style.margin,
    color: { dark: style.foreground, light: style.background },
  };
}

/** A centre logo. `src` is a PNG data URL (already downscaled), so SVG output stays self-contained. */
export interface QrLogo {
  src: string;
  width: number;
  height: number;
  /** Longest side of the logo as a fraction of the QR symbol width (without the quiet zone). */
  scale: number;
  /** Draw a background-coloured plate behind the logo so it does not sit on top of the modules. */
  backing: boolean;
}

/** max 0.32: tested to scan at High error correction for every QR type, with or without the backing plate. */
export const LOGO_SCALE = { min: 0.1, max: 0.32, step: 0.01, default: 0.24 } as const;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Smallest odd whole number >= n: an odd-width plate centred on the odd-sized symbol lands exactly on the module grid. */
function oddCeil(n: number): number {
  const c = Math.ceil(n - 1e-9);
  return c % 2 === 1 ? c : c + 1;
}

/**
 * Where the logo and its plate go, in module units (the quiet zone included).
 * The plate covers whole modules and leaves one module of padding round the logo.
 */
export function logoGeometry(moduleCount: number, margin: number, logo: Pick<QrLogo, "width" | "height" | "scale" | "backing">) {
  const total = moduleCount + 2 * margin;
  const c = total / 2;
  const box = moduleCount * logo.scale;
  const aspect = logo.width > 0 && logo.height > 0 ? logo.width / logo.height : 1;
  const w = aspect >= 1 ? box : box * aspect;
  const h = aspect >= 1 ? box / aspect : box;
  const image: Box = { x: c - w / 2, y: c - h / 2, w, h };
  let plate: (Box & { r: number }) | null = null;
  if (logo.backing) {
    const pw = oddCeil(w + 2);
    const ph = oddCeil(h + 2);
    plate = { x: c - pw / 2, y: c - ph / 2, w: pw, h: ph, r: Math.min(pw, ph) * 0.18 };
  }
  return { total, image, plate };
}

function moduleCount(payload: string, style: QrStyle): number {
  return QRCode.create(qrInput(payload) as string, { errorCorrectionLevel: style.ecLevel }).modules.size;
}

const n4 = (v: number) => Number(v.toFixed(4));

export async function renderQrSvg(payload: string, style: QrStyle, logo?: QrLogo | null): Promise<string> {
  const svg = await QRCode.toString(qrInput(payload) as string, { ...baseOptions(style), type: "svg" });
  if (!logo) return svg;
  const { image, plate } = logoGeometry(moduleCount(payload, style), style.margin, logo);
  const parts: string[] = [];
  if (plate) {
    parts.push(
      `<rect x="${n4(plate.x)}" y="${n4(plate.y)}" width="${n4(plate.w)}" height="${n4(plate.h)}" rx="${n4(plate.r)}" fill="${style.background}" shape-rendering="geometricPrecision"/>`,
    );
  }
  parts.push(
    `<image x="${n4(image.x)}" y="${n4(image.y)}" width="${n4(image.w)}" height="${n4(image.h)}" preserveAspectRatio="xMidYMid meet" href="${logo.src}" xlink:href="${logo.src}"/>`,
  );
  return svg
    .replace("<svg ", '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ')
    .replace(/<\/svg>\s*$/, `${parts.join("")}</svg>`);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the logo."));
    img.src = src;
  });
}

export async function renderQrPng(payload: string, style: QrStyle, size: number, logo?: QrLogo | null): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, qrInput(payload) as string, { ...baseOptions(style), width: size });
  if (logo) {
    const { total, image, plate } = logoGeometry(moduleCount(payload, style), style.margin, logo);
    const px = canvas.width / total;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available.");
    if (plate) {
      ctx.fillStyle = style.background;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") ctx.roundRect(plate.x * px, plate.y * px, plate.w * px, plate.h * px, plate.r * px);
      else ctx.rect(plate.x * px, plate.y * px, plate.w * px, plate.h * px);
      ctx.fill();
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(await loadImage(logo.src), image.x * px, image.y * px, image.w * px, image.h * px);
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create PNG."))), "image/png"),
  );
}

/** Turn qrcode's capacity error into a friendly message. */
export function qrErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/too big|amount of data/i.test(msg)) {
    return "Too much data for one QR code. Shorten the content or choose a lower error correction level.";
  }
  return "Could not generate the QR code. Check your input and try again.";
}

/**
 * Find the part of an image that is not empty border: transparent edges, or edges in the
 * same solid colour as all four corners (e.g. a round logo saved on a black rectangle).
 * Returns null when there is nothing worth trimming.
 */
export function contentBounds(data: Uint8ClampedArray, w: number, h: number, tolerance = 48) {
  const at = (x: number, y: number) => (y * w + x) * 4;
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
  const transparent = corners.every((i) => data[i + 3] < 16);
  const ref = corners[0];
  const sameColour = corners.every(
    (i) =>
      data[i + 3] > 240 &&
      Math.abs(data[i] - data[ref]) + Math.abs(data[i + 1] - data[ref + 1]) + Math.abs(data[i + 2] - data[ref + 2]) < tolerance,
  );
  if (!transparent && !sameColour) return null;
  const isBorder = (i: number) =>
    transparent
      ? data[i + 3] < 16
      : data[i + 3] > 240 &&
        Math.abs(data[i] - data[ref]) + Math.abs(data[i + 1] - data[ref + 1]) + Math.abs(data[i + 2] - data[ref + 2]) < tolerance;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!isBorder(at(x, y))) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null; // the whole image is one colour
  const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.03);
  const box = {
    x: Math.max(0, minX - pad),
    y: Math.max(0, minY - pad),
    w: Math.min(w, maxX + pad + 1) - Math.max(0, minX - pad),
    h: Math.min(h, maxY + pad + 1) - Math.max(0, minY - pad),
  };
  // Not worth it if it saves almost nothing, or leaves a sliver (likely a mistake).
  if (box.w * box.h > w * h * 0.92 || box.w < w * 0.05 || box.h < h * 0.05) return null;
  return box;
}

/**
 * Read an uploaded logo and turn it into a PNG data URL no larger than `max` px, so huge
 * photos stay light and SVG logos become a plain image (no scripts, no external refs).
 * With `trim`, empty borders are cut away so the logo itself fills the centre of the code.
 */
export async function prepareLogo(file: File, trim = true, max = 512): Promise<Pick<QrLogo, "src" | "width" | "height"> & { trimmed: boolean }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    // Work on a copy of at most 1024 px so trimming large photos stays fast.
    let sw = img.naturalWidth || max;
    let sh = img.naturalHeight || max;
    const k0 = Math.min(1, 1024 / Math.max(sw, sh));
    sw = Math.max(1, Math.round(sw * k0));
    sh = Math.max(1, Math.round(sh * k0));
    const work = document.createElement("canvas");
    work.width = sw;
    work.height = sh;
    const wctx = work.getContext("2d", { willReadFrequently: true });
    if (!wctx) throw new Error("Canvas is not available.");
    wctx.drawImage(img, 0, 0, sw, sh);

    let crop = { x: 0, y: 0, w: sw, h: sh };
    let trimmed = false;
    if (trim) {
      const b = contentBounds(wctx.getImageData(0, 0, sw, sh).data, sw, sh);
      if (b) {
        crop = b;
        trimmed = true;
      }
    }

    const k = Math.min(1, max / Math.max(crop.w, crop.h));
    const w = Math.max(1, Math.round(crop.w * k));
    const h = Math.max(1, Math.round(crop.h * k));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available.");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(work, crop.x, crop.y, crop.w, crop.h, 0, 0, w, h);
    return { src: canvas.toDataURL("image/png"), width: w, height: h, trimmed };
  } finally {
    URL.revokeObjectURL(url);
  }
}
