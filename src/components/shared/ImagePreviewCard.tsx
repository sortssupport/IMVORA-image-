"use client";

import { Trash2 } from "lucide-react";

interface ImagePreviewCardProps {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  badge?: string;
  onRemove?: () => void;
  children?: React.ReactNode;
}

export function ImagePreviewCard({
  src,
  alt,
  title,
  subtitle,
  badge,
  onRemove,
  children,
}: ImagePreviewCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs flex flex-col justify-between space-y-3">
      <div>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl checkerboard-bg border border-slate-100 dark:border-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="h-full w-full object-contain" />
          {badge && (
            <span className="absolute top-2 left-2 rounded-lg bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white">
              {badge}
            </span>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${title}`}
              className="absolute top-2 right-2 rounded-lg bg-slate-900/75 p-1.5 text-white hover:bg-rose-600 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <p className="mt-3 truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
          {title}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{subtitle}</p>
        )}
      </div>

      {children}
    </div>
  );
}

