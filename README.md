# SORTS Image Tools

A privacy-first, 100% client-side online image-processing platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

Every image operation runs locally in the user's browser using HTML5 Canvas, `OffscreenCanvas`, `ImageBitmap`, `FileReader`, and self-hosted WebAssembly codecs. **No database, no user accounts, and zero server-side image uploads.**

---

## Routes & Tools

| Route | Tool / Page | Key Capabilities |
| :--- | :--- | :--- |
| `/` | Dashboard Home | Hero drag-and-drop workspace, instant tool search, category filters, features overview |
| `/image-compressor` | Image Compressor | Low/Medium/High/Custom presets, 1–100% quality, `ImageBitmap`, Before/After split slider, ZIP export |
| `/image-resizer` | Image Resizer | Custom dimensions, aspect lock, percentage scaling, standard & social presets, `OffscreenCanvas`, ZIP export |
| `/image-cropper` | Image Cropper | `react-easy-crop` interactive framing, zoom, 90°/180°/270° rotation, flip H/V, aspect presets & custom ratio |
| `/jpg-to-png` | JPG to PNG | Batch lossless PNG encoding, output file renaming, progress bar, ZIP export |
| `/png-to-jpg` | PNG to JPG | Transparency background fill (white/custom), quality slider, renaming, progress bar, ZIP export |
| `/webp-converter` | WebP Converter | Bidirectional JPG/PNG/AVIF ↔ WebP, browser support check, transparency preservation, ZIP export |
| `/avif-converter` | AVIF Converter | Native browser AVIF + self-hosted `@jsquash/avif` WASM fallback, separate encode/decode checks, ZIP export |
| `/image-to-base64` | Image to Base64 | Exact original bytes, Data URL vs. Raw Base64, HTML/CSS snippets, TXT download, large-file truncation |
| `/background-remover` | Background Remover | Eyedropper color sampling, tolerance & edge feathering, transparent/custom background replacement |
| `/image-watermark` | Image Watermark | Text & transparent logo watermarks, font/weight/color/opacity/rotation, 8 positions + repeat pattern, ZIP export |
| `/passport-photo-maker` | Passport Photo Maker | India (35×45 mm), US (2×2 in), Custom size, 150/300/600 DPI, head guides, A4 print sheet PDF (`jsPDF`) |
| `/about`, `/privacy`, `/contact`, `/terms` | Info Pages | Privacy policy, terms & conditions, about, and contact |

---

## Privacy & Performance Architecture

- **Zero Server Uploads**: All processing executes in-browser. Temporary `Blob` URLs and `ImageBitmap` instances are revoked/closed after use.
- **Lazy-Loaded Tools**: Each tool in `src/components/tools/ToolWorkspace.tsx` is dynamically imported via `next/dynamic` so heavy libraries (`react-easy-crop`, `jszip`, `jspdf`, `@jsquash/avif` WASM) are loaded only when needed.
- **Privacy-Conscious Analytics** (`src/lib/analytics.ts`): Tracks anonymous `page_view`, `tool_open`, `tool_use`, `process_success`, `process_error`, and `download` events locally without filenames or image contents.
- **Advertisement Readiness** (`src/lib/ads-config.ts`, `src/components/ads/AdSlot.tsx`): Configurable `header`, `below-hero`, `between-tools`, `sidebar`, `below-results`, and `footer` ad placements—disabled by default (`ADS_CONFIG.enabled = false`) until provider approval.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Lint & Production Build

```bash
npm run lint
npm run build
npm run start
```

---

## Deployment Instructions

### Option 1: Vercel (Recommended)
1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Keep the default Next.js build command (`npm run build`) and output directory (`.next`).
4. Deploy — no environment variables or database connections are required.

### Option 2: Netlify
1. Connect your repository in [Netlify](https://www.netlify.com/).
2. Set build command to `npm run build` and publish directory to `.next` (with the official Next.js runtime).

### Option 3: Self-Hosted Node.js
```bash
npm ci
npm run build
npm run start
```
Serve behind Nginx/Caddy with HTTPS enabled. Ensure `public/wasm/avif/*.wasm` is served with `application/wasm` MIME type.
