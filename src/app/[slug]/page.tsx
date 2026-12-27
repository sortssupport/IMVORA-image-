import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Lock } from "lucide-react";
import { TOOLS, getToolBySlug, type ToolSlug } from "@/lib/tools";
import { TOOL_SEO_CONTENT } from "@/lib/tool-seo";
import type { AdSlotKey } from "@/lib/ads-config";
import { ToolIcon } from "@/components/ToolIcon";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import { AnalyticsTracker } from "@/components/shared/AnalyticsTracker";
import { AdSlot } from "@/components/ads/AdSlot";
import { CompressLandingPageView } from "@/components/CompressLandingPage";
import {
  COMPRESS_LANDING_PAGES,
  getCompressLandingPage,
} from "@/lib/compress-landing";

const TOOL_AD_SLOTS: Partial<Record<ToolSlug, { top: AdSlotKey; afterResult?: AdSlotKey }>> = {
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
  return [
    ...TOOLS.map((tool) => ({ slug: tool.slug })),
    ...COMPRESS_LANDING_PAGES.map((page) => ({ slug: page.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const landing = getCompressLandingPage(slug);
  if (landing) {
    const url = `https://imvora.sortstoolstack.in/${landing.slug}`;
    return {
      title: { absolute: `${landing.seoTitle} | IMVORA` },
      description: landing.seoDescription,
      alternates: { canonical: `/${landing.slug}` },
      openGraph: {
        title: `${landing.seoTitle} | IMVORA`,
        description: landing.seoDescription,
        url,
        siteName: "IMVORA",
        locale: "en_US",
        type: "website",
        images: [OG_IMAGE],
      },
      twitter: {
        card: "summary_large_image",
        images: [OG_IMAGE],
        title: `${landing.seoTitle} | IMVORA`,
        description: landing.seoDescription,
      },
    };
  }

  const tool = getToolBySlug(slug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }

  const seo = TOOL_SEO_CONTENT[tool.slug];

  return {
    title: seo.seoTitle,
    description: seo.seoDescription,
    keywords: tool.keywords,
    alternates: {
      canonical: `/${tool.slug}`,
    },
    openGraph: {
      title: `${seo.seoTitle} | IMVORA`,
      description: seo.seoDescription,
      url: `https://imvora.sortstoolstack.in/${tool.slug}`,
      siteName: "IMVORA",
      locale: "en_US",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [OG_IMAGE],
      title: `${seo.seoTitle} | IMVORA`,
      description: seo.seoDescription,
    },
  };
}

/**
 * Every tool and landing page is listed in generateStaticParams, so params are known at
 * build time and the whole page (H1, copy, FAQs, links) is part of the prerendered HTML.
 * There is deliberately no <Suspense> around it: a fallback here would make the initial
 * HTML a loading skeleton with the real content streamed into a hidden block.
 */
export default async function RootToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const landing = getCompressLandingPage(slug);
  if (landing) {
    return <CompressLandingPageView page={landing} />;
  }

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

  const seo = TOOL_SEO_CONTENT[tool.slug];
  const adSlots = TOOL_AD_SLOTS[tool.slug];
  const isImageTool = tool.category !== "QR Code & Generators";
  const toolUrl = `https://imvora.sortstoolstack.in/${tool.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: seo.seoTitle,
        description: seo.seoDescription,
        url: toolUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://imvora.sortstoolstack.in/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: tool.name,
            item: toolUrl,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: `${tool.name} — IMVORA`,
        description: seo.seoDescription,
        url: toolUrl,
        applicationCategory: isImageTool ? "MultimediaApplication" : "UtilitiesApplication",
        operatingSystem: "Any (Web Browser)",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: seo.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <AnalyticsTracker toolSlug={tool.slug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
      >
        <ol className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-zinc-400">
          <li>
            <Link
              href="/"
              className="font-medium hover:text-indigo-600 dark:hover:text-[#12D9F5] transition-colors"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>
            <Link
              href="/#all-tools"
              className="hover:text-indigo-600 dark:hover:text-[#12D9F5] transition-colors"
            >
              {tool.category}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-900 dark:text-white" aria-current="page">
            {tool.name}
          </li>
        </ol>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Tools
        </Link>
      </nav>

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

      {adSlots && <AdSlot slotKey={adSlots.top} format="horizontal" />}

      {/* Main Workspace */}
      <div className="w-full min-w-0">
        <ToolWorkspace slug={tool.slug} />
        {adSlots?.afterResult && <AdSlot slotKey={adSlots.afterResult} />}
      </div>

      {tool.slug === "image-compressor" && (
        <nav
          aria-label="Compress to an exact size"
          className="mt-8 rounded-2xl sorts-card p-5 flex flex-wrap items-center gap-2"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] mr-2">
            Need an exact size?
          </span>
          {COMPRESS_LANDING_PAGES.map((page) => (
            <Link
              key={page.slug}
              href={`/${page.slug}`}
              className="rounded-lg sorts-btn-secondary border px-3 py-1.5 text-xs font-medium transition-colors"
            >
              {page.label}
            </Link>
          ))}
        </nav>
      )}

      {/* Detailed Tool SEO Content, Instructions, Formats, Use Cases & FAQs */}
      <section className="mt-14 space-y-10 border-t border-slate-200 dark:border-zinc-800 pt-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                About {tool.name}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {seo.intro.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                How to Use {tool.name}
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {seo.howToSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            {seo.sections?.map((section) => (
              <div key={section.heading}>
                <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((paragraph, i) => (
                  <p key={i} className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                    {section.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl sorts-card p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                {isImageTool ? "Supported Formats & Limitations" : "Features & Limitations"}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {seo.supportedFormats}
              </p>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-[#AAB4D0]/85 pt-1">
                {seo.limitations}
              </p>
            </div>

            <div className="rounded-2xl sorts-card p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Common Use Cases
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {seo.useCases.map((uc, i) => (
                  <li key={i}>{uc}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#12D9F5]/30 bg-[#12D9F5]/5 p-5 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-[#F8FAFC]">
                <Lock className="h-3.5 w-3.5 text-[#12D9F5]" />
                100% Local Browser Processing
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {isImageTool
                  ? "Your images stay on your device."
                  : "Everything you enter stays on your device."}{" "}
                Nothing is uploaded to or stored on IMVORA servers. Read our{" "}
                <Link href="/privacy" className="underline font-semibold text-[#12D9F5]">
                  Privacy Policy
                </Link>
                {seo.relatedGuide && (
                  <>
                    {" "}
                    or{" "}
                    <Link
                      href={`/blog/${seo.relatedGuide.slug}`}
                      className="underline font-semibold text-[#12D9F5]"
                    >
                      {seo.relatedGuide.title}
                    </Link>
                  </>
                )}
                .
              </p>
            </div>
          </div>
        </div>

        {/* Quick-Reference Specifications Table */}
        <div className="rounded-2xl sorts-card p-5 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            {tool.name} Quick Reference
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#F8FAFC]">
                  <th className="py-2 pr-4 font-semibold">Specification</th>
                  <th className="py-2 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 text-slate-600 dark:text-[#AAB4D0]">
                <tr>
                  <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">Processing</td>
                  <td className="py-2">100% client-side in your browser (zero server uploads)</td>
                </tr>
                {isImageTool && (
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">Supported Formats</td>
                    <td className="py-2">{seo.supportedFormats}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">Primary Use Case</td>
                  <td className="py-2">{seo.useCases[0] || tool.description}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">Cost &amp; Limits</td>
                  <td className="py-2">
                    {isImageTool
                      ? "Free, no signup, no watermarks, unlimited local runs"
                      : "Free, no signup, use it as often as you like"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Visible FAQs (matches FAQPage JSON-LD) */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {seo.faqs.map((faq, i) => (
              <div key={i} className="rounded-2xl sorts-card p-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  {faq.question}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related & Internal Links */}
      <section className="mt-12 border-t border-slate-200 dark:border-zinc-800 pt-8 space-y-6">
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

