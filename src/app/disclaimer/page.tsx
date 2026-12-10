import type { Metadata } from "next";
import { openGraphFor } from "@/lib/seo";
import Link from "next/link";

const TITLE = "Disclaimer";
const DESCRIPTION =
  "Important disclaimer regarding IMVORA client-side image tools, passport photo guidelines, and third-party advertisements.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/disclaimer",
  },
  openGraph: openGraphFor("/disclaimer", `${TITLE} | IMVORA`, DESCRIPTION),
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Disclaimer
      </h1>
      <p className="text-xs text-slate-500 dark:text-zinc-500">Last updated: December 2026</p>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
          1. General &amp; Tool Output Disclaimer
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          All image processing tools on IMVORA (compression, resizing, cropping, format conversion,
          background removal, watermarking, and passport photo formatting) are provided &ldquo;as
          is&rdquo; for general utility. Because processing runs locally inside your web browser,
          output quality, color profiles, and supported codecs (such as AVIF encoding) depend on
          your browser and device capabilities. Always verify your downloaded output before
          submitting or deleting your original files.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
          2. Passport &amp; Official Document Photos
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          Country presets in the Passport Photo Maker (including India, USA, UK, Canada, Australia,
          UAE, and European Union) are provided as general convenience templates. Official
          governments, embassies, and exam portals may update their photo dimensions, DPI, file-size,
          or background rules at any time. Always confirm exact requirements with the official
          issuing authority before submission.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
          3. Advertisements &amp; External Links
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          IMVORA displays third-party advertisements (such as Google AdSense and Adsterra) and
          sponsored partner links to keep all image tools free. IMVORA does not endorse or control
          the content, products, or privacy practices of external websites linked through ads.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
          4. Contact
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
          Questions about this disclaimer? Reach us via our{" "}
          <Link href="/contact" className="text-[#7828F5] dark:text-[#12D9F5] underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

