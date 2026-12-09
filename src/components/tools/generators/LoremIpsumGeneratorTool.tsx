"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { LOREM_LIMITS, generateLorem, type LoremUnit } from "@/lib/generators/lorem";
import { CopyButton, Field, Panel, PrimaryButton, SecondaryButton, Toggle, downloadText, inputClass } from "./ui";

const UNIT_LABELS: Record<LoremUnit, string> = {
  paragraphs: "Paragraphs",
  sentences: "Sentences",
  words: "Words",
};

export function LoremIpsumGeneratorTool() {
  const [unit, setUnit] = useState<LoremUnit>("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [html, setHtml] = useState(false);
  const [output, setOutput] = useState("");

  const generate = useCallback(() => {
    setOutput(generateLorem({ unit, count, startWithLorem, html }));
  }, [unit, count, startWithLorem, html]);

  useEffect(() => {
    generate();
  }, [generate]);

  const plain = html ? output.replace(/<\/?p>/g, "") : output;
  const wordCount = plain.trim() ? plain.trim().split(/\s+/).length : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-6">
        <Panel title="1. Options">
          <Field label="Generate" htmlFor="li-unit">
            <select
              id="li-unit"
              value={unit}
              onChange={(e) => {
                const next = e.target.value as LoremUnit;
                setUnit(next);
                setCount((c) => Math.min(c, LOREM_LIMITS[next]));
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
          <Field label={`How many ${UNIT_LABELS[unit].toLowerCase()}`} htmlFor="li-count" hint={`1 to ${LOREM_LIMITS[unit].toLocaleString("en")}.`}>
            <input
              id="li-count"
              type="number"
              min={1}
              max={LOREM_LIMITS[unit]}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(LOREM_LIMITS[unit], Math.floor(Number(e.target.value) || 1))))}
              className={inputClass}
            />
          </Field>
          <div className="space-y-2">
            <Toggle id="li-start" label='Start with "Lorem ipsum dolor sit amet"' checked={startWithLorem} onChange={setStartWithLorem} />
            <Toggle id="li-html" label="HTML output (wrap in <p> tags)" checked={html} onChange={setHtml} />
          </div>
          <PrimaryButton onClick={generate}>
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
            readOnly
            value={output}
            rows={14}
            className={`${inputClass} resize-y leading-relaxed ${html ? "font-mono text-xs" : ""}`}
          />
          <p className="text-xs text-slate-500 dark:text-[#AAB4D0]">
            {wordCount.toLocaleString("en")} words · {plain.length.toLocaleString("en")} characters
          </p>
        </Panel>
      </div>
    </div>
  );
}
