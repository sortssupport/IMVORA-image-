"use client";

import { memo, useEffect, useRef, useSyncExternalStore } from "react";
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_ENABLED,
  ADSENSE_PREVIEW_MODE,
  GOOGLE_AD_SLOTS,
  OTHER_ADS_ENABLED,
  OTHER_AD_SLOTS,
  getAdProviderForSlot,
  type AdSlotKey,
  type AdsterraSlotConfig,
  type GoogleAdSlotKey,
  type OtherAdSlotKey,
} from "@/lib/ads-config";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdSlotProps {
  slotKey: AdSlotKey;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

let adsterraBannerQueue: Promise<void> = Promise.resolve();

function enqueueAdsterraBanner(
  hostEl: HTMLElement,
  config: AdsterraSlotConfig,
  w: number,
  h: number
): void {
  adsterraBannerQueue = adsterraBannerQueue.then(
    () =>
      new Promise<void>((resolve) => {
        if (!hostEl.isConnected) {
          resolve();
          return;
        }
        hostEl.innerHTML = "";
        (window as unknown as Record<string, unknown>).atOptions = {
          key: config.key,
          format: "iframe",
          height: h,
          width: w,
          params: {},
        };
        const script = document.createElement("script");
        script.setAttribute("data-cfasync", "false");
        script.src = config.scriptSrc;
        script.onload = () => resolve();
        script.onerror = () => resolve();
        hostEl.appendChild(script);
      })
  );
}

export const AdsterraSlot = memo(function AdsterraSlot({
  slotKey,
  config,
  className = "",
}: {
  slotKey: OtherAdSlotKey;
  config: AdsterraSlotConfig;
  className?: string;
}) {
  const scriptHostRef = useRef<HTMLDivElement>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const w = config.width ?? 728;
  const h = config.height ?? 90;

  useEffect(() => {
    if (!isClient || !scriptHostRef.current) return;
    if (loadedKeyRef.current === config.key) return;

    if (config.type === "banner") {
      loadedKeyRef.current = config.key;
      enqueueAdsterraBanner(scriptHostRef.current, config, w, h);
      return;
    }

    // Native banner: ensure container exists in DOM before injecting script, and prevent duplicates
    const containerEl = document.getElementById(`container-${config.key}`);
    if (!containerEl) return;

    const existing = document.querySelector(
      `script[data-adsterra-src="${config.scriptSrc}"]`
    );
    if (existing) {
      loadedKeyRef.current = config.key;
      return;
    }

    loadedKeyRef.current = config.key;
    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    script.setAttribute("data-adsterra-src", config.scriptSrc);
    script.src = config.scriptSrc;
    scriptHostRef.current.appendChild(script);
  }, [isClient, config, w, h]);

  if (config.type === "banner") {
    return (
      <aside
        aria-label="Sponsored placement"
        data-ad-provider="adsterra"
        data-ad-unit-id={config.unitId}
        data-ad-slot-key={slotKey}
        className={`my-6 mx-auto flex w-full max-w-5xl justify-center overflow-hidden px-4 sm:px-6 lg:px-8 ${className}`}
      >
        <div
          ref={scriptHostRef}
          style={{ minHeight: `${h}px`, maxWidth: `${w}px` }}
          className="flex w-full items-center justify-center overflow-hidden"
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Sponsored placement"
      data-ad-provider="adsterra"
      data-ad-unit-id={config.unitId}
      data-ad-slot-key={slotKey}
      className={`my-6 mx-auto w-full max-w-5xl overflow-hidden px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <div ref={scriptHostRef} className="w-full min-h-[90px]">
        <div id={`container-${config.key}`} className="w-full" />
      </div>
    </aside>
  );
});

export function AdSlot({ slotKey, format = "auto", className = "" }: AdSlotProps) {
  const pushedRef = useRef(false);
  const provider = getAdProviderForSlot(slotKey);

  const googleSlotId =
    provider === "google" ? GOOGLE_AD_SLOTS[slotKey as GoogleAdSlotKey] : "";
  const otherConfig =
    provider === "other" ? OTHER_AD_SLOTS[slotKey as OtherAdSlotKey] : null;

  const isLiveGoogle = Boolean(
    provider === "google" && ADSENSE_ENABLED && ADSENSE_CLIENT_ID && googleSlotId
  );
  const isLiveOther = Boolean(
    provider === "other" && OTHER_ADS_ENABLED && otherConfig?.key && otherConfig?.scriptSrc
  );

  useEffect(() => {
    if (!isLiveGoogle || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors (e.g. ad blocker)
    }
  }, [isLiveGoogle]);

  if (isLiveGoogle) {
    return (
      <aside
        aria-label="Advertisement"
        data-ad-provider="google"
        data-ad-slot-key={slotKey}
        className={`my-6 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`}
      >
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={googleSlotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  if (isLiveOther && otherConfig) {
    return (
      <AdsterraSlot
        slotKey={slotKey as OtherAdSlotKey}
        config={otherConfig}
        className={className}
      />
    );
  }

  if (!ADSENSE_PREVIEW_MODE) {
    return null;
  }

  const slotIndex =
    provider === "google"
      ? Object.keys(GOOGLE_AD_SLOTS).indexOf(slotKey) + 1
      : Object.keys(OTHER_AD_SLOTS).indexOf(slotKey) + 1;

  const heightClass =
    format === "horizontal"
      ? "min-h-[90px]"
      : format === "rectangle"
        ? "min-h-[250px]"
        : "min-h-[110px]";

  const isGoogle = provider === "google";

  return (
    <aside
      aria-label={`Ad placement ${slotKey}`}
      data-ad-provider={provider}
      data-ad-slot-key={slotKey}
      className={`my-6 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <div
        className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-4 py-4 text-center ${heightClass} ${
          isGoogle
            ? "border-sky-400/70 bg-sky-50/70 dark:border-sky-500/35 dark:bg-sky-950/20"
            : "border-fuchsia-400/70 bg-fuchsia-50/70 dark:border-fuchsia-500/35 dark:bg-fuchsia-950/20"
        }`}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
              isGoogle
                ? "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                : "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-300"
            }`}
          >
            {isGoogle ? `Google AdSense #${slotIndex}/15` : `Adsterra #${slotIndex}/15`}
          </span>
          <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 ring-1 ring-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700">
            {slotKey}
          </code>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
          {isGoogle ? "Google AdSense" : "Adsterra"} ({format}) — configure in{" "}
          <span className="font-mono">src/lib/ads-config.ts</span>
        </p>
      </div>
    </aside>
  );
}
