import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8 text-center space-y-6">
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl sorts-gradient text-white shadow-lg shadow-[#7828F5]/25">
        <Compass className="h-7 w-7" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#7828F5] dark:text-[#12D9F5]">
          404 — Page Not Found
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-[#AAB4D0]">
          The link may be outdated or mistyped. Jump back to all IMVORA image tools or browse our
          popular utilities below.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl sorts-btn-primary px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/image-compressor"
          className="rounded-xl sorts-btn-secondary px-4 py-2.5 text-sm font-semibold"
        >
          Image Compressor
        </Link>
        <Link
          href="/passport-photo-maker"
          className="rounded-xl sorts-btn-secondary px-4 py-2.5 text-sm font-semibold"
        >
          Passport Photo Maker
        </Link>
        <Link
          href="/blog"
          className="rounded-xl sorts-btn-secondary px-4 py-2.5 text-sm font-semibold"
        >
          Image Guides
        </Link>
      </div>
    </div>
  );
}

