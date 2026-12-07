/**
 * IMVORA Ad Configuration — 30 predefined placements split into:
 * - 15 Google AdSense slots (GOOGLE_AD_SLOTS)
 * - 15 Other Ad Network slots (OTHER_AD_SLOTS)
 */

export const ADSENSE_ENABLED = true;
export const OTHER_ADS_ENABLED = false;

/** Show labeled preview boxes in UI when live ads are not yet enabled. */
export const ADSENSE_PREVIEW_MODE = false;

export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-9627643651543998";

/** 15 slots reserved for Google AdSense */
export const GOOGLE_AD_SLOTS = {
  HOME_HEADER: "",
  HOME_HERO_BELOW: "",
  HOME_FOOTER: "",
  COMPRESSOR_TOP: "",
  COMPRESSOR_AFTER_RESULT: "",
  RESIZER_TOP: "",
  CROPPER_TOP: "",
  JPG_TO_PNG_TOP: "",
  PNG_TO_JPG_TOP: "",
  WEBP_CONVERTER_TOP: "",
  AVIF_CONVERTER_TOP: "",
  BASE64_TOP: "",
  BACKGROUND_REMOVER_TOP: "",
  PASSPORT_MAKER_TOP: "",
  ALL_TOOLS_BOTTOM: "",
} as const;

/** 15 slots reserved for the second/other ad network */
export const OTHER_AD_SLOTS = {
  HOME_TOOLS_BETWEEN: "",
  HOME_CONTENT_MIDDLE: "",
  COMPRESSOR_AFTER_CONTROLS: "",
  RESIZER_AFTER_RESULT: "",
  CROPPER_AFTER_RESULT: "",
  BASE64_AFTER_RESULT: "",
  BACKGROUND_REMOVER_AFTER_RESULT: "",
  IMAGE_WATERMARK_TOP: "",
  IMAGE_WATERMARK_AFTER_RESULT: "",
  WATERMARK_REMOVER_TOP: "",
  WATERMARK_REMOVER_AFTER_RESULT: "",
  PASSPORT_MAKER_AFTER_RESULT: "",
  ABOUT_PAGE: "",
  PRIVACY_PAGE: "",
  CONTACT_PAGE: "",
} as const;

export type GoogleAdSlotKey = keyof typeof GOOGLE_AD_SLOTS;
export type OtherAdSlotKey = keyof typeof OTHER_AD_SLOTS;
export type AdSlotKey = GoogleAdSlotKey | OtherAdSlotKey;

export function getAdProviderForSlot(slotKey: AdSlotKey): "google" | "other" {
  return slotKey in GOOGLE_AD_SLOTS ? "google" : "other";
}
