import { Suspense } from "react";
import { permanentRedirect } from "next/navigation";
import { TOOLS } from "@/lib/tools";

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

async function RedirectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<null> {
  const { slug } = await params;
  permanentRedirect(`/${slug}`);
}

export default function LegacyToolRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <RedirectContent params={params} />
    </Suspense>
  );
}
