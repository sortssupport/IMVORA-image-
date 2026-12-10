import type { ToolSlug } from "@/lib/tools";

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  publishedAt: string;
  toolSlug: ToolSlug;
  toolName: string;
  sections: BlogSection[];
  /** Extra internal links shown under the tool callout, e.g. exact-size compressor pages. */
  relatedLinks?: { href: string; label: string }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-compress-image-under-50kb",
    title: "How to Compress an Image to Under 50KB",
    description:
      "Step-by-step guide to shrinking JPG, PNG, and passport photos strictly below 50 KB without ruining facial details or text legibility.",
    category: "Compression",
    readTime: "4 min read",
    publishedAt: "2026-12-07",
    toolSlug: "image-compressor",
    toolName: "Image Compressor",
    relatedLinks: [
      { href: "/compress-image-to-20kb", label: "Compress to 20KB" },
      { href: "/compress-image-to-50kb", label: "Compress to 50KB" },
      { href: "/compress-image-to-100kb", label: "Compress to 100KB" },
      { href: "/compress-image-to-200kb", label: "Compress to 200KB" },
    ],
    sections: [
      {
        heading: "Why Online Portals Require Files Under 50 KB",
        paragraphs: [
          "Government exam registrations, visa portals, scholarship forms, and banking KYC uploads commonly reject photos larger than 50 KB (50,000 bytes). Smartphone cameras routinely save portraits at 2 MB to 8 MB, which is 40 to 160 times larger than allowed.",
          "Lowering a slider arbitrarily often leaves you guessing—either the file ends up at 53 KB (still rejected) or blurry at 15 KB. Using a strict target-size compressor solves both problems.",
        ],
      },
      {
        heading: "Step-by-Step: Compress Strictly Below 50 KB",
        paragraphs: [
          "You can hit a strict sub-50 KB target in seconds directly in your browser using IMVORA:",
        ],
        bullets: [
          "Open the IMVORA Image Compressor and drop your JPG, PNG, or WebP photo.",
          "Under Target File Size, click Under 50 KB.",
          "Click Compress My Images—IMVORA binary-searches encoder quality first and only scales down dimensions if needed.",
          "Check the green Target achieved badge (showing exact bytes below 50,000 B), inspect the zoomed Before & After preview, and click Compressed to save.",
        ],
      },
      {
        heading: "Tips for Sharpest Quality Under 50 KB",
        paragraphs: [
          "Crop out extra empty background before compressing so your 50 KB budget goes toward the subject rather than walls or borders. For PNG portraits, allow conversion to JPG or WebP, because lossless PNG rarely fits a photo under 50 KB.",
        ],
      },
    ],
  },
  {
    slug: "how-to-reduce-jpg-size-without-losing-quality",
    title: "How to Reduce JPG Image Size Without Losing Quality",
    description:
      "Learn how quality tiers, stripping hidden EXIF metadata, and smart dimension caps cut JPG file sizes dramatically with no visible blur.",
    category: "Compression",
    readTime: "4 min read",
    publishedAt: "2026-12-07",
    toolSlug: "image-compressor",
    toolName: "Image Compressor",
    relatedLinks: [
      { href: "/compress-image-to-100kb", label: "Compress to 100KB" },
      { href: "/compress-image-to-200kb", label: "Compress to 200KB" },
    ],
    sections: [
      {
        heading: "Why 85% Quality Looks Identical to 100%",
        paragraphs: [
          "Most cameras save JPEGs at 95%–100% quality, allocating huge amounts of data to high-frequency sensor noise invisible to the human eye. Re-encoding at 85% (High) or 75% (Balanced) typically cuts file size by 40%–70% while keeping skin tones, edges, and textures sharp.",
        ],
      },
      {
        heading: "How to Keep Visual Fidelity High",
        paragraphs: [
          "Follow these practical habits whenever shrinking JPEG photos:",
        ],
        bullets: [
          "Always compress from the original file—never repeatedly re-compress an already compressed JPEG.",
          "Start with High (85%) or Best (95%) in the IMVORA Image Compressor.",
          "Strip unnecessary camera EXIF thumbnails and metadata via Canvas encoding.",
          "Use the Before & After zoom slider (150%–200%) to verify fine hair or text edges.",
        ],
      },
    ],
  },
  {
    slug: "how-to-resize-images-for-online-applications",
    title: "How to Resize Images for Online Applications",
    description:
      "Prepare exact pixel dimensions (such as 300×300, 200×230, or 600×600) for job, exam, and visa application forms without stretching your photo.",
    category: "Resizing",
    readTime: "3 min read",
    publishedAt: "2026-12-07",
    toolSlug: "image-resizer",
    toolName: "Image Resizer",
    relatedLinks: [
      { href: "/compress-image-to-20kb", label: "Compress to 20KB" },
      { href: "/compress-image-to-50kb", label: "Compress to 50KB" },
      { href: "/compress-image-to-100kb", label: "Compress to 100KB" },
    ],
    sections: [
      {
        heading: "Checking Both Pixel Dimensions and File Size",
        paragraphs: [
          "Application portals usually specify two separate limits: pixel dimensions (for example, 200×230 px or 600×600 px) and a maximum file size (such as 20 KB to 50 KB). Fixing dimensions first prevents distorted uploads.",
        ],
      },
      {
        heading: "How to Resize Without Stretching",
        paragraphs: [
          "If your original photo has a different shape (e.g., 16:9 phone photo vs 1:1 square requirement), crop it first using the IMVORA Image Cropper so the aspect ratio matches. Then open the IMVORA Image Resizer, enter your target Width and Height in pixels, select JPG, and export.",
          "If the resized file is still slightly above the portal's KB limit, run the output through the IMVORA Image Compressor with Under 50 KB or Custom Size.",
        ],
      },
    ],
  },
  {
    slug: "jpg-vs-png-difference",
    title: "JPG vs PNG: What Is the Difference?",
    description:
      "JPG vs PNG explained: how they compress, which supports transparency, and when to use each for photographs, logos and screenshots, with file size in mind.",
    category: "Formats",
    readTime: "4 min read",
    publishedAt: "2026-12-07",
    toolSlug: "jpg-to-png",
    toolName: "JPG to PNG Converter",
    sections: [
      {
        heading: "Lossy Photographs (JPG) vs Lossless Graphics (PNG)",
        paragraphs: [
          "JPG (JPEG) uses lossy compression tuned for real-world photographs with smooth color gradients. It produces much smaller files for portraits and landscapes, though it does not support transparent backgrounds.",
          "PNG uses lossless compression and supports an alpha transparency channel. That makes PNG ideal for logos, UI screenshots, sharp text, and transparent cutouts—at the cost of much larger file sizes for full photographs.",
        ],
      },
      {
        heading: "Quick Rule of Thumb",
        paragraphs: ["Pick the right format for each job:"],
        bullets: [
          "Use JPG for camera photos, portraits, and form uploads with strict KB caps.",
          "Use PNG for transparent backgrounds, logos, diagrams, and crisp screenshots.",
          "Use WebP when you want small file sizes AND transparency on modern websites.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-png-to-jpg",
    title: "How to Convert PNG to JPG",
    description:
      "Shrink oversized PNG screenshots and transparent cutouts into lightweight, universally accepted JPG files with custom background fill.",
    category: "Conversion",
    readTime: "3 min read",
    publishedAt: "2026-12-07",
    toolSlug: "png-to-jpg",
    toolName: "PNG to JPG Converter",
    sections: [
      {
        heading: "When Converting PNG to JPG Makes Sense",
        paragraphs: [
          "Phone screenshots, exported slides, and camera edits saved as PNG can easily reach 3–10 MB. Converting them to JPG often cuts file size by 75% or more and satisfies portals that only accept .jpg uploads.",
        ],
      },
      {
        heading: "Handling Transparent PNG Backgrounds",
        paragraphs: [
          "Because JPG does not support transparency, transparent pixels must be filled with a solid color. In the IMVORA PNG to JPG Converter, pick Pure White (#FFFFFF) or any custom color, set JPEG quality around 85%–90%, and convert your entire batch locally in seconds.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-images-to-webp",
    title: "How to Convert Images to WebP",
    description:
      "Boost website speed and Core Web Vitals by converting JPG and PNG images to modern WebP format—or convert WebP back to JPG/PNG.",
    category: "Conversion",
    readTime: "4 min read",
    publishedAt: "2026-12-07",
    toolSlug: "webp-converter",
    toolName: "WebP Converter",
    sections: [
      {
        heading: "Why WebP Improves Website Performance",
        paragraphs: [
          "Google's Core Web Vitals reward pages that load hero images quickly. WebP typically produces 25%–35% smaller files than comparable JPEGs and up to 70% smaller files than PNGs while still supporting alpha transparency.",
        ],
      },
      {
        heading: "Converting Both Ways in Your Browser",
        paragraphs: [
          "Open the IMVORA WebP Converter, drop your JPG or PNG assets, choose WebP at 80%–85% quality, and download the batch as a ZIP. Need to open a .webp file in an older editor? Upload the WebP file and export back to JPG or PNG just as easily.",
        ],
      },
    ],
  },
  {
    slug: "how-to-create-passport-size-photos-online",
    title: "How to Create Passport Size Photos Online",
    description:
      "Make compliant passport and visa photos at home with local background removal, country presets (India, USA, UK, EU, UAE), and printable A4/4×6 sheets.",
    category: "Passport & ID",
    readTime: "5 min read",
    publishedAt: "2026-12-07",
    toolSlug: "passport-photo-maker",
    toolName: "Passport Photo Maker",
    sections: [
      {
        heading: "Start With Good Lighting and Framing",
        paragraphs: [
          "Stand facing a window or soft light source so there are no harsh shadows on your face or behind your ears. Look straight at the camera with a neutral expression and keep space above your head.",
        ],
      },
      {
        heading: "Remove Background and Apply Official Dimensions",
        paragraphs: [
          "Using the IMVORA Passport Photo Maker, everything stays private on your device:",
        ],
        bullets: [
          "Upload your portrait and click Auto Remove Background (runs locally via MediaPipe).",
          "Use Erase/Restore brushes if any hair or collar edge needs cleanup.",
          "Pick Pure White, Off White, or Light Blue as required by your country.",
          "Select your country preset (such as India 35×45 mm or USA 2×2 in) and align your face inside the oval guide.",
          "Export a single 300 DPI photo for online upload or a 4×6 / A4 print sheet for local photo printing.",
        ],
      },
    ],
  },
  {
    slug: "how-to-remove-image-background",
    title: "How to Remove an Image Background",
    description:
      "Isolate subjects and export clean transparent PNG cutouts locally in your browser with zero server uploads or watermarks.",
    category: "Editing",
    readTime: "3 min read",
    publishedAt: "2026-12-07",
    toolSlug: "background-remover",
    toolName: "Background Remover",
    sections: [
      {
        heading: "Why Local Background Removal Matters",
        paragraphs: [
          "Many online background removers upload your personal portraits or unreleased product photos to third-party servers and lock full-resolution downloads behind paywalls. IMVORA processes cutouts inside your own browser with zero uploads and no watermarks.",
        ],
      },
      {
        heading: "Steps for a Clean Cutout",
        paragraphs: [
          "Open the IMVORA Background Remover, upload your JPG or PNG, run background removal, and tune edge feathering if needed. Export as a transparent PNG for design tools, or pick a solid background color for clean e-commerce listings.",
        ],
      },
    ],
  },
  {
    slug: "how-to-add-watermark-to-images",
    title: "How to Add a Watermark to Images",
    description:
      "Protect photography, product previews, and shared documents with customizable text or transparent PNG logo watermarks.",
    category: "Branding",
    readTime: "3 min read",
    publishedAt: "2026-12-07",
    toolSlug: "image-watermark",
    toolName: "Image Watermark",
    sections: [
      {
        heading: "Choosing Between Corner Stamps and Diagonal Tiling",
        paragraphs: [
          "A subtle corner watermark (around 30%–45% opacity) brands social media posts without distracting viewers. For client proofs or confidential drafts, diagonal tiled watermarks prevent easy cropping.",
        ],
      },
      {
        heading: "How to Apply a Watermark Privately",
        paragraphs: [
          "Open the IMVORA Image Watermark tool, upload your photo, enter custom text or upload a transparent PNG logo, adjust opacity, rotation, and scale, and export your watermarked copy—your original file stays untouched.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-image-to-base64",
    title: "How to Convert an Image to Base64",
    description:
      "Encode PNG, JPG, SVG, or WebP assets into Base64 strings, Data URIs, HTML <img> tags, and CSS background rules in one click.",
    category: "Developer",
    readTime: "3 min read",
    publishedAt: "2026-12-07",
    toolSlug: "image-to-base64",
    toolName: "Image to Base64",
    sections: [
      {
        heading: "When to Use Base64 Data URIs",
        paragraphs: [
          "Base64 Data URIs embed small icons, logos, or inline badges directly inside HTML, CSS, or JSON payloads without requiring a separate image network request.",
        ],
      },
      {
        heading: "Generate Clean Snippets Locally",
        paragraphs: [
          "Drop your icon or image into the IMVORA Image to Base64 tool. It encodes the file locally via the browser FileReader API and lets you copy either the raw Base64 string or the full `data:image/...;base64,...` Data URI immediately.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

