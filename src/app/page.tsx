import { DashboardHome } from "@/components/DashboardHome";
import { TOOLS } from "@/lib/tools";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "IMVORA",
        url: "https://immova.sortstoolstack.in",
        description:
          "Free, private, browser-side online image tools: compressor, resizer, cropper, format converters, background remover, watermark tools, and passport photo maker.",
      },
      {
        "@type": "ItemList",
        name: "IMVORA Image Tools",
        itemListElement: TOOLS.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: `https://immova.sortstoolstack.in/${tool.slug}`,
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
