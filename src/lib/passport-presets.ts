export type CountryPresetId =
  | "india"
  | "usa"
  | "uk"
  | "canada"
  | "australia"
  | "uae"
  | "eu"
  | "custom";

export interface PassportCountryPreset {
  id: CountryPresetId;
  country: string;
  widthMm: number;
  heightMm: number;
  displaySize: string;
  headHeightGuide: string;
  recommendedBgHex: string;
  recommendedBgLabel: string;
  faceGuideline: string;
}

export const PASSPORT_COUNTRY_PRESETS: PassportCountryPreset[] = [
  {
    id: "india",
    country: "India",
    widthMm: 35,
    heightMm: 45,
    displaySize: "35 × 45 mm",
    headHeightGuide: "Head height ~25–35 mm (65–75% of frame)",
    recommendedBgHex: "#FFFFFF",
    recommendedBgLabel: "Pure White (#FFFFFF)",
    faceGuideline: "Full face centered, eyes open, neutral expression, both ears visible.",
  },
  {
    id: "usa",
    country: "USA",
    widthMm: 50.8,
    heightMm: 50.8,
    displaySize: "2 × 2 inches (50.8 × 50.8 mm)",
    headHeightGuide: "Head height 1–1⅜ in (50–69% of frame)",
    recommendedBgHex: "#FFFFFF",
    recommendedBgLabel: "Pure White (#FFFFFF)",
    faceGuideline: "Full front view, eyes 1⅛–1⅜ in from bottom edge, neutral expression.",
  },
  {
    id: "uk",
    country: "UK",
    widthMm: 35,
    heightMm: 45,
    displaySize: "35 × 45 mm",
    headHeightGuide: "Head height 29–34 mm (crown to chin)",
    recommendedBgHex: "#D3D3D3",
    recommendedBgLabel: "Light Grey (#D3D3D3) or Off White",
    faceGuideline: "Plain light background, no shadows behind head, mouth closed.",
  },
  {
    id: "canada",
    country: "Canada",
    widthMm: 50,
    heightMm: 70,
    displaySize: "50 × 70 mm",
    headHeightGuide: "Head height 31–36 mm (chin to crown)",
    recommendedBgHex: "#FFFFFF",
    recommendedBgLabel: "Pure White (#FFFFFF)",
    faceGuideline: "Centered face and top of shoulders, neutral expression, no glare.",
  },
  {
    id: "australia",
    country: "Australia",
    widthMm: 35,
    heightMm: 45,
    displaySize: "35 × 45 mm",
    headHeightGuide: "Head height 32–36 mm",
    recommendedBgHex: "#FFFFFF",
    recommendedBgLabel: "Pure White or Light Grey",
    faceGuideline: "Look straight at camera, eyes clearly visible, even lighting.",
  },
  {
    id: "uae",
    country: "UAE",
    widthMm: 40,
    heightMm: 60,
    displaySize: "40 × 60 mm",
    headHeightGuide: "Head ~65–75% of photo height",
    recommendedBgHex: "#FFFFFF",
    recommendedBgLabel: "Pure White (#FFFFFF)",
    faceGuideline: "Frontal portrait with clear shoulders and plain white background.",
  },
  {
    id: "eu",
    country: "European Union",
    widthMm: 35,
    heightMm: 45,
    displaySize: "35 × 45 mm",
    headHeightGuide: "Head height 32–36 mm (70–80% of frame)",
    recommendedBgHex: "#D3D3D3",
    recommendedBgLabel: "Light Grey (#D3D3D3) or Off White",
    faceGuideline: "Biometric frontal alignment, neutral mouth, uniform light background.",
  },
];

export const BACKGROUND_COLOUR_PRESETS = [
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Off White", hex: "#FAFAFA" },
  { name: "Light Blue", hex: "#ADD8E6" },
  { name: "Light Grey", hex: "#D3D3D3" },
  { name: "Blue", hex: "#2563EB" },
  { name: "Cream", hex: "#FFF1D6" },
  { name: "Light Green", hex: "#E8F5E9" },
] as const;

export function mmToPixels(mm: number, dpi: number): number {
  return Math.max(10, Math.round((mm / 25.4) * dpi));
}

