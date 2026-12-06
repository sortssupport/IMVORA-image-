"use client";

import { Archive, Download, Loader2 } from "lucide-react";

interface DownloadActionsProps {
  onDownload?: () => void;
  downloadLabel?: string;
  onDownloadZip?: () => void;
  zipLabel?: string;
  zipping?: boolean;
  disabled?: boolean;
}

export function DownloadActions({
  onDownload,
  downloadLabel = "Download",
  onDownloadZip,
  zipLabel = "Download All as ZIP",
  zipping = false,
  disabled = false,
}: DownloadActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onDownload && (
        <button
          type="button"
          disabled={disabled}
          onClick={onDownload}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          {downloadLabel}
        </button>
      )}
      {onDownloadZip && (
        <button
          type="button"
          disabled={disabled || zipping}
          onClick={onDownloadZip}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {zipping ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Archive className="h-3.5 w-3.5" />
          )}
          {zipLabel}
        </button>
      )}
    </div>
  );
}

