/**
 * Input rules for the barcode formats IMVORA supports. JsBarcode does the
 * drawing; these checks give clear messages before it is called.
 */

export type BarcodeFormat = "CODE128" | "EAN13" | "UPC" | "CODE39" | "ITF";

export interface BarcodeFormatInfo {
  id: BarcodeFormat;
  label: string;
  example: string;
  hint: string;
}

export const BARCODE_FORMATS: BarcodeFormatInfo[] = [
  {
    id: "CODE128",
    label: "Code 128",
    example: "IMVORA-2026",
    hint: "Letters, numbers and symbols (ASCII). Good general-purpose choice for labels and inventory.",
  },
  {
    id: "EAN13",
    label: "EAN-13",
    example: "590123412345",
    hint: "12 digits (check digit added for you) or 13 digits with a valid check digit. Used on retail products.",
  },
  {
    id: "UPC",
    label: "UPC-A",
    example: "03600029145",
    hint: "11 digits (check digit added for you) or 12 digits with a valid check digit. Used on retail products in North America.",
  },
  {
    id: "CODE39",
    label: "Code 39",
    example: "IMVORA 39",
    hint: "Uppercase A–Z, digits 0–9, space and - . $ / + %. Common in industry and ID badges.",
  },
  {
    id: "ITF",
    label: "ITF (Interleaved 2 of 5)",
    example: "12345678",
    hint: "Digits only, even number of digits. Used on shipping cartons.",
  },
];

/** GS1 mod-10 check digit for EAN/UPC (digits without the check digit). */
export function gs1CheckDigit(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[digits.length - 1 - i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return (10 - (sum % 10)) % 10;
}

export type BarcodeCheck =
  | { ok: true; value: string; note?: string }
  | { ok: false; error: string };

export function checkBarcode(format: BarcodeFormat, raw: string): BarcodeCheck {
  const value = raw.trim();
  if (!value) return { ok: false, error: "Enter a value to encode." };

  switch (format) {
    case "CODE128": {
      if (value.length > 80) return { ok: false, error: "Keep Code 128 values to 80 characters or fewer." };
      // eslint-disable-next-line no-control-regex
      if (!/^[\x00-\x7F]+$/.test(value)) {
        return { ok: false, error: "Code 128 supports standard ASCII characters only (no emoji or accents)." };
      }
      return { ok: true, value };
    }
    case "EAN13":
    case "UPC": {
      const base = format === "EAN13" ? 12 : 11;
      const name = format === "EAN13" ? "EAN-13" : "UPC-A";
      if (!/^\d+$/.test(value)) return { ok: false, error: `${name} uses digits only.` };
      if (value.length === base) {
        const full = value + gs1CheckDigit(value);
        return { ok: true, value: full, note: `Check digit ${full.slice(-1)} added.` };
      }
      if (value.length === base + 1) {
        const expected = gs1CheckDigit(value.slice(0, base));
        if (Number(value[base]) !== expected) {
          return {
            ok: false,
            error: `Invalid check digit: the last digit should be ${expected}. Enter the first ${base} digits to have it calculated.`,
          };
        }
        return { ok: true, value };
      }
      return { ok: false, error: `${name} needs ${base} or ${base + 1} digits (you entered ${value.length}).` };
    }
    case "CODE39": {
      const upper = value.toUpperCase();
      if (!/^[0-9A-Z \-.$/+%]+$/.test(upper)) {
        return { ok: false, error: "Code 39 supports A–Z, 0–9, space and - . $ / + % only." };
      }
      if (upper.length > 43) return { ok: false, error: "Keep Code 39 values to 43 characters or fewer." };
      return upper === value
        ? { ok: true, value: upper }
        : { ok: true, value: upper, note: "Converted to uppercase (Code 39 has no lowercase)." };
    }
    case "ITF": {
      if (!/^\d+$/.test(value)) return { ok: false, error: "ITF uses digits only." };
      if (value.length % 2 !== 0) {
        return { ok: false, error: "ITF needs an even number of digits. Add a leading 0 if needed." };
      }
      if (value.length > 40) return { ok: false, error: "Keep ITF values to 40 digits or fewer." };
      return { ok: true, value };
    }
  }
}
