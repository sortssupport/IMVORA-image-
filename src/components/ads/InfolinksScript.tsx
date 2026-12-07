"use client";

import Script from "next/script";
import { INFOLINKS_CONFIG } from "@/lib/ads-config";

/**
 * Loads Infolinks (PID 3450365, WSID 0) once globally before </body>.
 * Sets infolinks_pid and infolinks_wsid on window before executing infolinks_main.js.
 * Next.js Script deduplicates by id across client-side navigations and re-renders.
 */
export function InfolinksScript() {
  if (!INFOLINKS_CONFIG.enabled || !INFOLINKS_CONFIG.pid) {
    return null;
  }

  return (
    <>
      <Script id="infolinks-vars" strategy="afterInteractive">
        {`var infolinks_pid = ${INFOLINKS_CONFIG.pid}; var infolinks_wsid = ${INFOLINKS_CONFIG.wsid};`}
      </Script>
      <Script
        id={`infolinks-main-${INFOLINKS_CONFIG.pid}`}
        strategy="afterInteractive"
        src={INFOLINKS_CONFIG.scriptSrc}
      />
    </>
  );
}

