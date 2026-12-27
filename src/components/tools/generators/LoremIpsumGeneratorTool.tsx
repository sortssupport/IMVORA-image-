"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { LOREM_LIMITS, generateLorem, type LoremUnit } from "@/lib/generators/lorem";
import { CopyButton, Field, Panel, PrimaryButton, SecondaryButton, Toggle, downloadText, inputClass } from "./ui";

const UNIT_LABELS: Record<LoremUnit, string> = {
  paragraphs: "Paragraphs",
  sentences: "Sentences",
  words: "Words",
  characters: "Characters (exact length)",
  list: "List items",
};

const COUNT_LABELS: Record<LoremUnit, string> = {
  paragraphs: "paragraphs",
  sentences: "sentences",
  words: "words",
  characters: "characters",
  list: "list items",
};

/** One-click answers to the most common "I need placeholder text for…" cases. */
const PRESETS: { label: string; unit: LoremUnit; count: number }[] = [
  { label: "Heading", unit: "words", count: 5 },
  { label: "Button / label", unit: "words", count: 2 },
  { label: "Meta description (155)", unit: "characters", count: 155 },
  { label: "Tweet (280)", unit: "characters", count: 280 },
  { label: "SMS (160)", unit: "characters", count: 160 },
  { label: "Short bio", unit: "sentences", count: 3 },
  { label: "Product card", unit: "words", count: 25 },
  { label: "Bullet list", unit: "list", count: 5 },
  { label: "Blog post", unit: "paragraphs", count: 5 },
];

export function LoremIpsumGeneratorTool() {
  const [unit, setUnit] = useState<LoremUnit>("paragraphs");
  const [countText, setCountText] = useState("3");
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [html, setHtml] = useState(false);
  const [output, setOutput] = useState("");
  const outputRef = useRef<HTMLTextAreaElement>(null);

  const limit = LOREM_LIMITS[unit];
  const parsed = Math.floor(Number(countText));
  const countError =
    countText.trim() === "" || !Number.isFinite(parsed) || parsed < 1 || parsed > limit
      ? `Enter a whole number from 1 to ${limit.toLocaleString("en")}.`
      : "";
  const count = countError ? 0 : parsed;

  const generate = useCallback(() => {
    if (count) setOutput(generateLorem({ unit, count, startWithLorem, html }));
  }, [unit, count, startWithLorem, html]);

  // Regenerate whenever an option changes, so the output always matches what was asked for.
  useEffect(() => {
    // Random output must be created after mount, or the server HTML would not match the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    generate();
  }, [generate]);

  // Size the output box to its text: no big empty box for a heading, no tiny box for a long article.
  useLayoutEffect(() => {
    const el = outputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight + 2, 72), 640)}px`;
  }, [output]);

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setUnit(p.unit);
    setCountText(String(p.count));
  };

  const plain = html ? output.replace(/<[^>]+>/g, "").replace(/^\s+/gm, "") : output;
  const wordCount = plain.trim() ? plain.trim().split(/\s+/).filter((w) => w !== "-").length : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-6">
        <Panel title="1. What do you need?">
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-[#D7DEF2]">Quick presets</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const active = unit === p.unit && count === p.count;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      active
                        ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200"
                        : "border-slate-200 text-slate-600 hover:border-violet-400 hover:text-violet-700 dark:border-white/10 dark:text-[#AAB4D0] dark:hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
          <Field label="Generate" htmlFor="li-unit">
            <select
              id="li-unit"
              value={unit}
              onChange={(e) => {
                const next = e.target.value as LoremUnit;
                setUnit(next);
                if (!countError && parsed > LOREM_LIMITS[next]) setCountText(String(LOREM_LIMITS[next]));
              }}
              className={inputClass}
            >
              {(Object.keys(UNIT_LABELS) as LoremUnit[]).map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABELS[u]}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label={`How many ${COUNT_LABELS[unit]}`}
            htmlFor="li-count"
            hint={countError || `1 to ${limit.toLocaleString("en")}.`}
          >
            <input
              id="li-count"
              type="number"
              inputMode="numeric"
              min={1}
              max={limit}
              value={countText}
              onChange={(e) => setCountText(e.target.value)}
              aria-invalid={countError ? true : undefined}
              className={`${inputClass} ${countError ? "border-red-500 focus:border-red-500" : ""}`}
            />
          </Field>
          <div className="space-y-2">
            <Toggle id="li-start" label='Start with "Lorem ipsum dolor sit amet"' checked={startWithLorem} onChange={setStartWithLorem} />
            <Toggle
              id="li-html"
              label={unit === "list" ? "HTML output (<ul> and <li> tags)" : "HTML output (wrap in <p> tags)"}
              checked={html}
              onChange={setHtml}
            />
          </div>
          <PrimaryButton onClick={generate} disabled={!!countError}>
            <RefreshCw className="h-4 w-4" />
            Generate new text
          </PrimaryButton>
        </Panel>
      </div>

      <div className="lg:col-span-8">
        <Panel
          title="Generated text"
          actions={
            <>
              <CopyButton text={output} />
              <SecondaryButton onClick={() => downloadText(output, html ? "lorem-ipsum.html" : "lorem-ipsum.txt", html ? "text/html" : "text/plain")} disabled={!output}>
                <Download className="h-3.5 w-3.5" />
                Download
              </SecondaryButton>
            </>
          }
        >
          <label htmlFor="li-output" className="sr-only">
            Generated lorem ipsum
          </label>
          <textarea
            id="li-output"
            ref={outputRef}
            readOnly
            value={output}
            rows={3}
            className={`${inputClass} resize-y leading-relaxed ${html ? "font-mono text-xs" : ""}`}
          />
          <p className="text-xs text-slate-500 dark:text-[#AAB4D0]" aria-live="polite">
            {wordCount.toLocaleString("en")} words · {plain.length.toLocaleString("en")} characters
            {unit === "characters" && !html ? " (exact)" : ""}
          </p>
        </Panel>
      </div>
    </div>
  );
}
