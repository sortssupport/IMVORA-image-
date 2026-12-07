import type { MetadataRoute } from "next";
import { PAGE_ENTRIES, POST_ENTRIES, TOOL_ENTRIES } from "@/lib/sitemap-data";

/** Full list of every page, kept at /sitemap.xml alongside the split sitemaps. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [...PAGE_ENTRIES, ...TOOL_ENTRIES, ...POST_ENTRIES].map((e) => ({
    url: e.url,
    lastModified: e.lastmod,
  }));
}
