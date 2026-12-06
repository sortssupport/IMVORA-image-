export type AnalyticsEventName =
  | "page_view"
  | "tool_open"
  | "tool_use"
  | "process_success"
  | "process_error"
  | "download"
  | "ad_slot_visible"
  | "ad_slot_loaded"
  | "ad_slot_error";

export interface AnalyticsPayload {
  event: AnalyticsEventName;
  path?: string;
  tool?: string;
  slotId?: string;
  provider?: string;
  count?: number;
  format?: string;
  errorType?: string;
  timestamp: number;
}

declare global {
  interface Window {
    __SORTS_ANALYTICS__?: AnalyticsPayload[];
  }
}

/**
 * Privacy-conscious client-side analytics.
 * Never records filenames, image contents, or personal identifiers.
 */
export function trackEvent(
  event: AnalyticsEventName,
  details?: Omit<AnalyticsPayload, "event" | "timestamp">
): void {
  if (typeof window === "undefined") return;

  const payload: AnalyticsPayload = {
    event,
    ...details,
    timestamp: Date.now(),
  };

  if (!window.__SORTS_ANALYTICS__) {
    window.__SORTS_ANALYTICS__ = [];
  }
  window.__SORTS_ANALYTICS__.push(payload);

  window.dispatchEvent(new CustomEvent("sorts:analytics", { detail: payload }));
}

