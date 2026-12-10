import type { Metadata } from "next";
import { openGraphFor } from "@/lib/seo";

const TITLE = "Terms and Conditions";
const DESCRIPTION =
  "Terms for using IMVORA's free online image tools: responsible use, you keep full ownership of your images, and the service is provided as is.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/terms",
  },
  openGraph: openGraphFor("/terms", `${TITLE} | IMVORA`, DESCRIPTION),
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Terms and Conditions
      </h1>

      <div className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-400">
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing and using IMVORA, you agree to use the provided client-side
            image processing utilities responsibly and in compliance with applicable laws.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            2. Ownership of Content
          </h2>
          <p>
            You retain 100% ownership and copyright of all images you process. Because all
            operations run locally in your browser, IMVORA never receives, stores, or
            claims any rights over your files.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            3. Service Provided &ldquo;As Is&rdquo;
          </h2>
          <p>
            IMVORA is provided free of charge on an &ldquo;as is&rdquo; basis. Always
            keep backups of important original images before overwriting files. For official
            documents such as passport photos, verify that the exported dimensions and background
            meet your issuing authority&apos;s specific guidelines.
          </p>
        </section>
      </div>
    </div>
  );
}

