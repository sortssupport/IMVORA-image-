import type { MetadataRoute } from "next";
import { SITEMAP_ENTRIES } from "@/lib/sitemap-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_ENTRIES.map((e) => ({
    url: e.url,
    lastModified: e.lastmod,
  }));
}
