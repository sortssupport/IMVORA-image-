import type { Metadata } from "next";

export const SITE_URL = "https://imvora.sortstoolstack.in";

/** Shared 1200×630 social preview image (public/og-image.png). */
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "IMVORA – Free online image tools that run in your browser",
};

/**
 * Open Graph fields for one page. Next.js merges metadata shallowly, so a page that sets
 * `openGraph` replaces the layout's object entirely; this keeps siteName/locale and gives
 * each page its own og:url. The image is set explicitly because a page-level `openGraph`
 * object also drops images inherited from the layout or an opengraph-image file.
 */
export function openGraphFor(path: string, title: string, description: string): NonNullable<Metadata["openGraph"]> {
  return {
    title,
    description,
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    siteName: "IMVORA",
    locale: "en_US",
    type: "website",
    images: [OG_IMAGE],
  };
}
