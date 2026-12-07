import type { Metadata } from "next";
import Link from "next/link";
import { Cpu, Lock, Zap } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about IMVORA, a privacy-first online image processing suite that runs 100% in your browser.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        About IMVORA
      </h1>
      <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed">
        IMVORA was built with a simple belief: everyday image editing should be fast,
        accessible, and completely private—without forcing you to upload personal photos to a
        stranger&apos;s server.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {[
          {
            icon: Lock,
            title: "Privacy by Architecture",
            text: "There is no backend image storage, no database, and no user tracking. Your files never leave your device.",
          },
          {
            icon: Cpu,
            title: "Powered by Web APIs",
            text: "Modern HTML5 Canvas, Blob, and FileReader APIs let your browser compress, crop, and convert images natively.",
          },
          {
            icon: Zap,
            title: "Zero Friction",
            text: "No accounts, no watermarks, and no upload queues. Open a tool, drop your files, and download instantly.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs"
            >
              <Icon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-zinc-100">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {item.text}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-10">
        <Link
          href="/#all-tools"
          className="inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Explore All Tools
        </Link>
      </div>

      <AdSlot slotKey="ABOUT_PAGE" />
    </div>
  );
}

