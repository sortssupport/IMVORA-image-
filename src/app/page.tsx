import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { DashboardHome } from "@/components/DashboardHome";
import { TOOLS } from "@/lib/tools";

const HOME_TITLE = "Photo Compressor – Compress Images Online Free | IMVORA";
const HOME_DESCRIPTION =
  "Compress JPG, PNG and WebP images online for free with IMVORA. Reduce image size to 20KB, 50KB, 100KB or your desired size while maintaining quality.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "https://imvora.sortstoolstack.in",
    siteName: "IMVORA",
    locale: "en_US",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "IMVORA — SORTS ToolStack",
        alternateName: ["IMVORA", "IMVORA Image Tools"],
        url: "https://imvora.sortstoolstack.in",
        logo: "https://imvora.sortstoolstack.in/imvora-icon.png",
        email: "sortssupport@gmail.com",
      },
      {
        "@type": "WebSite",
        name: "IMVORA",
        alternateName: ["IMVORA Image Tools", "SORTS ToolStack"],
        url: "https://imvora.sortstoolstack.in",
        description:
          "IMVORA offers free online image compression, resizing, cropping, JPG to PNG, PNG to JPG, WebP and AVIF conversion, background removal, passport photo creation and more.",
      },
      {
        "@type": "WebPage",
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        url: "https://imvora.sortstoolstack.in",
        isPartOf: { "@id": "https://imvora.sortstoolstack.in" },
      },
      {
        "@type": "ItemList",
        name: "IMVORA Image Tools",
        itemListElement: TOOLS.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: `https://imvora.sortstoolstack.in/${tool.slug}`,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DashboardHome />
    </>
  );
}
