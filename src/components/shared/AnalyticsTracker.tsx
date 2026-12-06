"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

export function AnalyticsTracker({ toolSlug }: { toolSlug?: string }) {
  const pathname = usePathname();

  useEffect(() => {
    trackEvent("page_view", { path: pathname });
    if (toolSlug) {
      trackEvent("tool_open", { tool: toolSlug, path: pathname });
    }
  }, [pathname, toolSlug]);

  return null;
}

