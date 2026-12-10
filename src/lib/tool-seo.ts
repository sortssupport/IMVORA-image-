import type { ToolSlug } from "@/lib/tools";
import { GENERATOR_SEO_CONTENT, type GeneratorSlug } from "@/lib/generator-seo";

export interface ToolSeoContent {
  seoTitle: string;
  seoDescription: string;
  intro: string[];
  howToSteps: string[];
  supportedFormats: string;
  limitations: string;
  useCases: string[];
  faqs: { question: string; answer: string }[];
  /** Optional blog guide linked from the tool page. */
  relatedGuide?: { slug: string; title: string };
  /** Optional extra sections shown after "How to Use" (how it works, tips, …). */
  sections?: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
}

const IMAGE_TOOL_SEO_CONTENT: Record<Exclude<ToolSlug, GeneratorSlug>, ToolSeoContent> = {
  "image-compressor": {
    seoTitle: "Image Compressor – Compress JPG, PNG & WebP Online Free",
    seoDescription:
      "Compress images online without losing visible quality. Reduce JPG, PNG, WebP, and AVIF file sizes under 50KB, 100KB, 200KB, or 500KB locally in your browser.",
    intro: [
      "The IMVORA Image Compressor reduces photo and graphic file sizes directly inside your browser without uploading files to any server. Choose between Original byte-exact preservation, preset quality tiers (Best 95%, High 85%, Balanced 75%, Small File 50%), custom 1%–100% quality, or strict target file sizes such as Under 50 KB, Under 100 KB, Under 200 KB, and Under 500 KB.",
      "When you select a strict target size, IMVORA runs an adaptive Web Worker and OffscreenCanvas pipeline that binary-searches the highest quality that fits below your byte limit. If quality reduction alone cannot reach the target, it automatically downscales dimensions while preserving aspect ratio, then verifies the final output bytes before showing a result.",
    ],
    howToSteps: [
      "Upload one or more JPG, JPEG, PNG, WebP, or AVIF images using the dropzone.",
      "Select a quality preset (Original, Best, High, Balanced, Small File, or Custom) or pick a strict Target File Size like Under 50 KB or Under 100 KB.",
      "Optionally open Advanced Settings to switch output format, set a maximum width, or toggle transparency preservation.",
      "Click Compress My Images (or Keep Original / Verify) to process locally and jump directly to your results.",
      "Inspect the Before & After comparison with zoom, then click Download Compressed, Download Original, or Download All ZIP.",
    ],
    supportedFormats:
      "Inputs: JPG, JPEG, PNG, WebP, AVIF. Outputs: Original format, JPEG, WebP, PNG (lossless), and AVIF (in browsers with AVIF encoding support).",
    limitations:
      "PNG encoding via Canvas is lossless, so quality sliders do not shrink PNGs the way lossy JPEG/WebP do; for strict KB targets on PNG files, IMVORA automatically uses WebP (if transparent) or JPEG. Very small targets (such as 10 KB on a high-resolution photo) may require smaller pixel dimensions.",
    useCases: [
      "Shrinking passport photos and scanned documents under 50 KB or 100 KB for government and exam portals.",
      "Optimizing product photos and blog hero images for faster Core Web Vitals and LCP scores.",
      "Reducing email attachment sizes without noticeable blur or color banding.",
      "Batch-compressing multiple photos locally on sensitive or confidential projects.",
    ],
    faqs: [
      {
        question: "How does IMVORA compress an image to strictly under 50 KB?",
        answer:
          "IMVORA uses binary search on encoder quality first, and if the file is still 50,000 bytes or larger, it progressively reduces dimensions while keeping the aspect ratio locked until the actual generated blob is strictly below 50,000 bytes.",
      },
      {
        question: "Are my images uploaded to a server during compression?",
        answer:
          "No. All decoding, resizing, and encoding happens 100% locally in your browser using Web Workers, OffscreenCanvas, and HTML5 Canvas.",
      },
      {
        question: "Why does Original mode keep the exact same file size?",
        answer:
          "When Original is selected without resizing, format conversion, or a target size, IMVORA bypasses Canvas re-encoding completely and returns your exact original file bytes and metadata.",
      },
      {
        question: "Can I compare image quality before downloading?",
        answer:
          "Yes. Every compressed result includes a split-screen Before & After comparison modal with 100% to 300% zoom so you can inspect fine details before saving.",
      },
    ],
    relatedGuide: {
      slug: "how-to-compress-image-under-50kb",
      title: "How to Compress an Image to Under 50KB",
    },
  },
  "image-resizer": {
    seoTitle: "Online Image Resizer – Resize Photos by Pixels or Percentage",
    seoDescription:
      "Resize images online to exact width and height in pixels or percentage. Lock aspect ratio, batch resize multiple photos, and export JPG, PNG, or WebP privately.",
    intro: [
      "The IMVORA Image Resizer lets you scale single or multiple images to exact pixel dimensions or percentage ratios right in your browser. Whether you are preparing photos for an online application form, social media banner, or e-commerce catalog, you can lock the aspect ratio to prevent stretching or unlock it for custom dimensions.",
      "All resizing runs locally with high-quality bicubic smoothing on HTML5 Canvas, keeping your photos private on your device with no upload wait times.",
    ],
    howToSteps: [
      "Drop or browse one or more JPG, PNG, WebP, or AVIF images.",
      "Choose Resize by Pixels (Width × Height) or Percentage, and keep Aspect Ratio locked if you want proportional scaling.",
      "Select your preferred output format (Original, JPG, PNG, or WebP) and quality.",
      "Click Resize to process your batch and review dimensions and file sizes below.",
      "Download individual resized images or save the entire batch as a ZIP file.",
    ],
    supportedFormats:
      "Inputs: JPG, JPEG, PNG, WebP, AVIF, GIF, BMP. Outputs: JPG, PNG, WebP (and AVIF where supported).",
    limitations:
      "Maximum single dimension is capped at 10,000 pixels (up to 50 megapixels total) to keep browser memory stable. Upscaling small images significantly beyond their original resolution will not add new detail.",
    useCases: [
      "Resizing photos to 300×300, 600×600, or custom pixel dimensions for visa and job portals.",
      "Downscaling 4K camera photos to 1920px wide for faster website loading.",
      "Preparing consistent thumbnail sizes for online stores and portfolios.",
      "Batch-resizing event photos before sharing.",
    ],
    faqs: [
      {
        question: "Will resizing distort or stretch my photo?",
        answer:
          "No, as long as Keep Aspect Ratio is enabled, changing either width or height automatically calculates the matching dimension proportionally.",
      },
      {
        question: "Can I resize multiple images at once?",
        answer:
          "Yes. Upload multiple files, configure your target width or percentage once, and download all resized results together as a ZIP archive.",
      },
      {
        question: "Does resizing also reduce file size?",
        answer:
          "Yes. Reducing pixel dimensions lowers the total pixel count, which typically reduces file size dramatically. For an exact KB limit, pair resizing with the IMVORA Image Compressor.",
      },
      {
        question: "Are my photos sent to a cloud server?",
        answer:
          "No. Everything runs locally in your browser with zero uploads.",
      },
    ],
    relatedGuide: {
      slug: "how-to-resize-images-for-online-applications",
      title: "How to Resize Images for Online Applications",
    },
  },
  "image-cropper": {
    seoTitle: "Online Image Cropper – Free Photo Crop Tool with Aspect Presets",
    seoDescription:
      "Crop images online with freeform selection or locked aspect ratios (1:1, 4:3, 16:9, passport). Rotate, zoom, and export crisp PNG, JPG, or WebP locally.",
    intro: [
      "The IMVORA Image Cropper provides an interactive drag-and-resize crop box so you can frame any photograph cleanly before exporting. Switch between freeform cropping and standard aspect ratios such as 1:1 square, 4:3, 16:9, 3:2, and portrait ratios.",
      "Everything renders locally on your device using HTML5 Canvas, so high-resolution portraits, ID documents, and screenshots stay completely private.",
    ],
    howToSteps: [
      "Upload the image you want to crop.",
      "Pick a preset aspect ratio (Free, 1:1, 4:3, 16:9, 3:2, or portrait) or drag the crop handles manually.",
      "Adjust rotation or flip if needed, then preview the exact pixel dimensions of your crop.",
      "Select your output format (PNG, JPG, or WebP) and click Crop & Download.",
    ],
    supportedFormats:
      "Inputs: JPG, PNG, WebP, AVIF, GIF, BMP. Outputs: PNG, JPG, WebP.",
    limitations:
      "Cropping processes one image at a time for precise visual framing. Very large images may take a moment to render on low-memory mobile devices.",
    useCases: [
      "Cropping profile avatars and product thumbnails into clean 1:1 squares.",
      "Trimming unwanted edges from screenshots and scanned receipts.",
      "Preparing 16:9 widescreen thumbnails for YouTube and blog posts.",
      "Framing headshots before using the Passport Photo Maker.",
    ],
    faqs: [
      {
        question: "Does cropping reduce the quality of the kept area?",
        answer:
          "No. Cropping extracts the selected pixel region directly. Choosing PNG exports it losslessly, while JPG/WebP let you balance quality and file size.",
      },
      {
        question: "Can I crop a photo to passport proportions?",
        answer:
          "Yes, you can use a portrait aspect ratio here or open the dedicated IMVORA Passport Photo Maker for country-specific mm/DPI dimensions and printable A4/4×6 sheets.",
      },
      {
        question: "Are cropped images stored anywhere?",
        answer:
          "No. Cropping happens inside your browser memory and disappears as soon as you close or clear the page.",
      },
      {
        question: "Can I rotate an image before cropping?",
        answer:
          "Yes, use the rotation controls in the cropper workspace to straighten or orient your image before exporting.",
      },
    ],
    relatedGuide: {
      slug: "how-to-create-passport-size-photos-online",
      title: "How to Create Passport Size Photos Online",
    },
  },
  "jpg-to-png": {
    seoTitle: "JPG to PNG Converter Online – Free, Fast & Lossless",
    seoDescription:
      "Convert JPG and JPEG images to lossless PNG format online in your browser. Batch convert multiple files with zero uploads and instant ZIP download.",
    intro: [
      "The IMVORA JPG to PNG Converter turns JPEG photographs into lossless PNG files directly inside your browser. PNG preserves crisp edges and text without introducing new JPEG compression artifacts, making it ideal when you plan to edit graphics, add overlays, or upload to platforms requiring PNG.",
      "Because conversion runs client-side via Canvas, there are no upload limits, queues, or server storage.",
    ],
    howToSteps: [
      "Upload one or more JPG or JPEG files.",
      "Review the detected filenames and optional rename settings.",
      "Click Convert to PNG to encode all files locally in your browser.",
      "Download each PNG individually or click Download All ZIP for the whole batch.",
    ],
    supportedFormats:
      "Inputs: JPG, JPEG. Output: PNG (lossless RGBA).",
    limitations:
      "Converting a lossy JPG to lossless PNG prevents future re-compression loss, but it cannot restore detail already lost in the original JPG and will usually produce a larger file size.",
    useCases: [
      "Converting JPG logos or text screenshots to PNG before further editing.",
      "Meeting strict PNG-only upload requirements on design or submission portals.",
      "Preparing base images for transparent cutouts in the Background Remover.",
      "Batch-converting photo sets privately on your own machine.",
    ],
    faqs: [
      {
        question: "Why is the converted PNG larger than the original JPG?",
        answer:
          "JPG uses lossy compression, whereas PNG uses lossless compression that stores exact pixel values. That is normal whenever converting JPG to PNG.",
      },
      {
        question: "Does converting JPG to PNG add a transparent background?",
        answer:
          "No, a JPG has no transparency channel, so the PNG starts opaque. Use the IMVORA Background Remover if you want a transparent PNG.",
      },
      {
        question: "Can I batch convert multiple JPG files?",
        answer:
          "Yes. Upload as many JPG files as your device memory allows and download them all in one ZIP file.",
      },
      {
        question: "Is my data kept private?",
        answer:
          "Yes. Zero files leave your device; all encoding happens locally in your browser.",
      },
    ],
    relatedGuide: {
      slug: "jpg-vs-png-difference",
      title: "JPG vs PNG: What Is the Difference?",
    },
  },
  "png-to-jpg": {
    seoTitle: "PNG to JPG Converter Online – Reduce Size & Fill Background",
    seoDescription:
      "Convert PNG images to lightweight JPG files online. Customize background fill color for transparent PNGs, adjust JPEG quality, and download instantly.",
    intro: [
      "The IMVORA PNG to JPG Converter transforms heavy PNG files into compact, universally compatible JPEG images. Since JPEG does not support alpha transparency, you can choose a clean background fill color (defaulting to pure white) and pick your preferred JPEG quality level.",
      "All conversion runs locally in your browser, often shrinking large screenshots and product PNGs by 60%–85% with zero server uploads.",
    ],
    howToSteps: [
      "Drop or select one or more PNG files.",
      "Choose your JPEG quality slider (e.g., 85%–92% for crisp photos) and select a background fill color for transparent areas.",
      "Click Convert to JPG to process all images locally.",
      "Download your converted JPG files individually or as a ZIP archive.",
    ],
    supportedFormats:
      "Inputs: PNG (including transparent RGBA PNGs). Output: JPG / JPEG.",
    limitations:
      "JPEG is a lossy, opaque format—alpha transparency is flattened onto your chosen background fill color and cannot be recovered from the exported JPG.",
    useCases: [
      "Converting large PNG screenshots into compact JPGs for email or web forms.",
      "Flattening transparent PNG product cutouts onto a clean white background.",
      "Meeting JPG-only upload requirements on government, banking, or job portals.",
      "Speeding up web pages by replacing oversized photographic PNGs with JPGs.",
    ],
    faqs: [
      {
        question: "What happens to transparent areas when converting PNG to JPG?",
        answer:
          "Because JPG does not support transparency, transparent pixels are filled with your selected background color (pure white by default).",
      },
      {
        question: "What quality setting should I use for PNG to JPG?",
        answer:
          "85% to 90% gives near-original sharpness at a fraction of the PNG file size. Use 75% if you want smaller files.",
      },
      {
        question: "Can I convert multiple PNG files together?",
        answer:
          "Yes. Batch-convert multiple PNGs in one click and download them as a single ZIP.",
      },
      {
        question: "Are my PNG files uploaded anywhere?",
        answer:
          "No. Everything is processed locally on your device.",
      },
    ],
    relatedGuide: {
      slug: "how-to-convert-png-to-jpg",
      title: "How to Convert PNG to JPG",
    },
  },
  "webp-converter": {
    seoTitle: "WebP Converter Online – Convert JPG & PNG to WebP or Back",
    seoDescription:
      "Convert JPG, PNG, and AVIF images to modern WebP format—or convert WebP back to JPG or PNG—100% locally in your browser.",
    intro: [
      "WebP delivers significantly smaller file sizes than traditional JPG and PNG while supporting both lossy/lossless compression and alpha transparency. The IMVORA WebP Converter works in both directions: convert JPG/PNG into WebP for faster websites, or convert downloaded WebP files into JPG or PNG for older apps.",
      "Conversion happens completely on your device via browser Canvas APIs, keeping your images private and fast.",
    ],
    howToSteps: [
      "Upload JPG, PNG, WebP, or AVIF images.",
      "Select your target output format (WebP, JPG, or PNG) and adjust the quality slider.",
      "Click Convert to encode the batch locally.",
      "Compare the before/after file sizes and download individually or as a ZIP.",
    ],
    supportedFormats:
      "Inputs: JPG, PNG, WebP, AVIF. Outputs: WebP, JPG, PNG.",
    limitations:
      "Transparency is preserved when converting PNG to WebP or WebP to PNG, but flattened to a solid background when exporting to JPG.",
    useCases: [
      "Converting website hero images and blog graphics to WebP to improve Core Web Vitals.",
      "Converting downloaded .webp images back to JPG or PNG for desktop editors or forms.",
      "Keeping transparent logos lightweight by converting PNGs to transparent WebP.",
      "Batch-optimizing e-commerce product galleries.",
    ],
    faqs: [
      {
        question: "Is WebP supported by all modern browsers?",
        answer:
          "Yes. Chrome, Edge, Firefox, Safari, and Android/iOS browsers all support WebP natively.",
      },
      {
        question: "Does WebP preserve PNG transparency?",
        answer:
          "Yes. Converting a transparent PNG to WebP keeps the transparent background intact at a much smaller file size.",
      },
      {
        question: "Can I convert WebP back to JPG or PNG?",
        answer:
          "Yes. Choose JPG or PNG as the output format to convert any WebP file back into a classic format.",
      },
      {
        question: "Are files uploaded to a server?",
        answer:
          "No. All conversions run locally in your browser.",
      },
    ],
    relatedGuide: {
      slug: "how-to-convert-images-to-webp",
      title: "How to Convert Images to WebP",
    },
  },
  "avif-converter": {
    seoTitle: "AVIF Converter Online – Convert AVIF to JPG/PNG or Encode AVIF",
    seoDescription:
      "Convert AVIF images to JPG, PNG, or WebP—or encode photos into next-gen AVIF format—locally in your browser using native codecs and WebAssembly.",
    intro: [
      "AVIF is a next-generation image format offering even tighter compression than WebP and JPEG, though many desktop apps and upload forms still do not accept .avif files. The IMVORA AVIF Converter decodes AVIF reliably (using native browser decoding plus a built-in WebAssembly fallback) so you can convert AVIF to JPG, PNG, or WebP—or encode images into AVIF where supported.",
      "All decoding and encoding happens inside your browser with zero server uploads.",
    ],
    howToSteps: [
      "Upload AVIF, JPG, PNG, or WebP files.",
      "Choose your target output format (JPG, PNG, WebP, or AVIF) and quality setting.",
      "Click Convert to process locally in your browser.",
      "Download your converted files individually or as a ZIP archive.",
    ],
    supportedFormats:
      "Inputs: AVIF (native + WASM fallback), JPG, PNG, WebP. Outputs: JPG, PNG, WebP, and AVIF (when browser encoding is available).",
    limitations:
      "While decoding AVIF works everywhere thanks to the built-in WASM decoder, encoding *into* AVIF depends on your browser's native Canvas AVIF encoder (supported in modern Chrome, Edge, and Firefox).",
    useCases: [
      "Converting downloaded .avif web images into standard JPG or PNG files.",
      "Encoding high-efficiency AVIF assets for modern web performance.",
      "Opening AVIF photos in browsers or tools that lack native AVIF support.",
      "Batch-converting mixed image folders locally.",
    ],
    faqs: [
      {
        question: "Why can I decode AVIF even if my browser doesn't support AVIF encoding?",
        answer:
          "IMVORA includes a local WebAssembly (WASM) AVIF decoder fallback so you can always convert AVIF to JPG, PNG, or WebP even on older browser builds.",
      },
      {
        question: "Is AVIF smaller than WebP and JPG?",
        answer:
          "Usually yes—AVIF often achieves 20%–50% smaller file sizes than JPEG at comparable visual quality.",
      },
      {
        question: "Does IMVORA upload my AVIF files?",
        answer:
          "No. Both native and WASM processing run 100% locally on your device.",
      },
      {
        question: "Does AVIF support transparency?",
        answer:
          "Yes, AVIF supports alpha transparency, which is preserved if you convert AVIF to PNG or WebP.",
      },
    ],
    relatedGuide: {
      slug: "how-to-convert-images-to-webp",
      title: "How to Convert Images to WebP",
    },
  },
  "image-to-base64": {
    seoTitle: "Image to Base64 Converter Online – Generate Data URIs & CSS",
    seoDescription:
      "Convert JPG, PNG, WebP, GIF, and SVG images into clean Base64 strings, Data URIs, HTML <img> tags, or CSS background snippets locally in your browser.",
    intro: [
      "The IMVORA Image to Base64 Converter encodes any image file into a ready-to-use Base64 string and Data URI (`data:image/...;base64,...`) instantly inside your browser. Developers and designers can copy raw Base64, full Data URIs, HTML `<img>` snippets, or CSS `background-image` rules in one click.",
      "Reading happens via the browser FileReader API with zero network transmission.",
    ],
    howToSteps: [
      "Upload one or more JPG, PNG, WebP, SVG, or GIF images.",
      "Wait a fraction of a second for automatic local Base64 encoding.",
      "Inspect the preview, MIME type, and encoded character length.",
      "Click Copy Base64, Copy Data URL, or copy the HTML/CSS snippet.",
    ],
    supportedFormats:
      "Inputs: PNG, JPG, JPEG, WebP, GIF, SVG, AVIF, ICO. Outputs: Raw Base64 text, Data URI, HTML & CSS snippets.",
    limitations:
      "Base64 encoding increases payload size by roughly 33% compared to binary image files, so it is best suited for small icons, inline email assets, or JSON payloads rather than large hero photos.",
    useCases: [
      "Embedding small icons or logos directly inside HTML emails or single-file templates.",
      "Testing API payloads that require Base64-encoded image strings.",
      "Inlining tiny UI assets in CSS without extra HTTP requests.",
      "Inspecting Data URIs safely offline or on private assets.",
    ],
    faqs: [
      {
        question: "What is the difference between Raw Base64 and a Data URL?",
        answer:
          "Raw Base64 is only the encoded character string, while a Data URL adds the `data:image/png;base64,` prefix so browsers can render it directly in `src` or `url()`.",
      },
      {
        question: "Why is the Base64 string larger than the original image file?",
        answer:
          "Base64 represents 3 binary bytes using 4 ASCII characters, which adds approximately 33% overhead.",
      },
      {
        question: "Should I Base64-encode large photos on a website?",
        answer:
          "Usually no—for large photos, compress them to WebP or JPG instead so browsers can cache them separately.",
      },
      {
        question: "Are my images uploaded to generate Base64?",
        answer:
          "No. Browser FileReader reads the file locally on your device.",
      },
    ],
    relatedGuide: {
      slug: "how-to-convert-image-to-base64",
      title: "How to Convert an Image to Base64",
    },
  },
  "background-remover": {
    seoTitle: "Free Background Remover Online – Transparent PNG Maker",
    seoDescription:
      "Remove image backgrounds locally in your browser with zero uploads. Clean cutouts with solid color replacement, blur, or transparent PNG export.",
    intro: [
      "The IMVORA Background Remover isolates foreground subjects and removes backgrounds directly on your device—no cloud upload, no watermark, and no signup. Export your cutout as a transparent PNG or immediately place it onto a clean solid color background.",
      "Fine-tune edges with feathering/threshold controls and preview against a checkerboard before downloading.",
    ],
    howToSteps: [
      "Upload a portrait, product photo, or graphic.",
      "Run automatic background removal or adjust edge sensitivity.",
      "Choose Transparent PNG or select a solid replacement background color.",
      "Download your finished cutout as a crisp PNG.",
    ],
    supportedFormats:
      "Inputs: JPG, PNG, WebP. Output: PNG (with alpha transparency or solid fill).",
    limitations:
      "Complex, low-contrast backgrounds that blend closely with hair or clothing may require minor edge adjustments. For passport-specific sizing and touch-up brushes, use the IMVORA Passport Photo Maker.",
    useCases: [
      "Creating transparent product cutouts for e-commerce listings.",
      "Removing cluttered room backgrounds from profile headshots.",
      "Preparing sticker or graphic assets with clean transparent edges.",
      "Isolating subjects for presentations and thumbnails.",
    ],
    faqs: [
      {
        question: "Does the Background Remover add any watermark?",
        answer:
          "No. Every export is completely free and watermark-free.",
      },
      {
        question: "Are my photos sent to an external AI server?",
        answer:
          "No. Processing runs locally in your browser so private portraits and business assets stay on your device.",
      },
      {
        question: "Which format should I download for a transparent background?",
        answer:
          "Download as PNG, which preserves the alpha transparency channel cleanly.",
      },
      {
        question: "Can I also use this for passport photos?",
        answer:
          "Yes, or open the IMVORA Passport Photo Maker, which combines local MediaPipe portrait segmentation with manual erase/restore brushes and official country size presets.",
      },
    ],
    relatedGuide: {
      slug: "how-to-remove-image-background",
      title: "How to Remove an Image Background",
    },
  },
  "image-watermark": {
    seoTitle: "Add Watermark to Photos Online Free – Text or Logo, Batch",
    seoDescription:
      "Add a text or logo watermark to one photo or a whole batch. Set opacity, rotation, position or a tiled pattern, then download PNG, JPG, WebP or a ZIP.",
    intro: [
      "A watermark tells people who made an image and makes it harder to reuse without permission. Photographers put one on client proofs, sellers stamp their shop name on product photos, and businesses mark documents as DRAFT or CONFIDENTIAL before sharing them.",
      "The IMVORA Image Watermark tool lets you add either a line of text or your own logo. You choose the font, size, weight and colour for text, or the size of a logo image, then set opacity, rotation and position: any corner, an edge, the centre, an exact X/Y point, or a repeating pattern across the whole picture that is much harder to crop out. The preview updates as you change each setting.",
      "You can load several photos at once and the same watermark is applied to all of them, then download them one by one or together as a ZIP. Everything is drawn on an HTML canvas inside your browser, so your unwatermarked originals are never uploaded, which matters when the whole point is protecting them.",
    ],
    howToSteps: [
      "Upload one photo, or several to watermark them in one go.",
      "Choose Text or Logo. For text, type your name or © notice and pick the font, size, weight and colour. For a logo, upload a transparent PNG and set its size.",
      "Set the opacity and rotation, then pick a position, or turn on the repeating pattern to cover the whole image.",
      "Check the live preview, and click through your photos to see the watermark on each one.",
      "Choose PNG, JPG or WebP and the quality, then download a single image or all of them as a ZIP.",
    ],
    sections: [
      {
        heading: "How the watermark is applied",
        bullets: [
          "Your photo is drawn onto a canvas at its full original resolution, so the output is not downscaled.",
          "The text or logo is drawn on top with the opacity and rotation you chose. A logo is sized as a percentage of the photo width, so it looks the same on every photo in a batch; text is sized in pixels, so check the preview of each photo if their resolutions differ a lot.",
          "With the repeating pattern on, the mark is tiled diagonally across the whole image instead of in one spot.",
          "The result is encoded as a new PNG, JPG or WebP file. Your original file is not changed.",
        ],
      },
      {
        heading: "Tips for an effective watermark",
        bullets: [
          "Use 25–50% opacity: visible enough to credit you, light enough not to spoil the photo.",
          "A corner mark is easy to crop away. To protect proofs, put it over the subject or use the repeating pattern.",
          "White text with a lower opacity reads well on most photos; use dark text on bright, light backgrounds.",
          "For logos, use a PNG with a transparent background so only the logo shows, not a white box.",
          "Export as JPG for photos you will post online, and PNG when you need the sharpest edges on text.",
        ],
      },
    ],
    supportedFormats:
      "Photos: JPG, PNG and WebP. Logos: transparent PNG works best (JPG, WebP and SVG also load). Output: PNG, JPG or WebP with adjustable quality, single files or a ZIP.",
    limitations:
      "A watermark discourages reuse but cannot make copying impossible; a determined person can still edit an image. Keep your unwatermarked originals safe. The watermark is baked into the exported copy and cannot be removed from it later.",
    useCases: [
      "Copyright marks on portfolio photography and client proofs",
      "Shop name or logo on product photos for marketplaces and social media",
      "DRAFT, SAMPLE or CONFIDENTIAL stamps across document scans",
      "A subtle corner logo on tutorials, screenshots and infographics",
    ],
    faqs: [
      {
        question: "How do I add a watermark to a photo for free?",
        answer:
          "Upload the photo, type your text or upload a logo, adjust opacity and position, and download. There is no sign-up, no IMVORA mark added, and no limit on how many photos you watermark.",
      },
      {
        question: "Can I add a transparent logo instead of text?",
        answer:
          "Yes. Switch to Logo mode and upload a PNG with a transparent background. You can set its size, opacity, rotation and position just like text.",
      },
      {
        question: "Can I watermark many photos at once?",
        answer:
          "Yes. Add several photos and the same watermark is applied to each one. Download them individually or all together as a ZIP file.",
      },
      {
        question: "What opacity is best for a watermark?",
        answer:
          "Between 25% and 50% keeps your mark visible without spoiling the photo. For client proofs you want protected, go higher or use the repeating pattern.",
      },
      {
        question: "Can I cover the whole image with a repeating watermark?",
        answer:
          "Yes. Turn on the repeating pattern and the text or logo is tiled across the entire image at the rotation you set, which is much harder to crop out than a corner mark.",
      },
      {
        question: "Does adding a watermark reduce image quality?",
        answer:
          "No. The photo keeps its original resolution. Choose PNG for lossless output, or JPG/WebP at a high quality setting for a smaller file.",
      },
      {
        question: "Are my original photos uploaded?",
        answer:
          "No. The watermark is drawn in your browser and nothing is sent to a server, so your unwatermarked originals stay on your device.",
      },
    ],
    relatedGuide: {
      slug: "how-to-add-watermark-to-images",
      title: "How to Add a Watermark to Images",
    },
  },
  "passport-photo-maker": {
    seoTitle: "Passport Photo Maker Online – India, USA, UK & A4 Print Sheet",
    seoDescription:
      "Make official-size passport and ID photos online: auto background removal, white or blue backgrounds, presets for India, USA, UK & more, and print sheets.",
    intro: [
      "The IMVORA Passport Photo Maker is a complete browser-based studio for passport, visa, PAN, and ID card photos. Start with any portrait, automatically remove the background locally using MediaPipe segmentation, refine hair or shoulders with manual Erase and Restore brushes, and pick compliant background colors like Pure White or Light Blue.",
      "Choose country-specific presets (India, USA, UK, Canada, Australia, UAE, European Union) at 300 DPI, align your face inside the oval guide, and download either a single passport photo or a ready-to-print 4×6 or A4 sheet.",
    ],
    howToSteps: [
      "Upload a clear front-facing portrait photo.",
      "Click Auto Remove Background and optionally touch up edges with Erase/Restore brushes.",
      "Select a clean background color (Pure White, Off White, Light Blue, Cream, or custom) and adjust brightness or edge blending.",
      "Choose your country preset (such as India 35×45 mm or USA 2×2 in) and center your face inside the oval guide.",
      "Download a single high-resolution photo or switch to 4×6 / A4 Sheet to download a printable grid.",
    ],
    supportedFormats:
      "Inputs: JPG, PNG, WebP. Outputs: Single PNG/JPG passport photo, transparent cutout PNG, and printable 4×6 or A4 sheets.",
    limitations:
      "Preset dimensions follow general government guidelines, but official portals may occasionally update rules—always verify your target authority's latest size and KB limits. If a portal requires under 50 KB, run the exported single photo through the IMVORA Image Compressor.",
    useCases: [
      "Creating 35×45 mm passport photos for India, UK, EU, Australia, and UAE.",
      "Preparing 2×2 inch (51×51 mm) photos for US passports and visas.",
      "Generating multi-photo 4×6 inch or A4 sheets for inexpensive local printing.",
      "Replacing messy home backgrounds with pure white privately at home.",
    ],
    faqs: [
      {
        question: "Does the Passport Photo Maker remove backgrounds automatically?",
        answer:
          "Yes. It runs local MediaPipe portrait segmentation in your browser and provides Undo/Redo plus manual Erase and Restore brushes for fine hair or collar touch-ups.",
      },
      {
        question: "Are my personal portrait photos uploaded to any server?",
        answer:
          "No. Both background segmentation and sheet generation run 100% locally in your browser.",
      },
      {
        question: "Can I print multiple passport photos on one A4 or 4×6 page?",
        answer:
          "Yes. Switch to the 4×6 Sheet or A4 Sheet tab to generate a print-ready grid with cut spacing.",
      },
      {
        question: "How do I reduce my passport photo below 50 KB for an exam form?",
        answer:
          "Export your single passport photo, then open the IMVORA Image Compressor and select the Under 50 KB preset.",
      },
    ],
    relatedGuide: {
      slug: "how-to-create-passport-size-photos-online",
      title: "How to Create Passport Size Photos Online",
    },
  },
  "watermark-remover": {
    seoTitle: "Watermark Remover Online – Clean Date Stamps & Text Marks",
    seoDescription:
      "Remove unwanted date stamps, small logos, blemishes, or text marks from your photos locally in your browser using brush inpainting.",
    intro: [
      "The IMVORA Watermark Remover lets you paint over unwanted date stamps, small text overlays, dust spots, or distracting marks on images you own or have permission to edit. Using client-side pixel inpainting, it blends surrounding textures smoothly into the painted mask.",
      "Everything runs locally inside your browser with Undo/Redo support and zero file uploads.",
    ],
    howToSteps: [
      "Upload the photo containing a date stamp, blemish, or mark.",
      "Adjust the brush size and paint carefully over the area you want to clean.",
      "Click Remove Mark / Process to run local inpainting reconstruction.",
      "Compare before/after and download the cleaned image.",
    ],
    supportedFormats:
      "Inputs: JPG, PNG, WebP. Outputs: PNG, JPG, WebP.",
    limitations:
      "Browser-based inpainting works best on small-to-medium marks (like camera date stamps, powerlines, or corner text) over consistent backgrounds. Large watermarks covering complex faces or detailed patterns cannot be reconstructed perfectly.",
    useCases: [
      "Cleaning old camera date/time stamps from family photographs.",
      "Removing dust specks, sensor spots, or minor blemishes.",
      "Erasing stray objects or labels from personal product shots.",
      "Retouching screenshots before sharing.",
    ],
    faqs: [
      {
        question: "How does browser watermark removal work?",
        answer:
          "You paint a mask over the unwanted mark, and IMVORA's local inpainting algorithm fills the masked pixels by sampling and blending neighboring image textures.",
      },
      {
        question: "What works best for clean results?",
        answer:
          "Keep the brush tight around the mark rather than painting huge regions—smaller masks produce cleaner, sharper blends.",
      },
      {
        question: "Can I undo a brush stroke?",
        answer:
          "Yes, use Undo or Clear Mask before processing, and compare the result before downloading.",
      },
      {
        question: "Are my photos uploaded anywhere?",
        answer:
          "No. All brush masking and inpainting run locally in your browser.",
      },
    ],
    relatedGuide: {
      slug: "how-to-add-watermark-to-images",
      title: "How to Add a Watermark to Images",
    },
  },
};

export const TOOL_SEO_CONTENT: Record<ToolSlug, ToolSeoContent> = {
  ...IMAGE_TOOL_SEO_CONTENT,
  ...GENERATOR_SEO_CONTENT,
};
