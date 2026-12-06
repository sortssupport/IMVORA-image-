export type ToolCategory =
  | "Image Compression"
  | "Image Conversion"
  | "Image Editing"
  | "Image Utilities"
  | "Background Editing";

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Image Compression",
  "Image Conversion",
  "Image Editing",
  "Image Utilities",
  "Background Editing",
];

export type ToolSlug =
  | "image-compressor"
  | "image-resizer"
  | "image-cropper"
  | "jpg-to-png"
  | "png-to-jpg"
  | "webp-converter"
  | "avif-converter"
  | "image-to-base64"
  | "background-remover"
  | "image-watermark"
  | "passport-photo-maker"
  | "watermark-remover";

export interface ImageTool {
  slug: ToolSlug;
  name: string;
  description: string;
  category: ToolCategory;
  icon: string;
  accent: string;
  supportsBatch: boolean;
  keywords: string[];
}

export const TOOLS: ImageTool[] = [
  {
    slug: "image-compressor",
    name: "Image Compressor",
    description:
      "Make image files smaller without losing too much quality.",
    category: "Image Compression",
    icon: "Minimize2",
    accent: "from-indigo-500 to-blue-500",
    supportsBatch: true,
    keywords: ["compress", "shrink", "optimize", "reduce size", "jpg", "png", "webp"],
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    description:
      "Change image width and height by pixels, percentage, or social presets.",
    category: "Image Editing",
    icon: "Maximize2",
    accent: "from-violet-500 to-purple-500",
    supportsBatch: true,
    keywords: ["resize", "dimensions", "width", "height", "scale", "pixels"],
  },
  {
    slug: "image-cropper",
    name: "Image Cropper",
    description:
      "Trim your photo by dragging any corner or edge, or pick a preset shape.",
    category: "Image Editing",
    icon: "Crop",
    accent: "from-blue-500 to-indigo-600",
    supportsBatch: false,
    keywords: ["crop", "trim", "cut", "aspect ratio", "square"],
  },
  {
    slug: "jpg-to-png",
    name: "JPG to PNG",
    description:
      "Turn JPG photos into PNG images in seconds.",
    category: "Image Conversion",
    icon: "FileImage",
    accent: "from-purple-500 to-indigo-500",
    supportsBatch: true,
    keywords: ["jpg", "jpeg", "png", "convert", "lossless"],
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG",
    description:
      "Turn PNG images into smaller JPG files with a custom background color.",
    category: "Image Conversion",
    icon: "Image",
    accent: "from-indigo-500 to-violet-600",
    supportsBatch: true,
    keywords: ["png", "jpg", "jpeg", "convert", "background"],
  },
  {
    slug: "webp-converter",
    name: "WebP Converter",
    description:
      "Convert photos to fast-loading WebP images, or switch WebP back to PNG/JPG.",
    category: "Image Conversion",
    icon: "RefreshCw",
    accent: "from-blue-600 to-violet-500",
    supportsBatch: true,
    keywords: ["webp", "convert", "web", "modern", "next-gen"],
  },
  {
    slug: "avif-converter",
    name: "AVIF Converter",
    description:
      "Convert images into compact AVIF files, or open AVIF files as PNG or JPG.",
    category: "Image Conversion",
    icon: "Sparkles",
    accent: "from-violet-600 to-indigo-600",
    supportsBatch: true,
    keywords: ["avif", "convert", "next-gen", "compression"],
  },
  {
    slug: "image-to-base64",
    name: "Image to Base64",
    description:
      "Turn any image into Base64 text or ready-to-paste HTML and CSS code.",
    category: "Image Utilities",
    icon: "Code2",
    accent: "from-indigo-600 to-blue-500",
    supportsBatch: true,
    keywords: ["base64", "data url", "encode", "html", "css", "developer"],
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    description:
      "Erase solid backgrounds to make your photo transparent or add a new color.",
    category: "Background Editing",
    icon: "Eraser",
    accent: "from-purple-600 to-blue-500",
    supportsBatch: false,
    keywords: ["background", "remove", "transparent", "cutout", "png", "alpha"],
  },
  {
    slug: "image-watermark",
    name: "Image Watermark",
    description:
      "Add your own text or logo stamp to protect and brand your photos.",
    category: "Image Editing",
    icon: "Stamp",
    accent: "from-blue-500 to-purple-600",
    supportsBatch: true,
    keywords: ["watermark", "logo", "text", "copyright", "stamp", "brand"],
  },
  {
    slug: "passport-photo-maker",
    name: "Passport Photo Maker",
    description:
      "Crop portrait photos to passport sizes and create an A4 print sheet.",
    category: "Image Utilities",
    icon: "UserSquare2",
    accent: "from-indigo-500 to-purple-600",
    supportsBatch: false,
    keywords: ["passport", "id", "visa", "photo", "print", "4x6", "2x2"],
  },
  {
    slug: "watermark-remover",
    name: "Watermark Remover",
    description:
      "Paint over unwanted text, logos, date stamps, or marks to clean up photos.",
    category: "Image Editing",
    icon: "Wand2",
    accent: "from-violet-600 to-fuchsia-600",
    supportsBatch: true,
    keywords: [
      "watermark remover",
      "remove watermark",
      "inpainting",
      "object removal",
      "ai",
      "date stamp",
      "clean photo",
    ],
  },
];

export function getToolBySlug(slug: string): ImageTool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

