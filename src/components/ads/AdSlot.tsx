"use client";

import { useEffect, useRef } from "react";
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_ENABLED,
  ADSENSE_PREVIEW_MODE,
  GOOGLE_AD_SLOTS,
  type GoogleAdSlotKey,
} from "@/lib/ads-config";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdSlotProps {
  slotKey: GoogleAdSlotKey;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

export function AdSlot({ slotKey, format = "auto", className = "" }: AdSlotProps) {
  const pushedRef = useRef(false);
  const adSlotId = GOOGLE_AD_SLOTS[slotKey];

  useEffect(() => {
    if (!ADSENSE_ENABLED || !ADSENSE_CLIENT_ID || !adSlotId || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors (e.g. ad blocker)
    }
  }, [adSlotId]);

  const isLiveAd = Boolean(ADSENSE_ENABLED && ADSENSE_CLIENT_ID && adSlotId);

  if (!isLiveAd) {
    if (!ADSENSE_PREVIEW_MODE) {
      return null;
    }

    const slotNumber = Object.keys(GOOGLE_AD_SLOTS).indexOf(slotKey) + 1;
    const heightClass =
      format === "horizontal"
        ? "min-h-[90px]"
        : format === "rectangle"
          ? "min-h-[250px]"
          : "min-h-[110px]";

    return (
      <aside
        aria-label={`Ad placement ${slotKey}`}
        data-ad-slot-key={slotKey}
        className={`my-6 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`}
      >
        <div
          className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-indigo-300/80 bg-slate-50/80 px-4 py-4 text-center dark:border-indigo-500/35 dark:bg-zinc-900/50 ${heightClass}`}
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              Ad Slot #{slotNumber} of 30
            </span>
            <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 ring-1 ring-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700">
              {slotKey}
            </code>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            Google AdSense ({format}) — paste slot ID in{" "}
            <span className="font-mono">src/lib/ads-config.ts</span>
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot-key={slotKey}
      className={`my-6 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={adSlotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
