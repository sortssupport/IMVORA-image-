/**
 * Google AdSense configuration for IMVORA (30 predefined ad placements).
 *
 * Step 1: Set NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-XXXXXXXXXXXXXXXX" in Netlify / .env.local
 * Step 2: Paste your Google AdSense Ad Unit Slot IDs below (leave "" for any slot you want off)
 * Step 3: Change ADSENSE_ENABLED to true (and set ADSENSE_PREVIEW_MODE to false)
 */
export const ADSENSE_ENABLED = false;
export const ADSENSE_PREVIEW_MODE = true;
export const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";

export const GOOGLE_AD_SLOTS = {
  // Homepage (5)
  HOME_HEADER: "",
  HOME_HERO_BELOW: "",
  HOME_TOOLS_BETWEEN: "",
  HOME_CONTENT_MIDDLE: "",
  HOME_FOOTER: "",

  // Image Compressor (3)
  COMPRESSOR_TOP: "",
  COMPRESSOR_AFTER_CONTROLS: "",
  COMPRESSOR_AFTER_RESULT: "",

  // Image Resizer (2)
  RESIZER_TOP: "",
  RESIZER_AFTER_RESULT: "",

  // Image Cropper (2)
  CROPPER_TOP: "",
  CROPPER_AFTER_RESULT: "",

  // Image Converters (4)
  JPG_TO_PNG_TOP: "",
  PNG_TO_JPG_TOP: "",
  WEBP_CONVERTER_TOP: "",
  AVIF_CONVERTER_TOP: "",

  // Image to Base64 (2)
  BASE64_TOP: "",
  BASE64_AFTER_RESULT: "",

  // Background Remover (2)
  BACKGROUND_REMOVER_TOP: "",
  BACKGROUND_REMOVER_AFTER_RESULT: "",

  // Image Watermark (2)
  IMAGE_WATERMARK_TOP: "",
  IMAGE_WATERMARK_AFTER_RESULT: "",

  // Watermark Remover (2)
  WATERMARK_REMOVER_TOP: "",
  WATERMARK_REMOVER_AFTER_RESULT: "",

  // Passport Photo Maker (2)
  PASSPORT_MAKER_TOP: "",
  PASSPORT_MAKER_AFTER_RESULT: "",

  // Shared Pages (4)
  ALL_TOOLS_BOTTOM: "",
  ABOUT_PAGE: "",
  PRIVACY_PAGE: "",
  CONTACT_PAGE: "",
} as const;

export type GoogleAdSlotKey = keyof typeof GOOGLE_AD_SLOTS;
