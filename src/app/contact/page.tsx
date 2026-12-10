import type { Metadata } from "next";
import { openGraphFor } from "@/lib/seo";
import { Mail, MessageSquare } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";

const TITLE = "Contact";
const DESCRIPTION =
  "Contact the IMVORA team by email for help with our free image tools, bug reports, feature ideas or feedback. We read every message and reply as soon as we can.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/contact",
  },
  openGraph: openGraphFor("/contact", `${TITLE} | IMVORA`, DESCRIPTION),
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Contact Us
      </h1>
      <p className="text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
        Have a feature request, bug report, or question about IMVORA? Reach out to us
        using the channels below.
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 pt-2">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs">
          <Mail className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-zinc-100">
            Email Support
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
            For general inquiries and feedback:
          </p>
          <a
            href="mailto:sortssupport@gmail.com"
            className="mt-3 inline-block text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            sortssupport@gmail.com
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs">
          <MessageSquare className="h-6 w-6 text-violet-600 dark:text-violet-400" />
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-zinc-100">
            Privacy Questions
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
            All processing runs locally in your browser—we never have access to your files.
          </p>
        </div>
      </div>

      <AdSlot slotKey="CONTACT_PAGE" />
    </div>
  );
}

