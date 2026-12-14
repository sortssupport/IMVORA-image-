import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/sitemap-index.xml", "/sitemap-0.xml"],
      },
    ],
    sitemap: "https://imvora.sortstoolstack.in/sitemap-index.xml",
  };
}

