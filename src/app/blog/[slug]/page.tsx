import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { BLOG_POSTS, POSTS_LAST_UPDATED, getBlogPostBySlug } from "@/lib/blog-posts";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Guide Not Found" };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: `${post.title} | IMVORA`,
      description: post.description,
      url: `https://imvora.sortstoolstack.in/blog/${post.slug}`,
      siteName: "IMVORA",
      locale: "en_US",
      type: "article",
      publishedTime: post.publishedAt,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [OG_IMAGE],
      title: `${post.title} | IMVORA`,
      description: post.description,
    },
  };
}

/**
 * All posts are in generateStaticParams, so the article is fully prerendered. No <Suspense>
 * here: a fallback would put a skeleton in the HTML and stream the article into a hidden block.
 */
export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const articleUrl = `https://imvora.sortstoolstack.in/blog/${post.slug}`;
  const otherPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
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
            name: "Guides",
            item: "https://imvora.sortstoolstack.in/blog",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: articleUrl,
          },
        ],
      },
      {
        "@type": "Article",
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: POSTS_LAST_UPDATED,
        mainEntityOfPage: articleUrl,
        author: {
          "@type": "Organization",
          name: "IMVORA — SORTS ToolStack",
        },
        publisher: {
          "@type": "Organization",
          name: "IMVORA — SORTS ToolStack",
          logo: {
            "@type": "ImageObject",
            url: "https://imvora.sortstoolstack.in/imvora-icon.png",
          },
        },
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-zinc-400">
          <li>
            <Link href="/" className="hover:text-[#7828F5] dark:hover:text-[#12D9F5]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>
            <Link href="/blog" className="hover:text-[#7828F5] dark:hover:text-[#12D9F5]">
              Guides
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-900 dark:text-white" aria-current="page">
            {post.title}
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7828F5] dark:text-[#12D9F5]">
          <span>{post.category}</span>
          <span aria-hidden="true">•</span>
          <span className="text-slate-500 dark:text-[#AAB4D0]">{post.readTime}</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-4xl">
          {post.title}
        </h1>
        <p className="text-base text-slate-600 dark:text-[#AAB4D0] leading-relaxed">
          {post.description}
        </p>
      </header>

      {/* Tool Callout */}
      <div className="rounded-2xl border border-[#7828F5]/30 bg-gradient-to-r from-[#2D7CF6]/10 via-[#7828F5]/10 to-[#D916D1]/10 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
            Try it directly in your browser
          </p>
          <p className="text-xs text-slate-600 dark:text-[#AAB4D0]">
            Runs 100% locally with zero uploads using the IMVORA {post.toolName}.
          </p>
        </div>
        <Link
          href={`/${post.toolSlug}`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl sorts-btn-primary px-4 py-2.5 text-xs font-semibold"
        >
          Open {post.toolName}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {post.relatedLinks && post.relatedLinks.length > 0 && (
        <nav aria-label="Related tools" className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 mr-1">Exact sizes:</span>
          {post.relatedLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg sorts-btn-secondary border px-3 py-1.5 text-xs font-medium transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}

      {/* Article Body */}
      <div className="space-y-8">
        {post.sections.map((sec, idx) => (
          <section key={idx} className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, pIdx) => (
              <p
                key={pIdx}
                className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#AAB4D0]"
              >
                {p}
              </p>
            ))}
            {sec.bullets && (
              <ul className="list-disc space-y-2 pl-5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}
            {sec.table && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 p-4">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 text-slate-800 dark:text-[#F8FAFC]">
                      {sec.table.headers.map((header, hIdx) => (
                        <th key={hIdx} className="py-2 pr-4 font-semibold">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 text-slate-600 dark:text-[#AAB4D0]">
                    {sec.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-2 pr-4 ${cIdx === 0 ? "font-medium text-slate-800 dark:text-slate-200" : ""}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Quick-Reference Table & Best Practices */}
      <section className="rounded-2xl sorts-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
          Quick Format &amp; Workflow Comparison
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-800 dark:text-[#F8FAFC]">
                <th className="py-2 pr-4 font-semibold">Format / Target</th>
                <th className="py-2 pr-4 font-semibold">Best For</th>
                <th className="py-2 font-semibold">Key Advantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 text-slate-600 dark:text-[#AAB4D0]">
              <tr>
                <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">JPG / JPEG</td>
                <td className="py-2 pr-4">Photos, exam forms, passport uploads</td>
                <td className="py-2">Smallest file size for photographs; universal portal support</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">PNG</td>
                <td className="py-2 pr-4">Logos, screenshots, transparent cutouts</td>
                <td className="py-2">Lossless sharpness with full alpha transparency</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">WebP / AVIF</td>
                <td className="py-2 pr-4">Websites, blogs, Core Web Vitals</td>
                <td className="py-2">25–50% smaller than JPG at equivalent visual quality</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">20KB–100KB</td>
                <td className="py-2 pr-4">Government, banking &amp; job portals</td>
                <td className="py-2">Meets strict upload caps without server-side compression</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="space-y-2 pt-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
            Best Practices Before Uploading
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
            <li>Always keep a copy of your original high-resolution image before resizing or compressing.</li>
            <li>Verify the exact file size (in KB) and pixel dimensions required by your target portal or website.</li>
            <li>Use IMVORA&apos;s browser-local tools so sensitive IDs, signatures, and personal photos never leave your device.</li>
          </ul>
        </div>
      </section>

      {/* Related Guides */}
      <section className="border-t border-[var(--border)] pt-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
            More Image Guides
          </h2>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7828F5] dark:text-[#12D9F5] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Guides
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {otherPosts.map((other) => (
            <Link
              key={other.slug}
              href={`/blog/${other.slug}`}
              className="rounded-xl sorts-card p-4 hover:border-[#7828F5]/60 transition-colors"
            >
              <p className="text-xs font-semibold text-[#7828F5] dark:text-[#12D9F5]">
                {other.category}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                {other.title}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

