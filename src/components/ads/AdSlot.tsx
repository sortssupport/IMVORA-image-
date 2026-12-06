import { ADS_CONFIG, type AdPlacement } from "@/lib/ads-config";

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const PLACEMENT_SIZES: Record<AdPlacement, string> = {
  header: "min-h-[60px] max-w-4xl mx-auto",
  "below-hero": "min-h-[90px] max-w-5xl mx-auto",
  "between-tools": "min-h-[90px] max-w-6xl mx-auto",
  sidebar: "min-h-[250px] w-full",
  "below-results": "min-h-[90px] w-full",
  footer: "min-h-[90px] max-w-5xl mx-auto",
};

/**
 * Responsive ad placement container.
 * Renders nothing while ADS_CONFIG.enabled is false.
 * Kept strictly separated from tool action buttons to prevent accidental clicks.
 */
export function AdSlot({ placement, className = "" }: AdSlotProps) {
  if (!ADS_CONFIG.enabled || !ADS_CONFIG.placements[placement]) {
    return null;
  }

  return (
    <aside
      aria-label={`Advertisement (${placement})`}
      data-ad-placement={placement}
      className={`my-6 flex items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/40 px-4 py-3 text-xs text-slate-400 dark:text-zinc-500 ${PLACEMENT_SIZES[placement]} ${className}`}
    >
      <span>Ad Placement • {placement}</span>
    </aside>
  );
}

