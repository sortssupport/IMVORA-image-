"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Copy, LifeBuoy, Mail, MessageSquareWarning, Send, X } from "lucide-react";

const SUPPORT_EMAIL = "sortssupport@gmail.com";

const ISSUE_CATEGORIES = [
  "Tool not working / Error",
  "File size / Quality issue",
  "Slow or stuck processing",
  "UI / Display problem",
  "Feature request",
  "Other",
];

export function IssueReportWidget() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(ISSUE_CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const buildReportBody = () => {
    const lines = [
      `Page / Tool: ${pathname}`,
      `Category: ${category}`,
      userEmail.trim() ? `Reply Email: ${userEmail.trim()}` : null,
      "",
      "Issue Description:",
      message.trim(),
    ].filter((line): line is string => line !== null);
    return lines.join("\n");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const subject = encodeURIComponent(`[IMVORA Issue] ${category} (${pathname})`);
    const body = encodeURIComponent(buildReportBody());
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${SUPPORT_EMAIL}\nSubject: [IMVORA Issue] ${category} (${pathname})\n\n${buildReportBody()}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSubmitted(false);
  };

  return (
    <>
      {/* Highlighted global banner above footer on every page */}
      <section
        aria-label="Issue support notice"
        className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-[#12D9F5]/40 bg-gradient-to-r from-[#2D7CF6]/10 via-[#7828F5]/10 to-[#D916D1]/10 p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
          <div className="flex items-start sm:items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sorts-gradient text-white shadow-sm">
              <LifeBuoy className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Facing any issue? Tell us what happened — we&apos;ll fix it!
              </p>
              <p className="text-xs text-slate-600 dark:text-[#AAB4D0]">
                If something didn&apos;t work as expected on this page, share the issue with us directly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl sorts-btn-primary px-4 py-2.5 text-xs font-semibold shadow-md cursor-pointer"
          >
            <MessageSquareWarning className="h-4 w-4" />
            Report an Issue
          </button>
        </div>
      </section>

      {/* Highlighted floating quick-access button on all pages */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Facing an issue? Send us a message"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full sorts-gradient px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#7828F5]/35 ring-2 ring-white/40 hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
      >
        <MessageSquareWarning className="h-4 w-4 shrink-0" />
        <span>Facing an issue?</span>
      </button>

      {/* Issue Report Modal */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report an issue or send feedback"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={handleClose}
        >
          <div
            className="w-full max-w-lg rounded-2xl sorts-card p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sorts-gradient text-white">
                  <MessageSquareWarning className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    Report an Issue
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#AAB4D0]">
                    Tell us what you faced on <code className="font-mono text-[#12D9F5]">{pathname}</code> and we&apos;ll fix it.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close issue dialog"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#080B22] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  What kind of issue did you face?
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl sorts-input px-3 py-2 text-xs font-medium"
                >
                  {ISSUE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Describe the issue <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Example: I uploaded a 500 KB JPEG and selected Under 50 KB, and..."
                  className="w-full rounded-xl sorts-input px-3 py-2 text-xs leading-relaxed resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Your Email <span className="font-normal text-slate-400">(Optional, so we can inform you once fixed)</span>
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl sorts-input px-3 py-2 text-xs"
                />
              </div>

              {submitted && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
                  <p className="font-semibold">
                    Your email app was opened with your issue report!
                  </p>
                  <p>
                    If your email app didn&apos;t open, click &ldquo;Copy Details&rdquo; below and email it to{" "}
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="underline font-semibold">
                      {SUPPORT_EMAIL}
                    </a>.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={!message.trim()}
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl sorts-btn-secondary px-3 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Details
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="inline-flex items-center gap-1.5 rounded-xl sorts-btn-secondary px-3 py-2 text-xs font-semibold"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email Directly
                  </a>
                  <button
                    type="submit"
                    disabled={!message.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl sorts-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Message
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

