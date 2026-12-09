export type ToolCategory =
  | "Image Compression"
  | "Image Conversion"
  | "Image Editing"
  | "Image Utilities"
  | "Background Editing"
  | "QR Code & Generators";

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Image Compression",
  "Image Conversion",
  "Image Editing",
  "Image Utilities",
  "Background Editing",
  "QR Code & Generators",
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
  | "watermark-remover"
  | "qr-code-generator"
  | "wifi-qr-generator"
  | "whatsapp-qr-generator"
  | "business-qr-generator"
  | "vcard-qr-generator"
  | "barcode-generator"
  | "password-generator"
  | "random-number-generator"
  | "random-name-picker"
  | "lorem-ipsum-generator";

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
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    description:
      "Turn any link or text into a QR code with custom colours. Download PNG or SVG.",
    category: "QR Code & Generators",
    icon: "QrCode",
    accent: "from-sky-500 to-indigo-500",
    supportsBatch: false,
    keywords: ["qr code", "qr generator", "url to qr", "link qr", "qr code maker", "svg qr"],
  },
  {
    slug: "wifi-qr-generator",
    name: "Wi-Fi QR Generator",
    description:
      "Let guests join your Wi-Fi by scanning a QR code. No typing passwords.",
    category: "QR Code & Generators",
    icon: "Wifi",
    accent: "from-cyan-500 to-blue-500",
    supportsBatch: false,
    keywords: ["wifi qr", "wifi password qr", "guest wifi", "network qr", "ssid"],
  },
  {
    slug: "whatsapp-qr-generator",
    name: "WhatsApp QR Generator",
    description:
      "Create a QR code that opens a WhatsApp chat with your number and message.",
    category: "QR Code & Generators",
    icon: "MessageCircle",
    accent: "from-emerald-500 to-green-600",
    supportsBatch: false,
    keywords: ["whatsapp qr", "whatsapp link", "wa.me", "chat qr", "business whatsapp"],
  },
  {
    slug: "business-qr-generator",
    name: "Business QR Generator",
    description:
      "Share your business name, phone, email, address and website in one QR code.",
    category: "QR Code & Generators",
    icon: "Building2",
    accent: "from-indigo-500 to-violet-500",
    supportsBatch: false,
    keywords: ["business qr", "shop qr", "business card qr", "contact qr", "company qr"],
  },
  {
    slug: "vcard-qr-generator",
    name: "vCard QR Generator",
    description:
      "Make a contact QR code that saves your details to any phone in one tap.",
    category: "QR Code & Generators",
    icon: "Contact",
    accent: "from-violet-500 to-fuchsia-500",
    supportsBatch: false,
    keywords: ["vcard qr", "contact qr", "digital business card", "vcf", "save contact"],
  },
  {
    slug: "barcode-generator",
    name: "Barcode Generator",
    description:
      "Create Code 128, EAN-13, UPC-A, Code 39 and ITF barcodes. Download PNG or SVG.",
    category: "QR Code & Generators",
    icon: "Barcode",
    accent: "from-slate-500 to-slate-700",
    supportsBatch: false,
    keywords: ["barcode", "code 128", "ean-13", "upc", "code 39", "itf", "label"],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    description:
      "Generate strong, random passwords on your device. Nothing is sent or saved.",
    category: "QR Code & Generators",
    icon: "KeyRound",
    accent: "from-rose-500 to-orange-500",
    supportsBatch: false,
    keywords: ["password generator", "strong password", "random password", "secure password", "passphrase"],
  },
  {
    slug: "random-number-generator",
    name: "Random Number Generator",
    description:
      "Pick random numbers in any range, with or without duplicates.",
    category: "QR Code & Generators",
    icon: "Dices",
    accent: "from-amber-500 to-orange-500",
    supportsBatch: false,
    keywords: ["random number", "rng", "number picker", "lottery numbers", "dice"],
  },
  {
    slug: "random-name-picker",
    name: "Random Name Picker",
    description:
      "Paste a list of names and draw one or more fair, random winners.",
    category: "QR Code & Generators",
    icon: "Shuffle",
    accent: "from-pink-500 to-rose-500",
    supportsBatch: false,
    keywords: ["name picker", "random name", "giveaway winner", "raffle", "draw names", "wheel"],
  },
  {
    slug: "lorem-ipsum-generator",
    name: "Lorem Ipsum Generator",
    description:
      "Placeholder text by paragraphs, words, exact characters or list items, as text or HTML.",
    category: "QR Code & Generators",
    icon: "Type",
    accent: "from-teal-500 to-cyan-600",
    supportsBatch: false,
    keywords: ["lorem ipsum", "placeholder text", "dummy text", "filler text"],
  },
];

export function getToolBySlug(slug: string): ImageTool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

