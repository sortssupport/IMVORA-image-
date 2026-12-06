export type AdPlacement =
  | "header"
  | "below-hero"
  | "between-tools"
  | "sidebar"
  | "below-results"
  | "footer";

export const ADS_CONFIG: {
  enabled: boolean;
  placements: Record<AdPlacement, boolean>;
} = {
  // Keep false until an advertising provider approves the site.
  enabled: false,
  placements: {
    header: true,
    "below-hero": true,
    "between-tools": true,
    sidebar: true,
    "below-results": true,
    footer: true,
  },
};

