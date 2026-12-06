import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ImageTool } from "@/lib/tools";
import { ToolIcon } from "./ToolIcon";

interface ToolCardProps {
  tool: ImageTool;
}

export function ToolCard({ tool }: ToolCardProps) {
  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 transition-all duration-200 hover:border-[#7828F5]/80 hover:shadow-[0_0_24px_rgba(120,40,245,0.16)] hover:-translate-y-0.5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#252B48]/20 dark:border-[#252B48] bg-slate-100 dark:bg-[#080B22] text-[#2563EB] dark:text-[#12D9F5] group-hover:text-[#7828F5] dark:group-hover:text-[#E52BEA] transition-colors">
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-[#AAB4D0]">
            {tool.category}
          </span>
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-[#F8FAFC] group-hover:text-[#2563EB] dark:group-hover:text-[#12D9F5] transition-colors">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#AAB4D0]">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-[var(--border)] flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-[#AAB4D0]/75">
          {tool.supportsBatch ? "Batch ready" : "Single image"}
        </span>
        <Link
          href={`/${tool.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] group-hover:text-[#7828F5] dark:group-hover:text-[#12D9F5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9F5] rounded"
        >
          Open Tool
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
