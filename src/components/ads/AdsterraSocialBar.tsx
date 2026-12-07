"use client";

import Script from "next/script";
import { ADSTERRA_SOCIAL_BAR, OTHER_ADS_ENABLED } from "@/lib/ads-config";

/**
 * Loads Adsterra Social Bar (Unit 32712985) once globally before </body>.
 * Adsterra Social Bar is a floating responsive script and requires no container div.
 * Next.js Script deduplicates by id across client-side navigations and re-renders.
 */
export function AdsterraSocialBar() {
  if (
    !OTHER_ADS_ENABLED ||
    !ADSTERRA_SOCIAL_BAR.enabled ||
    !ADSTERRA_SOCIAL_BAR.scriptSrc
  ) {
    return null;
  }

  return (
    <Script
      id={`adsterra-social-bar-${ADSTERRA_SOCIAL_BAR.unitId}`}
      strategy="afterInteractive"
      data-cfasync="false"
      src={ADSTERRA_SOCIAL_BAR.scriptSrc}
    />
  );
}

