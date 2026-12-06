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
      "Reduce image file size dramatically while preserving crisp visual quality. Supports batch compression.",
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
      "Resize images to exact pixel dimensions or percentage scale with aspect ratio lock and batch export.",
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
      "Crop images interactively with freeform handles or popular aspect ratio presets like 1:1, 4:3, and 16:9.",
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
      "Convert JPG and JPEG photos into lossless PNG images instantly in your browser with batch support.",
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
      "Convert PNG graphics to lightweight JPG files with customizable background fill and quality control.",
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
      "Convert PNG, JPG, or AVIF images to modern WebP, or export WebP files back to PNG and JPG.",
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
      "Convert images to ultra-efficient AVIF format or decode AVIF files into universal PNG and JPG.",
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
      "Encode images into clean Base64 strings, Data URLs, CSS background rules, or HTML img snippets.",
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
      "Remove solid or uniform backgrounds locally with smart color-distance segmentation and edge feathering.",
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
      "Protect your photos with customizable text or logo watermarks, opacity, rotation, and tiled layouts.",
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
      "Frame compliant passport and ID photos with country size presets and printable 4×6 or A4 photo sheets.",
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
      "Remove text, date stamps, logos, and unwanted marks using client-side AI inpainting (WebGPU/WASM) or fast image repair.",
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

