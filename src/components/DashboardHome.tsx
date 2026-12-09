"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Trash2,
  X,
} from "lucide-react";
import { TOOL_CATEGORIES, TOOLS, type ToolCategory } from "@/lib/tools";
import { COMPRESS_LANDING_PAGES } from "@/lib/compress-landing";
import { formatBytes } from "@/lib/image-processing";
import { useUploadedImages } from "@/context/ImageContext";
import { Dropzone } from "./Dropzone";
import { ToolCard } from "./ToolCard";
import { ToolIcon } from "./ToolIcon";
import { AdSlot } from "./ads/AdSlot";
import { WaveDotsBackground } from "./WaveDotsBackground";

export function DashboardHome() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "All">("All");
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCategory =
        selectedCategory === "All" || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="w-full">
      <AdSlot slotKey="HOME_HEADER" format="horizontal" />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-slate-50/70 dark:bg-[#03051C]">
        <WaveDotsBackground />
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-5xl">
              Free Online{" "}
              <span className="sorts-gradient-text">Photo Compressor</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-lg font-semibold text-slate-800 dark:text-[#F8FAFC]">
              Compress Images to 20KB, 50KB, 100KB and More
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-base text-slate-600 dark:text-[#AAB4D0] leading-relaxed">
              Shrink JPG, PNG and WebP photos in seconds, plus resize, convert and edit them.
              Free, secure and private: everything runs in your browser.
            </p>
          </div>

          {/* Main Upload / Dropzone */}
          <div className="mt-10">
            <Dropzone
              onFilesSelected={addFiles}
              multiple
              title="Drop photos here to compress or edit"
              subtitle="Drag and drop one or multiple images, or click Browse Files. Then pick a target size or any tool below."
            />
          </div>

          {/* Compress-to-size shortcuts */}
          <nav
            aria-label="Compress to a target size"
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            <span className="text-xs font-medium text-slate-500 dark:text-[#AAB4D0] mr-1">
              Compress to:
            </span>
            {COMPRESS_LANDING_PAGES.map((page) => (
              <Link
                key={page.slug}
                href={`/${page.slug}`}
                className="rounded-lg sorts-btn-secondary border px-3 py-1.5 text-xs font-semibold transition-colors"
              >
                {page.targetKb} KB
              </Link>
            ))}
            <Link
              href="/image-compressor"
              className="rounded-lg sorts-btn-secondary border px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              Custom size
            </Link>
          </nav>

          {/* Live Uploaded Images Strip */}
          {images.length > 0 && (
            <div className="mt-6 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/70 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {images.length} {images.length === 1 ? "Image" : "Images"} Ready in Workspace
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Pick a tool below to open it with your uploaded images preloaded.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearImages}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {images.map((item) => (
                  <div
                    key={item.id}
                    className="group relative rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => removeImage(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="absolute -top-2 -right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white shadow hover:bg-rose-600 transition-colors cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <div className="aspect-square w-full overflow-hidden rounded-lg checkerboard-bg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-1.5 truncate text-[11px] font-medium text-slate-700 dark:text-zinc-300">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500">
                      {formatBytes(item.size)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 mr-1">
                  Quick launch:
                </span>
                {TOOLS.slice(0, 6).map((t) => (
                  <Link
                    key={t.slug}
                    href={`/${t.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                  >
                    <ToolIcon name={t.icon} className="h-3.5 w-3.5" />
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <AdSlot slotKey="HOME_HERO_BELOW" />

      {/* Search, Categories & Popular Tools */}
      <section id="all-tools" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Popular Image Tools
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
              Compress, convert, crop and enhance images, or create QR codes, barcodes and passwords, all locally.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all image tools..."
              aria-label="Search all image tools"
              className="w-full rounded-xl sorts-input py-2.5 pl-10 pr-4 text-sm placeholder:text-slate-400 dark:placeholder:text-[#AAB4D0]/60 shadow-xs"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter tools by category"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "All"}
            onClick={() => setSelectedCategory("All")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] ${
              selectedCategory === "All"
                ? "sorts-gradient text-white shadow-sm shadow-[#7828F5]/25"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D122B] dark:text-[#AAB4D0] dark:border dark:border-[#252B48] dark:hover:border-[#7828F5]"
            }`}
          >
            All Tools ({TOOLS.length})
          </button>
          {TOOL_CATEGORIES.map((category) => {
            const count = TOOLS.filter((t) => t.category === category).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] ${
                  active
                    ? "sorts-gradient text-white shadow-sm shadow-[#7828F5]/25"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D122B] dark:text-[#AAB4D0] dark:border dark:border-[#252B48] dark:hover:border-[#7828F5]"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        {/* Tool Grid */}
        {filteredTools.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTools.slice(0, 6).map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>

            {filteredTools.length > 6 && (
              <>
                <AdSlot slotKey="HOME_TOOLS_BETWEEN" />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTools.slice(6).map((tool) => (
                    <ToolCard key={tool.slug} tool={tool} />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 p-10 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              No tools matched &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
              Try a different keyword or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="mt-4 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      <AdSlot slotKey="HOME_CONTENT_MIDDLE" />

      {/* Photo compression explainer */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl sorts-card p-6 sm:p-10 space-y-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              How the IMVORA Photo Compressor Works
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
              A photo straight from a phone camera is often 2–5 MB, far more than most websites,
              forms and email services need. Compressing it removes detail your eye cannot see and
              stores the rest more efficiently, so the file becomes many times smaller while the
              picture looks the same.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 text-sm">
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Hit an exact file size
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                Choose a target like 20 KB, 50 KB or 100 KB and IMVORA searches for the highest
                quality that fits under it, shrinking dimensions only if it has to. Ideal for exam
                and job application forms with strict upload limits.
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                JPG, PNG and WebP
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                JPG and WebP use lossy compression, which gives the biggest savings for photos.
                PNG is lossless, so for strict size targets IMVORA converts it to JPG, or WebP when
                the image has transparency. AVIF is supported too.
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Check quality before you download
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                Every result has a Before &amp; After comparison with zoom, so you can confirm the
                compressed photo still looks right. Compress many photos at once and download them
                as a single ZIP.
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-[#AAB4D0]">
            Start with the{" "}
            <Link
              href="/image-compressor"
              className="font-semibold text-[#7828F5] dark:text-[#12D9F5] hover:underline"
            >
              Image Compressor
            </Link>
            , jump straight to{" "}
            {COMPRESS_LANDING_PAGES.map((page, i) => (
              <span key={page.slug}>
                <Link
                  href={`/${page.slug}`}
                  className="font-semibold text-[#7828F5] dark:text-[#12D9F5] hover:underline"
                >
                  {page.targetKb}KB
                </Link>
                {i < COMPRESS_LANDING_PAGES.length - 2
                  ? ", "
                  : i === COMPRESS_LANDING_PAGES.length - 2
                    ? " or "
                    : ""}
              </span>
            ))}
            , or read{" "}
            <Link
              href="/blog/how-to-reduce-jpg-size-without-losing-quality"
              className="font-semibold text-[#7828F5] dark:text-[#12D9F5] hover:underline"
            >
              how to reduce JPG size without losing quality
            </Link>
            .
          </p>
        </div>
      </section>

      {/* SEO Overview: Privacy, Supported Formats & Guides */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl sorts-card p-6 sm:p-10 space-y-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              Why Choose IMVORA Online Image Tools?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
              IMVORA (by SORTS ToolStack) brings {TOOLS.length} fast, browser-based tools into one
              clean workspace. Whether you need to compress an image under 50 KB for an exam form,
              resize photos to exact pixel dimensions, convert between JPG, PNG, WebP, and AVIF,
              remove a photo background, erase a watermark, or prepare a compliant passport photo,
              every step runs locally inside your browser with zero server uploads.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 text-sm">
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                100% Browser-Side Privacy
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                All {TOOLS.length} tools process your images and data on your own device using HTML5 Canvas, Web Workers, and
                local WebAssembly. Your photos are never uploaded to or stored on any external server.
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Supported Formats
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                Work seamlessly with JPEG/JPG, PNG (with transparency), WebP, AVIF, and Base64 data
                URIs. Export print-ready passport sheets or batch-download results as a ZIP archive.
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Step-by-Step Image Guides
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
                Learn how to hit strict 50 KB or 100 KB targets, choose between JPG, PNG, and WebP,
                and prepare official passport photos in our{" "}
                <Link
                  href="/blog"
                  className="font-semibold text-[#7828F5] dark:text-[#12D9F5] hover:underline"
                >
                  IMVORA Image Guides
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <AdSlot slotKey="ALL_TOOLS_BOTTOM" />
      <AdSlot slotKey="HOME_FOOTER" format="horizontal" />
    </div>
  );
}
