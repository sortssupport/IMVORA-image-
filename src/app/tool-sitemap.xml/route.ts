import { TOOL_ENTRIES, urlsetResponse } from "@/lib/sitemap-data";

export function GET() {
  return urlsetResponse(TOOL_ENTRIES);
}
