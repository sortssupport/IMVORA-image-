"use client";

import { AlertTriangle, X } from "lucide-react";

interface ErrorBannerProps {
  messages: string[];
  onDismiss?: () => void;
  variant?: "warning" | "error";
}

export function ErrorBanner({
  messages,
  onDismiss,
  variant = "warning",
}: ErrorBannerProps) {
  if (messages.length === 0) return null;

  const styles =
    variant === "error"
      ? "border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200"
      : "border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200";

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-4 text-sm flex items-start justify-between gap-3 ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
        <ul className="space-y-1 text-xs sm:text-sm">
          {messages.map((msg, i) => (
            <li key={i}>{msg}</li>
          ))}
        </ul>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

