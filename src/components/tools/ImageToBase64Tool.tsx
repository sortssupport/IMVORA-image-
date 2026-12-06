"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, FileCode2, Loader2, Plus, Trash2 } from "lucide-react";
import { useUploadedImages } from "@/context/ImageContext";
import {
  downloadBlob,
  formatBytes,
  getFileBaseName,
  readFileAsDataUrl,
} from "@/lib/image-processing";
import { Dropzone } from "@/components/Dropzone";

type OutputView = "data-url" | "raw-base64" | "html" | "css";

interface EncodedItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  previewUrl: string;
  dataUrl: string;
  rawBase64: string;
}

const PREVIEW_CHAR_LIMIT = 100_000;

export function ImageToBase64Tool() {
  const { images, addFiles, removeImage, clearImages } = useUploadedImages();
  const [encoded, setEncoded] = useState<EncodedItem[]>([]);
  const [encoding, setEncoding] = useState(false);
  const [outputView, setOutputView] = useState<OutputView>("data-url");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;

    async function encodeAll() {
      if (images.length === 0) {
        setEncoded([]);
        return;
      }
      setEncoding(true);
      const list: EncodedItem[] = [];

      for (const item of images) {
        if (cancelled) break;
        const dataUrl = await readFileAsDataUrl(item.file);
        const commaIdx = dataUrl.indexOf(",");
        const rawBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
        const mimeMatch = dataUrl.match(/^data:([^;]+);base64,/);
        const mimeType = item.type || (mimeMatch ? mimeMatch[1] : "application/octet-stream");

        list.push({
          id: item.id,
          name: item.name,
          mimeType,
          size: item.size,
          previewUrl: item.previewUrl,
          dataUrl,
          rawBase64,
        });

        // Yield to main thread between large files to keep UI responsive
        await new Promise((r) => setTimeout(r, 0));
      }

      if (!cancelled) {
        setEncoded(list);
        setEncoding(false);
      }
    }

    encodeAll();
    return () => {
      cancelled = true;
    };
  }, [images]);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownloadTxt = (item: EncodedItem) => {
    const content = outputView === "raw-base64" ? item.rawBase64 : item.dataUrl;
    const suffix = outputView === "raw-base64" ? "base64" : "data-url";
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    downloadBlob(blob, `${getFileBaseName(item.name)}-${suffix}.txt`);
  };

  if (images.length === 0) {
    return (
      <Dropzone
        onFilesSelected={addFiles}
        multiple
        accept="image/*"
        title="Drag & drop images to encode to Base64"
        subtitle="Supports JPG, PNG, WebP, GIF, SVG, and more. Encodes exact original file bytes locally."
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Bar: Output Mode + Add More + Clear Output */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1">
            Output Format:
          </span>
          {(
            [
              { id: "data-url", label: "Data URL" },
              { id: "raw-base64", label: "Raw Base64" },
              { id: "html", label: "HTML <img>" },
              { id: "css", label: "CSS url()" },
            ] as { id: OutputView; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOutputView(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                outputView === tab.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {encoding && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 mr-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Encoding...
            </span>
          )}
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
            <Plus className="h-3.5 w-3.5" />
            Add More
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setEncoded([]);
              setExpandedIds({});
              clearImages();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Output
          </button>
        </div>
      </div>

      {/* Format distinction hint */}
      <p className="text-xs text-slate-500 dark:text-zinc-400 px-1">
        <strong>Data URL</strong> includes the{" "}
        <code className="font-mono">data:&lt;mime&gt;;base64,</code> prefix for direct use in{" "}
        <code className="font-mono">src</code> or CSS. <strong>Raw Base64</strong> contains only the
        encoded payload. Original file bytes are never altered.
      </p>

      {/* Encoded Cards */}
      {encoded.map((item) => {
        const htmlSnippet = `<img src="${item.dataUrl}" alt="${item.name}" />`;
        const cssSnippet = `background-image: url("${item.dataUrl}");`;
        const activeText =
          outputView === "raw-base64"
            ? item.rawBase64
            : outputView === "html"
            ? htmlSnippet
            : outputView === "css"
            ? cssSnippet
            : item.dataUrl;

        const isLarge = activeText.length > PREVIEW_CHAR_LIMIT;
        const isExpanded = Boolean(expandedIds[item.id]);
        const displayedText =
          isLarge && !isExpanded
            ? `${activeText.slice(0, PREVIEW_CHAR_LIMIT)}\n\n... [Truncated in preview for smooth scrolling — full ${activeText.length.toLocaleString()} characters will be copied or downloaded]`
            : activeText;

        return (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs space-y-4"
          >
            {/* Header Info */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.name}
                  className="h-14 w-14 rounded-xl object-cover checkerboard-bg border border-slate-200 dark:border-zinc-700 shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {item.name}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                    <span className="rounded-md bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                      {item.mimeType}
                    </span>
                    <span>File Size: {formatBytes(item.size)}</span>
                    <span>•</span>
                    <span>Base64 Length: {item.rawBase64.length.toLocaleString()} chars</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeImage(item.id)}
                className="rounded-lg p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                <FileCode2 className="h-3.5 w-3.5" />
                {outputView === "raw-base64"
                  ? "Raw Base64 Payload"
                  : outputView === "html"
                  ? "HTML <img> Tag"
                  : outputView === "css"
                  ? "CSS Background Rule"
                  : "Data URL (data:...;base64,...)"}
              </span>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyText(`${item.id}-raw`, item.rawBase64)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer"
                >
                  {copiedKey === `${item.id}-raw` ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === `${item.id}-raw` ? "Copied Base64!" : "Copy Base64"}
                </button>

                <button
                  type="button"
                  onClick={() => copyText(`${item.id}-data`, item.dataUrl)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
                >
                  {copiedKey === `${item.id}-data` ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === `${item.id}-data` ? "Copied Data URL!" : "Copy Data URL"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadTxt(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download TXT
                </button>
              </div>
            </div>

            {/* Scrollable Output Box */}
            <textarea
              readOnly
              rows={6}
              value={displayedText}
              aria-label={`Encoded output for ${item.name}`}
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-3.5 text-xs font-mono text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-y"
            />

            {isLarge && (
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>
                  Large output ({activeText.length.toLocaleString()} chars) — preview truncated to
                  keep scrolling fast.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedIds((prev) => ({ ...prev, [item.id]: !isExpanded }))
                  }
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  {isExpanded ? "Collapse Preview" : "Show Full Text"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
