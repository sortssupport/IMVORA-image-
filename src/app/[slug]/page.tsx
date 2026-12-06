import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TOOLS, getToolBySlug, type ToolSlug } from "@/lib/tools";
import type { GoogleAdSlotKey } from "@/lib/ads-config";
import { ToolIcon } from "@/components/ToolIcon";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import { AnalyticsTracker } from "@/components/shared/AnalyticsTracker";
import { AdSlot } from "@/components/ads/AdSlot";

const TOOL_AD_SLOTS: Record<ToolSlug, { top: GoogleAdSlotKey; afterResult?: GoogleAdSlotKey }> = {
  "image-compressor": { top: "COMPRESSOR_TOP", afterResult: "COMPRESSOR_AFTER_RESULT" },
  "image-resizer": { top: "RESIZER_TOP", afterResult: "RESIZER_AFTER_RESULT" },
  "image-cropper": { top: "CROPPER_TOP", afterResult: "CROPPER_AFTER_RESULT" },
  "jpg-to-png": { top: "JPG_TO_PNG_TOP" },
  "png-to-jpg": { top: "PNG_TO_JPG_TOP" },
  "webp-converter": { top: "WEBP_CONVERTER_TOP" },
  "avif-converter": { top: "AVIF_CONVERTER_TOP" },
  "image-to-base64": { top: "BASE64_TOP", afterResult: "BASE64_AFTER_RESULT" },
  "background-remover": { top: "BACKGROUND_REMOVER_TOP", afterResult: "BACKGROUND_REMOVER_AFTER_RESULT" },
  "image-watermark": { top: "IMAGE_WATERMARK_TOP", afterResult: "IMAGE_WATERMARK_AFTER_RESULT" },
  "watermark-remover": { top: "WATERMARK_REMOVER_TOP", afterResult: "WATERMARK_REMOVER_AFTER_RESULT" },
  "passport-photo-maker": { top: "PASSPORT_MAKER_TOP", afterResult: "PASSPORT_MAKER_AFTER_RESULT" },
};

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }

  return {
    title: `${tool.name} — Free Online & Private`,
    description: `${tool.description} Runs 100% locally in your browser with zero server uploads.`,
    keywords: tool.keywords,
    alternates: {
      canonical: `/${tool.slug}`,
    },
    openGraph: {
      title: `${tool.name} | IMVORA`,
      description: tool.description,
      url: `/${tool.slug}`,
      type: "website",
    },
  };
}

function ToolPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 animate-pulse space-y-6">
      <div className="h-5 w-36 rounded bg-slate-200 dark:bg-zinc-800" />
      <div className="h-14 w-80 rounded-2xl bg-slate-200 dark:bg-zinc-800" />
      <div className="h-72 w-full rounded-2xl bg-slate-100 dark:bg-zinc-900" />
    </div>
  );
}

async function ToolPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    notFound();
  }

  const relatedTools = TOOLS.filter(
    (t) => t.slug !== tool.slug && t.category === tool.category
  );
  const otherTools = TOOLS.filter(
    (t) => t.slug !== tool.slug && t.category !== tool.category
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${tool.name} — IMVORA`,
    description: tool.description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (Web Browser)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <AnalyticsTracker toolSlug={tool.slug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Tools
        </Link>
      </div>

      {/* Tool Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl sorts-gradient text-white shadow-md shadow-[#7828F5]/25">
          <ToolIcon name={tool.icon} className="h-6 w-6" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {tool.name}
            </h1>
            <span className="rounded-full bg-slate-100 dark:bg-zinc-800 px-3 py-0.5 text-xs font-semibold text-slate-600 dark:text-zinc-300">
              {tool.category}
            </span>
          </div>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-zinc-400">
            {tool.description}
          </p>
        </div>
      </div>

      <AdSlot slotKey={TOOL_AD_SLOTS[tool.slug].top} format="horizontal" />

      {/* Main Workspace */}
      <div className="w-full min-w-0">
        <ToolWorkspace slug={tool.slug} />
        {TOOL_AD_SLOTS[tool.slug].afterResult && (
          <AdSlot slotKey={TOOL_AD_SLOTS[tool.slug].afterResult!} />
        )}
      </div>

      {/* Related & Internal Links */}
      <section className="mt-14 border-t border-slate-200 dark:border-zinc-800 pt-8 space-y-6">
        {relatedTools.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
              More in {tool.category}
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedTools.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#252B48] bg-white dark:bg-[#0D122B] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-[#12D9F5] hover:border-[#7828F5] transition-colors"
                >
                  <ToolIcon name={rel.icon} className="h-3.5 w-3.5" />
                  {rel.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
            Explore All Image Tools
          </h2>
          <div className="flex flex-wrap gap-2">
            {otherTools.map((other) => (
              <Link
                key={other.slug}
                href={`/${other.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <ToolIcon name={other.icon} className="h-3.5 w-3.5" />
                {other.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function RootToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ToolPageSkeleton />}>
      <ToolPageContent params={params} />
    </Suspense>
  );
}
