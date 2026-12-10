import { TOOLS } from "@/lib/tools";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { COMPRESS_LANDING_PAGES } from "@/lib/compress-landing";

export const BASE_URL = "https://imvora.sortstoolstack.in";

/**
 * Date the site pages and tool pages last changed meaningfully.
 * Bump this when their content changes, so <lastmod> stays accurate;
 * Google ignores lastmod values that change without real edits.
 */
export const SITE_LAST_UPDATED = "2026-12-07";

export interface SitemapEntry {
  url: string;
  lastmod: string;
}

export const PAGE_ENTRIES: SitemapEntry[] = [
  "",
  "/blog",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
].map((path) => ({ url: `${BASE_URL}${path}`, lastmod: SITE_LAST_UPDATED }));

/** Date the size-specific compressor pages (/compress-image-to-*) last changed. */
export const COMPRESS_PAGES_LAST_UPDATED = "2026-12-10";

/** Date the QR Code & Generators tool pages last changed. */
export const GENERATORS_LAST_UPDATED = "2026-12-09";

/** Tool pages whose content changed after their category's date. */
const TOOL_LAST_UPDATED: Partial<Record<string, string>> = {
  "image-watermark": "2026-12-10",
};

export const TOOL_ENTRIES: SitemapEntry[] = [
  ...TOOLS.map((tool) => ({
    url: `${BASE_URL}/${tool.slug}`,
    lastmod:
      TOOL_LAST_UPDATED[tool.slug] ??
      (tool.category === "QR Code & Generators" ? GENERATORS_LAST_UPDATED : SITE_LAST_UPDATED),
  })),
  ...COMPRESS_LANDING_PAGES.map((page) => ({
    url: `${BASE_URL}/${page.slug}`,
    lastmod: COMPRESS_PAGES_LAST_UPDATED,
  })),
];

export const POST_ENTRIES: SitemapEntry[] = BLOG_POSTS.map((post) => ({
  url: `${BASE_URL}/blog/${post.slug}`,
  lastmod: post.publishedAt,
}));

/** Child sitemaps listed in /sitemap-index.xml. */
export const SITEMAP_GROUPS = [
  { path: "/page-sitemap.xml", entries: PAGE_ENTRIES },
  { path: "/tool-sitemap.xml", entries: TOOL_ENTRIES },
  { path: "/post-sitemap.xml", entries: POST_ENTRIES },
] as const;

function latest(entries: SitemapEntry[]): string {
  return entries.reduce((max, e) => (e.lastmod > max ? e.lastmod : max), "");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function xmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

export function urlsetResponse(entries: SitemapEntry[]): Response {
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.url)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`,
    )
    .join("\n");
  return xmlResponse(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}

export function sitemapIndexResponse(): Response {
  const items = SITEMAP_GROUPS.map(
    (g) =>
      `  <sitemap>\n    <loc>${BASE_URL}${g.path}</loc>\n    <lastmod>${latest([...g.entries])}</lastmod>\n  </sitemap>`,
  ).join("\n");
  return xmlResponse(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`,
  );
}
