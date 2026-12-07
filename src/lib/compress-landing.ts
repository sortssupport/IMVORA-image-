/**
 * Size-specific compressor landing pages (e.g. /compress-image-to-50kb).
 * Each page runs the real Image Compressor preset to its target size and
 * carries its own copy, so the pages are not near-duplicates of each other.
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
  intro: string[];
  tips: string[];
  useCases: string[];
  faqs: { question: string; answer: string }[];
}

export const COMPRESS_LANDING_PAGES: CompressLandingPage[] = [
  {
    slug: "compress-image-to-20kb",
    targetKb: 20,
    label: "Compress to 20KB",
    seoTitle: "Compress Image to 20KB Online Free – JPG, PNG, WebP",
    seoDescription:
      "Compress a photo or signature to under 20KB online for free. Works with JPG, PNG and WebP, runs in your browser, and keeps the image readable.",
    h1: "Compress Image to 20KB",
    subheading: "Shrink photos and signatures to under 20 KB for online forms, free and in your browser.",
    intro: [
      "20 KB is one of the strictest limits you will meet online. Many application, recruitment and scholarship portals ask for a photo or a scanned signature at or below this size, and a normal phone photo is often 2–5 MB, more than 100 times larger.",
      "This page opens the IMVORA compressor already set to a 20 KB target. It first lowers JPEG or WebP quality step by step, and if that is not enough it reduces the pixel dimensions while keeping the aspect ratio, then checks the real output size before giving you the file.",
    ],
    tips: [
      "Crop away empty background first: fewer pixels leave more of the 20 KB budget for the face or signature.",
      "For signatures, scan or photograph on plain white paper in good light; clean backgrounds compress far better than shadows and texture.",
      "Save photos as JPG rather than PNG: PNG is lossless and rarely reaches 20 KB for a photograph.",
      "If the form also states pixel dimensions (for example 200 × 230), resize to those first with the Image Resizer, then compress.",
    ],
    useCases: [
      "Signature uploads for exam and job application forms",
      "Small profile photos for government and university portals",
      "Thumbnails where every kilobyte counts",
    ],
    faqs: [
      {
        question: "Can every photo be compressed to under 20KB?",
        answer:
          "Almost always, but a large, detailed photo has to lose pixel dimensions to get there. IMVORA reduces quality first and only shrinks the dimensions if it must, so the result stays as sharp as the 20 KB limit allows.",
      },
      {
        question: "Will a 20KB photo look blurry?",
        answer:
          "At passport-photo sizes (around 200–400 pixels wide) a 20 KB JPG usually looks clear. It only looks soft if you try to keep a full-resolution photo, which is why cropping and resizing first gives better results.",
      },
      {
        question: "Is my photo uploaded anywhere?",
        answer:
          "No. Compression runs entirely in your browser, so your photo or signature never leaves your device.",
      },
      {
        question: "What if my form needs between 10KB and 20KB?",
        answer:
          "Use Custom Size in the Target File Size step and enter the upper limit, for example 19 KB. Check the downloaded file size shown in the results to confirm it is above the minimum too.",
      },
    ],
  },
  {
    slug: "compress-image-to-50kb",
    targetKb: 50,
    label: "Compress to 50KB",
    seoTitle: "Compress Image to 50KB Online Free – JPG, PNG, WebP",
    seoDescription:
      "Reduce any photo to under 50KB online for free. Ideal for exam, job and passport forms. Works with JPG, PNG and WebP, privately in your browser.",
    h1: "Compress Image to 50KB",
    subheading: "Get photos under 50 KB for application forms and portals, without uploading them anywhere.",
    intro: [
      "50 KB is the most common upload limit on online application forms. It is small enough for portals to store millions of photos, yet large enough to keep a face clearly recognisable, so many exam, recruitment and document portals use it.",
      "IMVORA's compressor opens here with the 50 KB target already selected. Drop in your photo and it finds the highest quality that fits under 50,000 bytes. If quality alone cannot get there, it gently reduces the dimensions and verifies the final size before you download.",
    ],
    tips: [
      "Upload the original photo rather than a screenshot of it; screenshots add borders and noise that waste space.",
      "A plain, evenly lit background compresses much better than a busy one.",
      "If the portal rejects the file, check whether it wants JPG specifically; choose JPEG under Advanced Settings → Output Format.",
      "Need a passport-style photo too? Make it with the Passport Photo Maker, then compress it here.",
    ],
    useCases: [
      "Photos for competitive exam and recruitment applications",
      "ID and passport-style photos for online services",
      "Document scans where the portal limit is 50 KB",
    ],
    faqs: [
      {
        question: "How do I reduce a photo from several MB to under 50KB?",
        answer:
          "Upload it here and press Compress. IMVORA lowers the encoding quality first and then, only if needed, the pixel dimensions, until the file is under 50 KB. The whole process takes a few seconds in your browser.",
      },
      {
        question: "Does compressing to 50KB change the photo dimensions?",
        answer:
          "Only when quality reduction alone is not enough. When dimensions change, the aspect ratio is always kept, so the photo is never stretched.",
      },
      {
        question: "Can I compress several photos to 50KB at once?",
        answer:
          "Yes. Add multiple images and each one is compressed to the 50 KB target. You can download them individually or together as a ZIP file.",
      },
      {
        question: "Is the 50KB limit in KB or KiB?",
        answer:
          "IMVORA targets 50,000 bytes, the stricter of the two, so the file also passes portals that count 1 KB as 1,024 bytes.",
      },
    ],
  },
  {
    slug: "compress-image-to-100kb",
    targetKb: 100,
    label: "Compress to 100KB",
    seoTitle: "Compress Image to 100KB Online Free – JPG, PNG, WebP",
    seoDescription:
      "Compress JPG, PNG or WebP images to under 100KB online for free. Keeps photos sharp for forms, email and websites. No upload, fully in-browser.",
    h1: "Compress Image to 100KB",
    subheading: "Reduce photos to under 100 KB while keeping them sharp enough for print-style forms and the web.",
    intro: [
      "A 100 KB limit gives you room for a good-looking photo. Most portraits and document photos can stay at a comfortable resolution under 100 KB, which is why it is a popular limit for application portals, online profiles and website images.",
      "The compressor below is set to a 100 KB target. It searches for the best quality that fits, so you keep as much detail as possible instead of guessing at a quality slider and re-trying.",
    ],
    tips: [
      "For website images, also try WebP output under Advanced Settings: it is usually smaller than JPG at the same visual quality.",
      "If a photo has text in it (a certificate or ID scan), keep the dimensions large enough for the text to stay legible.",
      "Phone photos often include a large hidden preview and location data; compression strips this, which also improves privacy.",
    ],
    useCases: [
      "Application photos and scanned certificates with a 100 KB limit",
      "Profile pictures and listing photos",
      "Lightweight images for blogs and online stores",
    ],
    faqs: [
      {
        question: "What quality can I expect at 100KB?",
        answer:
          "For a typical portrait or document photo, 100 KB is enough for a clean JPG at a resolution suitable for screens and forms. Fine detail is preserved far better than at 20 KB or 50 KB.",
      },
      {
        question: "Can I compress a PNG to 100KB?",
        answer:
          "Yes. Because PNG is lossless, IMVORA converts it to JPG, or to WebP if the image has transparency, when that is needed to reach 100 KB.",
      },
      {
        question: "Why is my file already under 100KB?",
        answer:
          "If your image is already smaller than the target, it does not need compressing. You can choose a quality preset instead if you still want it smaller.",
      },
      {
        question: "Does IMVORA keep a copy of my images?",
        answer:
          "No. Images are processed locally in your browser and are cleared when you close or refresh the page.",
      },
    ],
  },
  {
    slug: "compress-image-to-200kb",
    targetKb: 200,
    label: "Compress to 200KB",
    seoTitle: "Compress Image to 200KB Online Free – JPG, PNG, WebP",
    seoDescription:
      "Compress large photos to under 200KB online for free with almost no visible quality loss. JPG, PNG and WebP supported, all processed in your browser.",
    h1: "Compress Image to 200KB",
    subheading: "Cut large photos down to under 200 KB with almost no visible loss in quality.",
    intro: [
      "200 KB is a generous target: most photos can reach it with little or no visible difference from the original. It suits portals that allow larger uploads, email attachments, and website images where quality matters but multi-megabyte files are too heavy.",
      "The compressor below starts with a 200 KB target. For many photos, reducing quality alone is enough, so the full resolution is kept and only redundant detail is removed.",
    ],
    tips: [
      "Use the Before & After comparison with zoom to confirm there is no visible difference before downloading.",
      "For several photos, compress them together and download a single ZIP.",
      "If you only need the file smaller for sending, 200 KB is usually the best balance between size and quality.",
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
          "Usually not. Most photos reach 200 KB through quality optimisation alone, so the pixel dimensions stay the same. Very large images, such as 48-megapixel phone photos, may be scaled down a little.",
      },
      {
        question: "Is 200KB good enough for printing?",
        answer:
          "For small prints such as passport photos, yes. For large prints, keep the original file. Compression is meant for uploading and sharing.",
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
  },
];

export function getCompressLandingPage(slug: string): CompressLandingPage | undefined {
  return COMPRESS_LANDING_PAGES.find((p) => p.slug === slug);
}
