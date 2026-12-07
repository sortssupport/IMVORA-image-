import type { Metadata } from "next";
import { DashboardHome } from "@/components/DashboardHome";
import { TOOLS } from "@/lib/tools";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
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
        name: "IMVORA – Free Online Image Compressor, Resizer & Converter",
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
