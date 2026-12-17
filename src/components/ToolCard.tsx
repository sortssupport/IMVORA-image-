import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ImageTool } from "@/lib/tools";
import { ToolIllustration } from "./ToolIllustration";

interface ToolCardProps {
  tool: ImageTool;
}

export function ToolCard({ tool }: ToolCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 transition-all duration-200 hover:border-[#7828F5]/80 hover:shadow-[0_0_24px_rgba(120,40,245,0.16)] hover:-translate-y-0.5">
      <div>
        <Link
          href={`/${tool.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="block focus:outline-none"
        >
          <ToolIllustration slug={tool.slug} />
        </Link>

        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-[#F8FAFC] group-hover:text-[#2563EB] dark:group-hover:text-[#12D9F5] transition-colors">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 pt-3 border-t border-[var(--border)]">
        <Link
          href={`/${tool.slug}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl sorts-btn-secondary px-4 py-2 text-xs font-semibold group-hover:border-[#7828F5] group-hover:text-[#7828F5] dark:group-hover:text-[#12D9F5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5]"
        >
          Open {tool.name}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
