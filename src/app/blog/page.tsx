import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-posts";

export const metadata: Metadata = {
  title: "Image Guides & Tutorials – Compression and Formats",
  description:
    "Step-by-step guides to compress images under 50KB, resize photos for online forms, convert JPG/PNG/WebP, remove backgrounds and make passport photos.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "IMVORA Image Guides & Tutorials",
    description:
      "Practical tutorials for image compression, resizing, format conversion, background removal, and passport photos.",
    url: "https://imvora.sortstoolstack.in/blog",
    siteName: "IMVORA",
    locale: "en_US",
    type: "website",
    images: [OG_IMAGE],
  },
};

export default function BlogIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "IMVORA Image Guides",
    url: "https://imvora.sortstoolstack.in/blog",
    description:
      "Practical tutorials for compressing, resizing, converting, and editing images privately in your browser.",
    blogPost: BLOG_POSTS.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.publishedAt,
      url: `https://imvora.sortstoolstack.in/blog/${post.slug}`,
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs sm:text-sm">
        <ol className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
          <li>
            <Link href="/" className="hover:text-[#7828F5] dark:hover:text-[#12D9F5]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-900 dark:text-white" aria-current="page">
            Guides
          </li>
        </ol>
      </nav>

      <header className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#7828F5]/30 bg-[#7828F5]/10 px-3 py-1 text-xs font-semibold text-[#7828F5] dark:text-[#12D9F5]">
          <BookOpen className="h-3.5 w-3.5" />
          IMVORA Guides
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-4xl">
          Image Compression, Conversion &amp; Editing Guides
        </h1>
        <p className="text-base text-slate-600 dark:text-[#AAB4D0] leading-relaxed">
          Practical, step-by-step tutorials to help you prepare images for online portals, websites,
          and print—paired with free browser-side IMVORA tools.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.slug}
            className="rounded-2xl sorts-card p-6 flex flex-col justify-between space-y-4 hover:border-[#7828F5]/60 transition-colors"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#7828F5] dark:text-[#12D9F5]">
                <span>{post.category}</span>
                <span aria-hidden="true">•</span>
                <span className="text-slate-400 dark:text-[#AAB4D0]/75">{post.readTime}</span>
              </div>

              <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                <Link
                  href={`/blog/${post.slug}`}
                  className="hover:text-[#7828F5] dark:hover:text-[#12D9F5] transition-colors"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="text-sm text-slate-600 dark:text-[#AAB4D0] leading-relaxed">
                {post.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] hover:text-[#7828F5] dark:hover:text-[#12D9F5]"
              >
                Read Guide
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/${post.toolSlug}`}
                className="rounded-lg bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-[#12D9F5] hover:border-[#7828F5]"
              >
                Open {post.toolName}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

