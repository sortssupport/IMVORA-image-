/**
 * Builders for the text encoded inside QR codes. Pure functions with no
 * browser or framework dependencies, so they can be unit tested directly.
 */

export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface WifiInput {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}

export interface ContactInput {
  firstName?: string;
  lastName?: string;
  organization?: string;
  title?: string;
  phone?: string;
  email?: string;
  website?: string;
  street?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
}

export interface BusinessInput {
  name: string;
  phone?: string;
  email?: string;
  website?: string;
  street?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
}

export type ValidationResult = { ok: true; payload: string } | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Escape special characters in Wi-Fi QR fields (ZXing "WIFI:" format). */
export function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

/** Escape text values in vCard 3.0 (RFC 2426). */
export function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function normalizeUrl(value: string): string {
  const v = value.trim();
  if (!v) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
}

function isValidUrl(value: string): boolean {
  try {
    const u = new URL(normalizeUrl(value));
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Keep a leading + and digits only. */
export function cleanPhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

export function buildTextPayload(text: string): ValidationResult {
  if (!text.trim()) return { ok: false, error: "Enter some text or a URL to encode." };
  return { ok: true, payload: text };
}

export function buildWifiPayload(input: WifiInput): ValidationResult {
  if (!input.ssid.trim()) return { ok: false, error: "Enter the network name (SSID)." };
  if (input.encryption === "WPA" && (input.password.length < 8 || input.password.length > 63)) {
    return { ok: false, error: "WPA/WPA2/WPA3 passwords must be 8–63 characters long." };
  }
  if (input.encryption === "WEP" && input.password.length === 0) {
    return { ok: false, error: "Enter the WEP network password." };
  }
  const parts = [`T:${input.encryption}`, `S:${escapeWifi(input.ssid)}`];
  if (input.encryption !== "nopass") parts.push(`P:${escapeWifi(input.password)}`);
  if (input.hidden) parts.push("H:true");
  return { ok: true, payload: `WIFI:${parts.join(";")};;` };
}

export function buildWhatsAppPayload(
  countryCode: string,
  phone: string,
  message: string,
): ValidationResult {
  const cc = countryCode.replace(/\D/g, "");
  const local = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (!cc) return { ok: false, error: "Enter the country code, for example 91 for India." };
  if (cc.length > 3) return { ok: false, error: "Country codes have 1–3 digits." };
  if (local.length < 4) return { ok: false, error: "Enter the phone number without the country code." };
  const full = cc + local;
  if (full.length > 15) {
    return { ok: false, error: "That number is too long: international numbers have at most 15 digits." };
  }
  const text = message.trim();
  const url = `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  return { ok: true, payload: url };
}

function addressLine(a: {
  street?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
}): string | null {
  const fields = [a.street, a.city, a.region, a.postalCode, a.country].map((v) => (v ?? "").trim());
  if (fields.every((f) => !f)) return null;
  // ADR: PO box; extended; street; locality; region; postal code; country
  return `ADR;TYPE=WORK:;;${fields.map(escapeVCard).join(";")}`;
}

function checkCommon(input: { email?: string; website?: string }): string | null {
  if (input.email?.trim() && !EMAIL_RE.test(input.email.trim())) return "Enter a valid email address.";
  if (input.website?.trim() && !isValidUrl(input.website)) return "Enter a valid website, for example example.com.";
  return null;
}

export function buildVCardPayload(input: ContactInput): ValidationResult {
  const first = (input.firstName ?? "").trim();
  const last = (input.lastName ?? "").trim();
  if (!first && !last) return { ok: false, error: "Enter at least a first or last name." };
  const err = checkCommon(input);
  if (err) return { ok: false, error: err };

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
    `FN:${escapeVCard([first, last].filter(Boolean).join(" "))}`,
  ];
  if (input.organization?.trim()) lines.push(`ORG:${escapeVCard(input.organization.trim())}`);
  if (input.title?.trim()) lines.push(`TITLE:${escapeVCard(input.title.trim())}`);
  if (input.phone?.trim()) lines.push(`TEL;TYPE=CELL:${cleanPhone(input.phone)}`);
  if (input.email?.trim()) lines.push(`EMAIL;TYPE=INTERNET:${input.email.trim()}`);
  if (input.website?.trim()) lines.push(`URL:${normalizeUrl(input.website)}`);
  const adr = addressLine(input);
  if (adr) lines.push(adr);
  lines.push("END:VCARD");
  return { ok: true, payload: lines.join("\r\n") };
}

/** Business card as a vCard: scanning phones offer "Add to contacts". */
export function buildBusinessPayload(input: BusinessInput): ValidationResult {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Enter the business name." };
  if (![input.phone, input.email, input.website, input.street, input.city].some((v) => v?.trim())) {
    return { ok: false, error: "Add at least one contact detail: phone, email, website or address." };
  }
  const err = checkCommon(input);
  if (err) return { ok: false, error: err };

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(name)};;;;`,
    `FN:${escapeVCard(name)}`,
    `ORG:${escapeVCard(name)}`,
  ];
  if (input.phone?.trim()) lines.push(`TEL;TYPE=WORK:${cleanPhone(input.phone)}`);
  if (input.email?.trim()) lines.push(`EMAIL;TYPE=INTERNET:${input.email.trim()}`);
  if (input.website?.trim()) lines.push(`URL:${normalizeUrl(input.website)}`);
  const adr = addressLine(input);
  if (adr) lines.push(adr);
  lines.push("END:VCARD");
  return { ok: true, payload: lines.join("\r\n") };
}

/** Relative luminance (WCAG) of a #rrggbb colour. */
export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/**
 * Warn when colours may not scan: most scanners need dark modules on a
 * light background with strong contrast.
 */
export function qrColorWarning(foreground: string, background: string): string | null {
  const fg = luminance(foreground);
  const bg = luminance(background);
  if (fg >= bg) return "The QR colour is lighter than the background. Many scanners cannot read inverted codes.";
  const ratio = (bg + 0.05) / (fg + 0.05);
  if (ratio < 4) return "Low contrast between the QR colour and background. The code may not scan reliably.";
  return null;
}
