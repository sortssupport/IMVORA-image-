/**
 * IMVORA Ad Configuration — 30 predefined placements split into:
 * - 15 Google AdSense slots (GOOGLE_AD_SLOTS)
 * - 15 Adsterra slots (OTHER_AD_SLOTS)
 */

export const ADSENSE_ENABLED = true;
export const OTHER_ADS_ENABLED = true;

/** Global Adsterra Popunder unit (separate from in-page 15+15 banner slots) */
export const ADSTERRA_POPUNDER = {
  enabled: true,
  unitId: "32712984",
  key: "f874fa6611d41f057c2045ba70ce3d2f",
  scriptSrc: "https://abscloud.org/1/f874fa6611d41f057c2045ba70ce3d2f",
} as const;

/** Global Adsterra Social Bar unit (separate from 32712983 and 32712984) */
export const ADSTERRA_SOCIAL_BAR = {
  enabled: true,
  unitId: "32712985",
  key: "5c81ab4a863404e3af3f475510728eb2",
  scriptSrc: "https://bauval.org/14/5c81ab4a863404e3af3f475510728eb2",
} as const;

/** Separate Adsterra Smartlink / Direct Link unit (32712986 — pure URL, no script/container ID) */
export const ADSTERRA_SMARTLINK = {
  enabled: true,
  unitId: "32712986",
  key: "addd528a9ca8a5bf2efc1c0a16bec0e6",
  url: "https://araplhn.org/4/addd528a9ca8a5bf2efc1c0a16bec0e6",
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

export interface AdsterraSlotConfig {
  type: "banner" | "native";
  /** Adsterra numeric unit ID (e.g. "32712983") */
  unitId?: string;
  /** Adsterra zone key (e.g. "abcd1234...") */
  key: string;
  /** Adsterra script URL from your Adsterra dashboard */
  scriptSrc: string;
  width?: number;
  height?: number;
}

const ADSTERRA_NATIVE: AdsterraSlotConfig = {
  type: "native",
  unitId: "32712983",
  key: "74c012a7ba51ceb48c07df0ec8e9a4b6",
  scriptSrc: "https://bauval.org/21/74c012a7ba51ceb48c07df0ec8e9a4b6",
};

const ADSTERRA_BANNER_728X90: AdsterraSlotConfig = {
  type: "banner",
  unitId: "32712987",
  key: "93da48ffe230f13b366eaae5b371de4f",
  scriptSrc: "https://bauval.org/22/93da48ffe230f13b366eaae5b371de4f",
  width: 728,
  height: 90,
};

const ADSTERRA_BANNER_300X250: AdsterraSlotConfig = {
  type: "banner",
  unitId: "32712988",
  key: "c45f1edb0a192a05d70756f43f2d08e0",
  scriptSrc: "https://bauval.org/22/c45f1edb0a192a05d70756f43f2d08e0",
  width: 300,
  height: 250,
};

/** 15 slots reserved for Adsterra (Banner & Native Banner) */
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
  AdsterraSlotConfig | null
> = {
  HOME_TOOLS_BETWEEN: ADSTERRA_NATIVE,
  HOME_CONTENT_MIDDLE: ADSTERRA_BANNER_728X90,
  COMPRESSOR_AFTER_CONTROLS: ADSTERRA_BANNER_728X90,
  RESIZER_AFTER_RESULT: ADSTERRA_NATIVE,
  CROPPER_AFTER_RESULT: ADSTERRA_NATIVE,
  BASE64_AFTER_RESULT: ADSTERRA_NATIVE,
  BACKGROUND_REMOVER_AFTER_RESULT: ADSTERRA_NATIVE,
  IMAGE_WATERMARK_TOP: ADSTERRA_BANNER_728X90,
  IMAGE_WATERMARK_AFTER_RESULT: ADSTERRA_NATIVE,
  WATERMARK_REMOVER_TOP: ADSTERRA_BANNER_728X90,
  WATERMARK_REMOVER_AFTER_RESULT: ADSTERRA_NATIVE,
  PASSPORT_MAKER_AFTER_RESULT: ADSTERRA_NATIVE,
  ABOUT_PAGE: ADSTERRA_BANNER_300X250,
  PRIVACY_PAGE: ADSTERRA_BANNER_300X250,
  CONTACT_PAGE: ADSTERRA_BANNER_300X250,
};

export type GoogleAdSlotKey = keyof typeof GOOGLE_AD_SLOTS;
export type OtherAdSlotKey = keyof typeof OTHER_AD_SLOTS;
export type AdSlotKey = GoogleAdSlotKey | OtherAdSlotKey;

export function getAdProviderForSlot(slotKey: AdSlotKey): "google" | "other" {
  return slotKey in GOOGLE_AD_SLOTS ? "google" : "other";
}
