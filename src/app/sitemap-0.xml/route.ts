import { SITEMAP_ENTRIES, urlsetResponse } from "@/lib/sitemap-data";

export function GET() {
  return urlsetResponse(SITEMAP_ENTRIES);
}
