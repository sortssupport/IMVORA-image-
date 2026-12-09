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

export async function renderQrSvg(payload: string, style: QrStyle): Promise<string> {
  return QRCode.toString(qrInput(payload) as string, { ...baseOptions(style), type: "svg" });
}

export async function renderQrPng(payload: string, style: QrStyle, size: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, qrInput(payload) as string, { ...baseOptions(style), width: size });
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
