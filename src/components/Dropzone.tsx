"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FolderOpen, Lock } from "lucide-react";

interface DropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
  multiple?: boolean;
  accept?: string;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  buttonLabel?: string;
}

export function Dropzone({
  onFilesSelected,
  multiple = true,
  accept = "image/*",
  title = "Drag & drop your images here",
  subtitle = "Supports PNG, JPG, WebP, AVIF, GIF, BMP, and SVG",
  compact = false,
  buttonLabel = "Browse Files",
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = "";
    }
  };

  const triggerBrowse = () => {
    inputRef.current?.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerBrowse();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload images by dragging and dropping or pressing Enter to browse files"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onKeyDown={handleKeyDown}
      onClick={triggerBrowse}
      className={`group relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] ${
        compact ? "p-6" : "p-8 sm:p-12"
      } ${
        isDragging
          ? "border-[#12D9F5] bg-[#12D9F5]/10 dark:bg-[#0D122B] scale-[1.01] shadow-[0_0_28px_rgba(18,217,245,0.2)]"
          : "border-[#7828F5]/45 dark:border-[#252B48] bg-white dark:bg-[#080B22]/90 hover:border-[#7828F5] dark:hover:border-[#7828F5]/80 hover:shadow-[0_0_24px_rgba(120,40,245,0.12)]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        aria-label={title}
        tabIndex={-1}
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="sr-only"
      />

      <div className="flex flex-col items-center justify-center text-center">
        <div
          className={`flex items-center justify-center rounded-2xl sorts-gradient text-white shadow-md shadow-[#7828F5]/25 transition-transform duration-150 group-hover:scale-105 ${
            compact ? "h-11 w-11 mb-3" : "h-14 w-14 mb-4"
          }`}
        >
          <UploadCloud className={compact ? "h-5 w-5" : "h-7 w-7"} />
        </div>

        <p
          className={`font-semibold text-slate-900 dark:text-[#F8FAFC] ${
            compact ? "text-base" : "text-lg sm:text-xl"
          }`}
        >
          {title}
        </p>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-[#AAB4D0] max-w-md">
          {subtitle}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerBrowse();
            }}
            className="inline-flex items-center gap-2 rounded-xl sorts-btn-primary px-5 py-2.5 text-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5]"
          >
            <FolderOpen className="h-4 w-4" />
            {buttonLabel}
          </button>
        </div>

        <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#AAB4D0]/75">
          <Lock className="h-3.5 w-3.5 text-[#12D9F5]" />
          Files stay on your device — nothing is ever uploaded
        </p>
      </div>
    </div>
  );
}
