"use client";

import Script from "next/script";
import { ADSTERRA_POPUNDER, OTHER_ADS_ENABLED } from "@/lib/ads-config";

/**
 * Loads Adsterra Popunder (Unit 32712984) once globally after hydration.
 * Kept separate from in-page AdSlot containers; Next.js Script deduplicates by id
 * across client-side navigations and React re-renders.
 */
export function AdsterraPopunder() {
  if (!OTHER_ADS_ENABLED || !ADSTERRA_POPUNDER.enabled || !ADSTERRA_POPUNDER.scriptSrc) {
    return null;
  }

  return (
    <Script
      id={`adsterra-popunder-${ADSTERRA_POPUNDER.unitId}`}
      strategy="afterInteractive"
      data-cfasync="false"
      src={ADSTERRA_POPUNDER.scriptSrc}
    />
  );
}

