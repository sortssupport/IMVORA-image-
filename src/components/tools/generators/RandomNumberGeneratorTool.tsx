"use client";

import { useState } from "react";
import { Dices, Download, RotateCcw } from "lucide-react";
import { MAX_RANDOM_RESULTS, generateNumbers } from "@/lib/generators/random";
import { CopyButton, Field, InlineError, Panel, PrimaryButton, SecondaryButton, Toggle, downloadText, inputClass } from "./ui";

const DISPLAY_LIMIT = 1000;

export function RandomNumberGeneratorTool() {
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState("1");
  const [unique, setUnique] = useState(true);
  const [sorted, setSorted] = useState(false);
  const [numbers, setNumbers] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generate = () => {
    // Number("") is 0, so a blank box would otherwise silently become a range starting at 0.
    if (![min, max, count].every((v) => v.trim())) {
      setError("Fill in the minimum, the maximum and how many numbers you need.");
      setNumbers([]);
      return;
    }
    const res = generateNumbers(Number(min), Number(max), Number(count), unique);
    if (!res.ok) {
      setError(res.error);
      setNumbers([]);
      return;
    }
    setError(null);
    setNumbers(sorted ? [...res.numbers].sort((a, b) => a - b) : res.numbers);
  };

  const reset = () => {
    setMin("1");
    setMax("100");
    setCount("1");
    setUnique(true);
    setSorted(false);
    setNumbers([]);
    setError(null);
  };

  const asLines = numbers.join("\n");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-6">
        <Panel
          title="1. Range and options"
          actions={
            <SecondaryButton onClick={reset}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </SecondaryButton>
          }
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              generate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="Minimum" htmlFor="rn-min">
                <input id="rn-min" type="number" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Maximum" htmlFor="rn-max">
                <input id="rn-max" type="number" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} className={inputClass} />
              </Field>
            </div>
            <Field label="How many numbers" htmlFor="rn-count" hint={`Up to ${MAX_RANDOM_RESULTS.toLocaleString("en")} at a time.`}>
              <input id="rn-count" type="number" inputMode="numeric" min={1} max={MAX_RANDOM_RESULTS} value={count} onChange={(e) => setCount(e.target.value)} className={inputClass} />
            </Field>
            <div className="space-y-2">
              <Toggle id="rn-unique" label="No duplicates (each number at most once)" checked={unique} onChange={setUnique} />
              <Toggle id="rn-sort" label="Sort results from smallest to largest" checked={sorted} onChange={setSorted} />
            </div>
            <InlineError message={error} />
            <PrimaryButton type="submit">
              <Dices className="h-4 w-4" />
              Generate
            </PrimaryButton>
          </form>
        </Panel>
      </div>

      <div className="lg:col-span-7">
        <Panel
          title={numbers.length ? `Results (${numbers.length.toLocaleString("en")})` : "Results"}
          actions={
            <>
              <CopyButton text={numbers.join(", ")} label="Copy" disabled={!numbers.length} />
              <SecondaryButton onClick={() => downloadText(asLines, "random-numbers.txt")} disabled={!numbers.length}>
                <Download className="h-3.5 w-3.5" />
                .txt
              </SecondaryButton>
              <SecondaryButton onClick={() => downloadText(`number\n${asLines}`, "random-numbers.csv", "text/csv")} disabled={!numbers.length}>
                <Download className="h-3.5 w-3.5" />
                .csv
              </SecondaryButton>
            </>
          }
        >
          {numbers.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">Press Generate to draw random numbers.</p>
          ) : numbers.length === 1 ? (
            <p className="py-6 text-center text-6xl font-extrabold tracking-tight sorts-gradient-text" aria-live="polite">
              {numbers[0].toLocaleString("en")}
            </p>
          ) : (
            <>
              <ul className="flex max-h-[420px] flex-wrap gap-2 overflow-y-auto" aria-live="polite">
                {numbers.slice(0, DISPLAY_LIMIT).map((n, i) => (
                  <li key={i} className="rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1 font-mono text-sm text-slate-900 dark:text-[#F8FAFC]">
                    {n}
                  </li>
                ))}
              </ul>
              {numbers.length > DISPLAY_LIMIT && (
                <p className="text-xs text-slate-500 dark:text-[#AAB4D0]">
                  Showing the first {DISPLAY_LIMIT.toLocaleString("en")}. Copy or download to get all {numbers.length.toLocaleString("en")}.
                </p>
              )}
            </>
          )}
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-[#AAB4D0]/80">
            Uses your browser&apos;s cryptographically secure random generator with unbiased sampling, so every number
            in the range is equally likely.
          </p>
        </Panel>
      </div>
    </div>
  );
}
