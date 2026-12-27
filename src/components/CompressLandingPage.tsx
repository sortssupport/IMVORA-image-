import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { COMPRESS_LANDING_PAGES, type CompressLandingPage } from "@/lib/compress-landing";
import { ToolIcon } from "@/components/ToolIcon";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import { AnalyticsTracker } from "@/components/shared/AnalyticsTracker";
import { AdSlot } from "@/components/ads/AdSlot";

const SITE_URL = "https://imvora.sortstoolstack.in";

const RELATED_SLUGS = [
  "image-compressor",
  "image-resizer",
  "image-cropper",
  "passport-photo-maker",
  "png-to-jpg",
] as const;

const RELATED_LINKS = RELATED_SLUGS.map((slug) => {
  const tool = TOOLS.find((t) => t.slug === slug)!;
  return {
    href: `/${slug}`,
    label: slug === "image-compressor" ? "Image Compressor (any size)" : tool.name,
    icon: tool.icon,
  };
});

export function CompressLandingPageView({ page }: { page: CompressLandingPage }) {
  const pageUrl = `${SITE_URL}/${page.slug}`;
  const otherSizes = COMPRESS_LANDING_PAGES.filter((p) => p.slug !== page.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: page.seoTitle,
        description: page.seoDescription,
        url: pageUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Image Compressor",
            item: `${SITE_URL}/image-compressor`,
          },
          { "@type": "ListItem", position: 3, name: page.h1, item: pageUrl },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: `${page.h1} — IMVORA`,
        description: page.seoDescription,
        url: pageUrl,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any (Web Browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <AnalyticsTracker toolSlug="image-compressor" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs sm:text-sm">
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
              href="/image-compressor"
              className="hover:text-indigo-600 dark:hover:text-[#12D9F5] transition-colors"
            >
              Image Compressor
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-900 dark:text-white" aria-current="page">
            {page.h1}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl sorts-gradient text-white shadow-md shadow-[#7828F5]/25">
          <ToolIcon name="Minimize2" className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {page.h1}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-zinc-400">
            {page.subheading}
          </p>
        </div>
      </div>

      {/* Size switcher */}
      <div className="mb-8 flex flex-wrap items-center gap-2" aria-label="Other target sizes">
        <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 mr-1">
          Other sizes:
        </span>
        {otherSizes.map((p) => (
          <Link
            key={p.slug}
            href={`/${p.slug}`}
            className="rounded-lg sorts-btn-secondary border px-3 py-1.5 text-xs font-medium transition-colors"
          >
            {p.targetKb} KB
          </Link>
        ))}
        <Link
          href="/image-compressor"
          className="rounded-lg sorts-btn-secondary border px-3 py-1.5 text-xs font-medium transition-colors"
        >
          Custom size
        </Link>
      </div>

      <AdSlot slotKey="COMPRESSOR_TOP" format="horizontal" />

      {/* Compressor, preset to this page's target */}
      <div className="w-full min-w-0">
        <ToolWorkspace slug="image-compressor" initialTargetKb={page.targetKb} />
        <AdSlot slotKey="COMPRESSOR_AFTER_RESULT" />
      </div>

      {/* Content: everything below is specific to this target size */}
      <section className="mt-14 space-y-10 border-t border-slate-200 dark:border-zinc-800 pt-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">{page.introHeading}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.intro.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                How to compress an image to {page.targetKb}KB
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                What happens when you press Compress
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.howItWorks.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                Tips for the best result at {page.targetKb}KB
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">Limitations to know</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.limitations.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl sorts-card p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                What fits in {page.targetKb} KB
              </h3>
              <table className="w-full text-left text-xs">
                <caption className="sr-only">Typical results when compressing to {page.targetKb} KB</caption>
                <thead>
                  <tr className="text-slate-500 dark:text-zinc-400">
                    <th scope="col" className="pb-2 pr-3 font-semibold">Image</th>
                    <th scope="col" className="pb-2 font-semibold">Typical result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 text-slate-600 dark:text-[#AAB4D0]">
                  {page.whatFits.map((row) => (
                    <tr key={row.item}>
                      <th scope="row" className="py-2 pr-3 font-medium text-slate-800 dark:text-[#F8FAFC]">
                        {row.item}
                      </th>
                      <td className="py-2">{row.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-[#AAB4D0]/80">
                Measured on real photos saved as JPEG at quality 75–85. Busy, detailed images land at the
                lower end; plain backgrounds at the upper end. Your result is shown before you download.
              </p>
            </div>

            <div className="rounded-2xl sorts-card p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Formats &amp; compatibility
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.formats.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl sorts-card p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Common uses for {page.targetKb}KB images
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {page.useCases.map((uc, i) => (
                  <li key={i}>{uc}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl sorts-card p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">Guides</h3>
              <ul className="space-y-1.5 text-xs">
                {page.guides.map((g) => (
                  <li key={g.href}>
                    <Link href={g.href} className="inline-block py-1 underline font-semibold text-[#7828F5] dark:text-[#12D9F5]">
                      {g.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#12D9F5]/30 bg-[#12D9F5]/5 p-5 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-[#F8FAFC]">
                <Lock className="h-3.5 w-3.5 text-[#12D9F5]" />
                100% Local Browser Processing
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                Your images stay on your device. Nothing is uploaded to or stored on IMVORA
                servers. Read our{" "}
                <Link href="/privacy" className="underline font-semibold text-[#12D9F5]">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Visible FAQs (match FAQPage JSON-LD) */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            {page.targetKb}KB compression FAQ
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {page.faqs.map((faq, i) => (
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

      {/* Internal links */}
      <section className="mt-12 border-t border-slate-200 dark:border-zinc-800 pt-8 space-y-6">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
            Compress to another size
          </h2>
          <div className="flex flex-wrap gap-2">
            {otherSizes.map((p) => (
              <Link
                key={p.slug}
                href={`/${p.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#252B48] bg-white dark:bg-[#0D122B] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-[#12D9F5] hover:border-[#7828F5] transition-colors"
              >
                <ToolIcon name="Minimize2" className="h-3.5 w-3.5" />
                {p.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-3">
            Related tools
          </h2>
          <div className="flex flex-wrap gap-2">
            {RELATED_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <ToolIcon name={l.icon} className="h-3.5 w-3.5" />
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
