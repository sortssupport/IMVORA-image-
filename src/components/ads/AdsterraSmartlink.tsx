import { ExternalLink } from "lucide-react";
import { ADSTERRA_SMARTLINK, OTHER_ADS_ENABLED } from "@/lib/ads-config";

/**
 * Adsterra Smartlink / Direct Link (Unit 32712986).
 * Smartlink is a direct hyperlink (no script execution, no container ID).
 * Rendered as a clearly labeled, non-intrusive sponsored card separate from tool actions.
 */
export function AdsterraSmartlink({ className = "" }: { className?: string }) {
  if (!OTHER_ADS_ENABLED || !ADSTERRA_SMARTLINK.enabled || !ADSTERRA_SMARTLINK.url) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored recommendation"
      data-ad-provider="adsterra-smartlink"
      data-ad-unit-id={ADSTERRA_SMARTLINK.unitId}
      className={`my-6 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <a
        href={ADSTERRA_SMARTLINK.url}
        target="_blank"
        rel="noopener noreferrer sponsored nofollow"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 hover:border-[#7828F5]/60 transition-colors"
      >
        <div className="space-y-0.5">
          <span className="inline-block rounded-full bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#AAB4D0]">
            Sponsored
          </span>
          <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Explore Featured Partner Offers
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl sorts-btn-secondary px-4 py-2 text-xs font-semibold">
          Visit Partner
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </a>
    </aside>
  );
}

