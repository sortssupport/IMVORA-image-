import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => {
    const sitemapPaths = [
      "/sitemap-index.xml",
      "/sitemap-0.xml",
      "/sitemap.xml",
      "/page-sitemap.xml",
      "/tool-sitemap.xml",
      "/post-sitemap.xml",
    ];
    const sitemapHeaders = [
      { key: "Content-Type", value: "application/xml; charset=utf-8" },
      { key: "X-Robots-Tag", value: "noindex" },
      { key: "Cache-Control", value: "public, max-age=3600" },
    ];

    return sitemapPaths.map((source) => ({
      source,
      headers: sitemapHeaders,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
