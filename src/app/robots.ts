import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: "https://immova.sortstoolstack.in/sitemap.xml",
    host: "https://immova.sortstoolstack.in",
  };
}

