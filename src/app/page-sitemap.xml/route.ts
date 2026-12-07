import { PAGE_ENTRIES, urlsetResponse } from "@/lib/sitemap-data";

export function GET() {
  return urlsetResponse(PAGE_ENTRIES);
}
