import { POST_ENTRIES, urlsetResponse } from "@/lib/sitemap-data";

export function GET() {
  return urlsetResponse(POST_ENTRIES);
}
