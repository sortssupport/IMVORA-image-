/**
 * Size-specific compressor landing pages (e.g. /compress-image-to-50kb).
 * Each page runs the real Image Compressor preset to its target size and carries
 * its own copy, written for the problems people actually hit at that size, so the
 * pages are not near-duplicates of each other or of /image-compressor.
 *
 * The "what fits" figures were measured by encoding real photos (3:4 portrait crops
 * with camera-like grain) as JPEG at quality 75–85 and finding the largest width that
 * stays under the target. They are typical ranges, not guarantees.
 */

export type CompressLandingSlug =
  | "compress-image-to-20kb"
  | "compress-image-to-50kb"
  | "compress-image-to-100kb"
  | "compress-image-to-200kb";

export interface CompressLandingPage {
  slug: CompressLandingSlug;
  targetKb: number;
  /** Short label for links, e.g. "Compress to 20KB". */
  label: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  subheading: string;
  /** Heading for the intro block. */
  introHeading: string;
  intro: string[];
  /** How to use the tool on this page, step by step. */
  steps: string[];
  /** What the compressor does with a typical image at this size. */
  howItWorks: string[];
  /** Typical results at this size. */
  whatFits: { item: string; result: string }[];
  formats: string[];
  tips: string[];
  limitations: string[];
  useCases: string[];
  faqs: { question: string; answer: string }[];
  guides: { href: string; label: string }[];
}

export const COMPRESS_LANDING_PAGES: CompressLandingPage[] = [
  {
    slug: "compress-image-to-20kb",
    targetKb: 20,
    label: "Compress to 20KB",
    seoTitle: "Compress Image to 20KB Online Free – Photo & Signature",
    seoDescription:
      "Compress a photo or signature to under 20KB (20,000 bytes) for exam and job forms. Free, runs in your browser, shows the exact final size before download.",
    h1: "Compress Image to 20KB",
    subheading: "Shrink photos and signatures to under 20 KB for strict online forms, free and in your browser.",
    introHeading: "Why 20 KB is the hardest limit to hit",
    intro: [
      "20 KB is the strictest upload limit most people will meet. Recruitment, exam and scholarship portals often ask for a scanned signature or a small photograph at or below 20 KB, sometimes with a minimum of 10 KB as well. A photo straight from a phone camera is usually 2–5 MB, which is 100 to 250 times too large, so a quality slider on its own is rarely enough.",
      "At this size the picture has to get smaller in pixels as well as in quality. That is not a defect: a portal that wants 20 KB will show your photo or signature at a few hundred pixels at most, and a 300 × 400 pixel JPG still looks clean at that size. What matters is reducing the dimensions without stretching the image and without dropping quality further than necessary.",
      "This page opens the IMVORA compressor already set to a 20 KB target (20,000 bytes). It tries the best quality at full size first, then scales down step by step until the file fits, and tells you the exact final size. Your image never leaves your device.",
    ],
    steps: [
      "Crop the photo to just the face and shoulders, or the signature to just the ink, with the Image Cropper. This is the single biggest improvement at 20 KB.",
      "Upload the cropped JPG, PNG, WebP or AVIF file into the compressor above.",
      "Check the Target File Size step: Custom Size is preselected with 20 KB.",
      "Press Compress. On a typical phone photo this takes a few seconds.",
      "Read the result card. A green badge means the file is under 20,000 bytes; it also shows the new pixel dimensions.",
      "Download the file and upload it to your form.",
    ],
    howItWorks: [
      "The compressor first encodes the image at its full size with the highest quality, and stops there if it already fits. Phone photos almost never do at 20 KB.",
      "It then searches for the best quality setting that fits, between a high ceiling and a low floor, so it does not over-compress.",
      "If even the lowest acceptable quality is too large, it estimates how much smaller the picture must be, shrinks it (keeping the aspect ratio), and searches again. At 20 KB this step usually runs two or three times.",
      "Each candidate is measured as a real file. A result is only marked as a success when it is strictly under 20,000 bytes.",
      "If the target cannot be reached even at 64 pixels, the tool says so and shows the smallest size it achieved instead of pretending.",
    ],
    whatFits: [
      { item: "Detailed portrait photo (3:4)", result: "about 250–600 px wide" },
      { item: "Portrait on a plain background", result: "about 500–800 px wide" },
      { item: "Signature on white paper", result: "usually 600 px wide or more" },
      { item: "Full-page document scan", result: "too small to stay readable; use 100 KB if allowed" },
    ],
    formats: [
      "JPG is the right choice for photos at 20 KB and is accepted by almost every portal.",
      "PNG is lossless, so a photo saved as PNG almost never fits in 20 KB. IMVORA converts PNG to JPG (or to WebP if the image has transparency) when it must to reach the target.",
      "Many government and exam portals accept only JPG or JPEG. If yours does, set Output Format to JPEG under Advanced Settings so a transparent PNG is not turned into WebP.",
    ],
    tips: [
      "Photograph signatures on plain white paper in daylight. Shadows and paper texture use up bytes without adding anything readable.",
      "Make the signature bold: sign with a dark pen or marker so it survives the heavy compression.",
      "If the form gives pixel dimensions as well (for example 140 × 60 for a signature), use the Image Resizer to set them first, then compress.",
      "Do not compress an already-compressed file again and again; start from the original each time.",
    ],
    limitations: [
      "A full-resolution photo cannot stay full-resolution at 20 KB. Expect the dimensions to shrink.",
      "Some portals also set a minimum, often 10 KB. Check the final size shown in the result card, and if it is too small, use Custom Size with a slightly higher value such as 19 KB.",
      "Results depend on the photo: busy backgrounds and low light need more bytes than a plain, well-lit image.",
    ],
    useCases: [
      "Signature uploads for exam, recruitment and university application forms",
      "Small passport-style photos for government portals with a 20 KB limit",
      "Thumbnails and avatars where every kilobyte counts",
    ],
    faqs: [
      {
        question: "How do I reduce a 2 MB photo to under 20KB?",
        answer:
          "Crop it to the face, then upload it here with the 20 KB target selected and press Compress. The tool lowers quality and, because 2 MB is 100 times the limit, also reduces the pixel dimensions until the file is under 20,000 bytes.",
      },
      {
        question: "Can I compress a signature to 20KB?",
        answer:
          "Yes, and signatures are the easiest images to get under 20 KB. A dark signature on white paper has very little detail, so it usually fits at 600 pixels wide or more and stays sharp.",
      },
      {
        question: "Will a 20KB photo look blurry?",
        answer:
          "Not at the size portals display it. A 300 × 400 pixel portrait looks clean on screen and on most printed admit cards. It only looks soft if you try to view it full-screen.",
      },
      {
        question: "My form says 10KB to 20KB. How do I stay above 10KB?",
        answer:
          "Use Custom Size with a value such as 19 KB. The compressor keeps as much quality as fits, so the result is usually close to the limit, well above 10 KB. The result card shows the exact size to confirm.",
      },
      {
        question: "Is 20KB measured as 20,000 or 20,480 bytes?",
        answer:
          "IMVORA targets 20,000 bytes, the stricter reading, so the file also passes portals that count 1 KB as 1,024 bytes.",
      },
      {
        question: "Why did I get a WebP file instead of JPG?",
        answer:
          "Your original was probably a PNG with transparency, which JPG cannot store. Choose JPEG under Advanced Settings → Output Format to always get a JPG.",
      },
      {
        question: "Is my photo or signature uploaded?",
        answer:
          "No. Compression runs entirely in your browser, so the file never leaves your device and nothing is stored.",
      },
    ],
    guides: [
      { href: "/blog/how-to-resize-images-for-online-applications", label: "How to resize images for online applications" },
      { href: "/blog/how-to-compress-image-under-50kb", label: "How to compress an image to under 50KB" },
    ],
  },
  {
    slug: "compress-image-to-50kb",
    targetKb: 50,
    label: "Compress to 50KB",
    seoTitle: "Compress Image to 50KB Online Free – JPG for Forms",
    seoDescription:
      "Reduce any photo to under 50KB for exam, job and passport forms. Keeps the face sharp, shows the exact size before download, and runs privately in your browser.",
    h1: "Compress Image to 50KB",
    subheading: "Get photos under 50 KB for application forms and portals, without uploading them anywhere.",
    introHeading: "The most common upload limit on application forms",
    intro: [
      "50 KB is the limit you will see most often on online application forms. Exam boards, recruitment portals, banks and passport and visa services use it because it is small enough to store millions of photos yet large enough to keep a face clearly recognisable.",
      "The difference from 20 KB is that most photos can reach 50 KB at a comfortable size. In our tests on real photos, a 3:4 portrait typically fits under 50 KB at around 450–1,000 pixels wide at good JPEG quality, which is more than any form displays. You rarely need to think about pixels at all; you just need a file that is reliably under the limit, not 51 KB and rejected.",
      "This page opens the compressor with Under 50 KB already selected. Drop in your photo, press Compress, and it finds the highest quality that fits under 50,000 bytes, reducing the dimensions only if quality alone is not enough. The result card shows the exact size, so you know before you upload that the portal will accept it.",
    ],
    steps: [
      "If the form needs a passport-style photo, make it first with the Passport Photo Maker (white background, correct crop).",
      "Upload the photo into the compressor above. You can add several at once.",
      "Check that Target File Size shows Under 50 KB (preselected on this page).",
      "Press Compress and wait a few seconds.",
      "Look for the green badge confirming the file is under 50 KB, and use Before & After with zoom to check the face is sharp.",
      "Download the image, or all images as one ZIP.",
    ],
    howItWorks: [
      "The image is first tried at its full size with high quality. Small or simple images may already fit.",
      "If not, the compressor searches for the highest quality that fits under 50,000 bytes. For most phone portraits this alone, or with one small resize, is enough.",
      "Very large photos, such as 48-megapixel camera files, are scaled down step by step, always keeping the aspect ratio so faces are never stretched.",
      "The final file is measured in bytes. It is only marked as a success when it is strictly below 50,000 bytes.",
    ],
    whatFits: [
      { item: "Detailed portrait photo (3:4)", result: "about 450–1,000 px wide" },
      { item: "Passport photo on a white background", result: "full size for most presets" },
      { item: "Signature on white paper", result: "full size in almost all cases" },
      { item: "One-page document scan", result: "readable at about 800–1,000 px wide" },
    ],
    formats: [
      "JPG is the safest format for forms and the one most portals require. The compressor keeps JPG uploads as JPG.",
      "PNG photos are converted to JPG, or to WebP when they contain transparency, because lossless PNG rarely fits a photo in 50 KB.",
      "If the portal lists only JPG or JPEG, set Output Format to JPEG under Advanced Settings before compressing.",
      "IMVORA accepts JPG, PNG, WebP and AVIF. iPhone HEIC photos need to be exported or shared as JPG first (or set Camera → Formats → Most Compatible).",
    ],
    tips: [
      "Upload the original photo, not a screenshot of it; screenshots add borders and screen noise that waste bytes.",
      "A plain, evenly lit background compresses much better than a busy one and is what most forms ask for anyway.",
      "If a form asks for both a size limit and pixel dimensions (for example 200 × 230), set the dimensions with the Image Resizer first.",
      "Compress several applicants' photos at once and download a single ZIP.",
    ],
    limitations: [
      "The compressor reduces file size; it does not check a form's other rules such as background colour, face position or date on the photo.",
      "If a portal also sets a minimum size (for example 20 KB), confirm the final size in the result card.",
      "Images with a lot of fine texture, like foliage or fabric, may need to be scaled down more than a plain portrait.",
    ],
    useCases: [
      "Photos for competitive exam, recruitment and university applications",
      "ID and passport-style photos for online services and KYC",
      "Scanned certificates or ID cards where the portal limit is 50 KB",
    ],
    faqs: [
      {
        question: "How do I reduce a photo from several MB to under 50KB?",
        answer:
          "Upload it here and press Compress. The 50 KB target is already selected. IMVORA lowers the encoding quality first and, only if needed, the pixel dimensions, until the file is under 50,000 bytes. It takes a few seconds in your browser.",
      },
      {
        question: "Does compressing to 50KB change the photo dimensions?",
        answer:
          "Only when quality reduction alone is not enough, which is common for 12-megapixel or larger phone photos. The aspect ratio is always kept, so the photo is never stretched.",
      },
      {
        question: "Will my passport photo still be accepted after compression?",
        answer:
          "Compression keeps the crop, background and proportions exactly as they were, so a compliant photo stays compliant. It only reduces the file size.",
      },
      {
        question: "Can I compress several photos to 50KB at once?",
        answer:
          "Yes. Add multiple images and each one is compressed to the 50 KB target. Download them individually or together as a ZIP file.",
      },
      {
        question: "Is the 50KB limit in KB or KiB?",
        answer:
          "IMVORA targets 50,000 bytes, the stricter of the two, so the file also passes portals that count 1 KB as 1,024 bytes (51,200 bytes).",
      },
      {
        question: "The portal still says my file is too large. Why?",
        answer:
          "Check that you uploaded the downloaded compressed file, not the original. Both are usually in your Downloads or gallery; the compressed one ends in \"-compressed\" in its file name.",
      },
    ],
    guides: [
      { href: "/blog/how-to-compress-image-under-50kb", label: "How to compress an image to under 50KB" },
      { href: "/blog/how-to-create-passport-size-photos-online", label: "How to create passport size photos online" },
    ],
  },
  {
    slug: "compress-image-to-100kb",
    targetKb: 100,
    label: "Compress to 100KB",
    seoTitle: "Compress Image to 100KB Online Free – Keep Photos Sharp",
    seoDescription:
      "Compress JPG, PNG or WebP images to under 100KB while keeping detail and readable text. For forms, document scans and web images. Free and in-browser.",
    h1: "Compress Image to 100KB",
    subheading: "Reduce photos and scans to under 100 KB while keeping them sharp and readable.",
    introHeading: "100 KB: enough room for detail and text",
    intro: [
      "A 100 KB limit gives you room to keep an image looking good. It is common on application portals that accept document scans as well as photos, on marketplaces and classified sites, and as a sensible maximum for images in blog posts and online stores.",
      "At 100 KB the question is less \"will it fit?\" and more \"how much detail can I keep?\". In our tests, a typical 3:4 photo fits under 100 KB at about 750–1,400 pixels wide at good JPEG quality, enough for a sharp full-screen view on most phones. That makes 100 KB the right target for things that must stay readable, such as certificates, mark sheets and ID cards, where text turns to mush at 20 KB.",
      "The compressor below is set to Under 100 KB. It searches for the highest quality that fits instead of making you guess with a slider, keeps the original pixel size when it can, and shows you the exact result before you download.",
    ],
    steps: [
      "For a document, scan it or photograph it flat in good light, and crop away the table or background around the page.",
      "Upload the image into the compressor above.",
      "Check that Target File Size shows Under 100 KB (preselected on this page).",
      "For website images, open Advanced Settings and choose WebP as the output format to keep even more detail.",
      "Press Compress, then zoom into the Before & After view to check that small text is still readable.",
      "Download the file.",
    ],
    howItWorks: [
      "The image is tried at full size first. Many photos and most scans fit under 100 KB with only a quality reduction, so their dimensions do not change.",
      "The compressor searches for the highest quality that stays under 100,000 bytes, which keeps edges of text crisp.",
      "Only very large or very detailed images are scaled down, and only as much as needed.",
      "PNG files are converted to JPG, or to WebP when they have transparency, because lossless PNG rarely fits a photo or scan in 100 KB.",
    ],
    whatFits: [
      { item: "Detailed portrait photo (3:4)", result: "about 750–1,400 px wide" },
      { item: "A4 document scan with text", result: "readable at about 1,000–1,400 px wide" },
      { item: "Product photo on white", result: "1,200 px or more is typical" },
      { item: "Blog or website image (WebP)", result: "full-width hero images in many cases" },
    ],
    formats: [
      "JPG works everywhere and is right for photos and scanned documents sent to portals.",
      "WebP is usually 25–35% smaller than JPG at the same visual quality, so at 100 KB it keeps noticeably more detail. Use it for your own website, but not for portals that only accept JPG.",
      "AVIF uploads are supported, and AVIF output is available under Advanced Settings for modern websites.",
      "PDFs are not images. To compress a PDF page, save or screenshot it as an image first.",
    ],
    tips: [
      "For scanned text, keep the page straight and well lit; even lighting matters more than resolution for readability.",
      "Crop out margins and the table around the page so the 100 KB is spent on the text, not on empty paper.",
      "Phone photos carry hidden data such as location and a large embedded preview; compression removes it, which also improves privacy.",
    ],
    limitations: [
      "Very large panoramas or 48-megapixel photos will still be scaled down to fit in 100 KB.",
      "If your image is already under 100 KB it already meets the limit; compressing it again only re-saves it at high quality.",
      "Compression cannot sharpen a blurry original. Start from the best photo or scan you have.",
    ],
    useCases: [
      "Scanned certificates, mark sheets and ID cards for portals with a 100 KB limit",
      "Profile pictures and listing photos for marketplaces",
      "Fast-loading images for blogs and online stores",
    ],
    faqs: [
      {
        question: "What quality can I expect at 100KB?",
        answer:
          "For a typical portrait or document, 100 KB is enough for a clean JPG at a resolution suitable for screens and forms. Fine detail and small text are kept far better than at 20 KB or 50 KB.",
      },
      {
        question: "Can I compress a scanned document to 100KB and keep the text readable?",
        answer:
          "Usually yes. A one-page A4 scan stays readable at about 1,000–1,400 pixels wide, which normally fits under 100 KB. Zoom into the Before & After view to check before you download.",
      },
      {
        question: "Can I compress a PNG to 100KB?",
        answer:
          "Yes. Because PNG is lossless, IMVORA converts it to JPG, or to WebP if the image has transparency, when that is needed to reach 100 KB.",
      },
      {
        question: "Should I use JPG or WebP at 100KB?",
        answer:
          "Use JPG for forms and portals, which often accept only JPG. Use WebP for your own website: it keeps more detail at the same size and is supported by all modern browsers.",
      },
      {
        question: "Why is my file already under 100KB?",
        answer:
          "Small or simple images are often already under the target, so they meet the limit as they are. If you still want them smaller, choose No Target and a quality preset instead.",
      },
      {
        question: "Does IMVORA keep a copy of my images?",
        answer:
          "No. Images are processed locally in your browser and are cleared when you close or refresh the page.",
      },
    ],
    guides: [
      { href: "/blog/how-to-reduce-jpg-size-without-losing-quality", label: "How to reduce JPG size without losing quality" },
      { href: "/blog/how-to-convert-images-to-webp", label: "How to convert images to WebP" },
    ],
  },
  {
    slug: "compress-image-to-200kb",
    targetKb: 200,
    label: "Compress to 200KB",
    seoTitle: "Compress Image to 200KB Online Free – Almost No Quality Loss",
    seoDescription:
      "Compress large photos to under 200KB with almost no visible quality loss. For email, uploads and websites. JPG, PNG and WebP, all processed in your browser.",
    h1: "Compress Image to 200KB",
    subheading: "Cut large photos down to under 200 KB with almost no visible loss in quality.",
    introHeading: "200 KB: small file, near-original quality",
    intro: [
      "200 KB is a generous target. Most photos can reach it with little or no visible difference from the original, which makes it a good choice when quality matters but multi-megabyte files are too heavy: email attachments, chat uploads, portals that allow larger files, and photos on websites.",
      "In our tests a typical 3:4 photo fits under 200 KB at about 1,100–2,000 pixels wide at good JPEG quality, which is full-screen quality on almost any phone or laptop. In many cases the compressor does not need to change the dimensions at all; it simply removes detail your eye cannot see.",
      "The compressor below starts with Under 200 KB selected. It finds the highest quality that fits, shows the exact final size, and lets you compare before and after with zoom so you can confirm there is no visible difference before downloading.",
    ],
    steps: [
      "Upload one or more photos into the compressor above.",
      "Check that Target File Size shows Under 200 KB (preselected on this page).",
      "Press Compress.",
      "Use the Before & After view with zoom to compare details such as hair, text and edges.",
      "Download each photo, or all of them together as a ZIP.",
    ],
    howItWorks: [
      "The compressor encodes the photo at full size, starting from high quality, and searches for the best quality that fits under 200,000 bytes.",
      "For most phone photos this is all that is needed, so the full resolution is kept.",
      "Very large images, such as 48- or 108-megapixel camera files, are scaled down slightly and the search is repeated.",
      "The result is only marked as a success when the real file is strictly below 200,000 bytes.",
    ],
    whatFits: [
      { item: "Detailed photo (3:4)", result: "about 1,100–2,000 px wide" },
      { item: "Typical 12 MP phone photo", result: "often fits after a quality reduction plus a moderate resize" },
      { item: "Screenshots and graphics (as WebP)", result: "full size in most cases" },
      { item: "Multi-page or very large scans", result: "may need 500 KB; use Custom Size" },
    ],
    formats: [
      "JPG is ideal for photos you will email or upload.",
      "WebP gives smaller files at the same quality for websites and is supported by all modern browsers.",
      "PNG files are converted to JPG, or to WebP when they have transparency, because lossless PNG photos rarely fit in 200 KB. Screenshots compress especially well this way.",
    ],
    tips: [
      "If you only need a smaller file for sending, 200 KB is usually the best balance between size and quality.",
      "For a website, combine this with WebP output and a maximum width that matches your layout (for example 1,600 px).",
      "Compress a whole album at once and download a single ZIP.",
    ],
    limitations: [
      "For large prints, keep the original file. Compression is meant for uploading and sharing.",
      "Very large or very detailed images will be scaled down to fit in 200 KB.",
      "GIF, HEIC, TIFF and PDF files are not accepted. Convert them to JPG or PNG first.",
    ],
    useCases: [
      "Email attachments and chat uploads",
      "Higher-quality application photos where 200 KB is allowed",
      "Product and blog images that need to load fast",
    ],
    faqs: [
      {
        question: "Will compressing to 200KB reduce the resolution?",
        answer:
          "Often not. Many photos reach 200 KB through quality optimisation alone, so the pixel dimensions stay the same. Very large images, such as 48-megapixel phone photos, may be scaled down a little.",
      },
      {
        question: "Can I see a difference after compressing to 200KB?",
        answer:
          "For most photos, no. Use the Before & After comparison with zoom to check fine details like hair and text before you download.",
      },
      {
        question: "Is 200KB good enough for printing?",
        answer:
          "For small prints such as passport photos, yes. For large prints, keep the original file.",
      },
      {
        question: "Can I choose a different size like 150KB or 300KB?",
        answer:
          "Yes. In the Target File Size step pick Custom Size and enter any value in KB or MB.",
      },
      {
        question: "Does this work on mobile?",
        answer:
          "Yes. IMVORA runs in mobile browsers on Android and iPhone, and nothing needs to be installed.",
      },
    ],
    guides: [
      { href: "/blog/how-to-reduce-jpg-size-without-losing-quality", label: "How to reduce JPG size without losing quality" },
      { href: "/blog/jpg-vs-png-difference", label: "JPG vs PNG: which should you use?" },
    ],
  },
];

export function getCompressLandingPage(slug: string): CompressLandingPage | undefined {
  return COMPRESS_LANDING_PAGES.find((p) => p.slug === slug);
}
