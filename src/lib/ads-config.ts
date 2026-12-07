/**
 * IMVORA Ad Configuration — 30 predefined placements split into:
 * - 15 Google AdSense slots (GOOGLE_AD_SLOTS)
 * - 15 Other Ad Network slots (OTHER_AD_SLOTS)
 */

export const ADSENSE_ENABLED = true;
export const OTHER_ADS_ENABLED = false;

/** Global Infolinks publisher configuration (placed before </body>) */
export const INFOLINKS_CONFIG = {
  enabled: true,
  pid: 3450365,
  wsid: 0,
  scriptSrc: "https://resources.infolinks.com/js/infolinks_main.js",
} as const;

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

export interface OtherAdSlotConfig {
  type: "banner" | "native";
  unitId?: string;
  key: string;
  scriptSrc: string;
  width?: number;
  height?: number;
}

/** 15 slots reserved for a future second ad network (all disabled) */
export const OTHER_AD_SLOTS: Record<
  | "HOME_TOOLS_BETWEEN"
  | "HOME_CONTENT_MIDDLE"
  | "COMPRESSOR_AFTER_CONTROLS"
  | "RESIZER_AFTER_RESULT"
  | "CROPPER_AFTER_RESULT"
  | "BASE64_AFTER_RESULT"
  | "BACKGROUND_REMOVER_AFTER_RESULT"
  | "IMAGE_WATERMARK_TOP"
  | "IMAGE_WATERMARK_AFTER_RESULT"
  | "WATERMARK_REMOVER_TOP"
  | "WATERMARK_REMOVER_AFTER_RESULT"
  | "PASSPORT_MAKER_AFTER_RESULT"
  | "ABOUT_PAGE"
  | "PRIVACY_PAGE"
  | "CONTACT_PAGE",
  OtherAdSlotConfig | null
> = {
  HOME_TOOLS_BETWEEN: null,
  HOME_CONTENT_MIDDLE: null,
  COMPRESSOR_AFTER_CONTROLS: null,
  RESIZER_AFTER_RESULT: null,
  CROPPER_AFTER_RESULT: null,
  BASE64_AFTER_RESULT: null,
  BACKGROUND_REMOVER_AFTER_RESULT: null,
  IMAGE_WATERMARK_TOP: null,
  IMAGE_WATERMARK_AFTER_RESULT: null,
  WATERMARK_REMOVER_TOP: null,
  WATERMARK_REMOVER_AFTER_RESULT: null,
  PASSPORT_MAKER_AFTER_RESULT: null,
  ABOUT_PAGE: null,
  PRIVACY_PAGE: null,
  CONTACT_PAGE: null,
};

export type GoogleAdSlotKey = keyof typeof GOOGLE_AD_SLOTS;
export type OtherAdSlotKey = keyof typeof OTHER_AD_SLOTS;
export type AdSlotKey = GoogleAdSlotKey | OtherAdSlotKey;

export function getAdProviderForSlot(slotKey: AdSlotKey): "google" | "other" {
  return slotKey in GOOGLE_AD_SLOTS ? "google" : "other";
}
