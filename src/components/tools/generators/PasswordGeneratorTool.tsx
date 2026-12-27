"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  generatePassword,
  passwordEntropyBits,
  passwordPools,
  strengthLabel,
  type PasswordOptions,
} from "@/lib/generators/random";
import { CopyButton, Field, InlineError, Panel, PrimaryButton, Toggle, inputClass } from "./ui";

const STRENGTH_STYLE: Record<ReturnType<typeof strengthLabel>, { bar: string; width: string }> = {
  Weak: { bar: "bg-rose-500", width: "25%" },
  Fair: { bar: "bg-amber-500", width: "50%" },
  Strong: { bar: "bg-emerald-500", width: "75%" },
  "Very strong": { bar: "bg-emerald-600", width: "100%" },
};

export function PasswordGeneratorTool() {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 16,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [count, setCount] = useState(5);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(() => {
    try {
      setPasswords(Array.from({ length: count }, () => generatePassword(opts)));
      setError(null);
    } catch (err) {
      setPasswords([]);
      setError(err instanceof Error ? err.message : "Could not generate passwords.");
    }
  }, [opts, count]);

  // Generate on the client only (after mount and whenever options change).
  useEffect(() => {
    // Random output must be created after mount, or the server HTML would not match the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    generate();
  }, [generate]);

  const set = (patch: Partial<PasswordOptions>) => setOpts((o) => ({ ...o, ...patch }));
  const bits = passwordPools(opts).length ? passwordEntropyBits(opts) : 0;
  const label = strengthLabel(bits);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-6">
        <Panel title="1. Password settings">
          <Field label={`Length: ${opts.length} characters`} htmlFor="pw-length">
            <div className="flex items-center gap-3">
              <input
                id="pw-length"
                type="range"
                min={PASSWORD_MIN}
                max={64}
                value={Math.min(opts.length, 64)}
                onChange={(e) => set({ length: Number(e.target.value) })}
                className="w-full accent-[#7828F5]"
              />
              <input
                type="number"
                aria-label="Password length"
                min={PASSWORD_MIN}
                max={PASSWORD_MAX}
                value={opts.length}
                onChange={(e) => set({ length: Math.min(PASSWORD_MAX, Math.max(PASSWORD_MIN, Number(e.target.value) || PASSWORD_MIN)) })}
                className={`${inputClass} w-20`}
              />
            </div>
          </Field>
          <fieldset className="space-y-2.5">
            <legend className="mb-2 text-xs font-semibold text-slate-700 dark:text-[#AAB4D0]">Include</legend>
            <Toggle id="pw-upper" label="Uppercase letters (A–Z)" checked={opts.upper} onChange={(v) => set({ upper: v })} />
            <Toggle id="pw-lower" label="Lowercase letters (a–z)" checked={opts.lower} onChange={(v) => set({ lower: v })} />
            <Toggle id="pw-num" label="Numbers (0–9)" checked={opts.numbers} onChange={(v) => set({ numbers: v })} />
            <Toggle id="pw-sym" label="Symbols (!@#$%…)" checked={opts.symbols} onChange={(v) => set({ symbols: v })} />
            <Toggle id="pw-amb" label="Exclude look-alike characters (I l 1 O 0 o)" checked={opts.excludeAmbiguous} onChange={(v) => set({ excludeAmbiguous: v })} />
          </fieldset>
          <Field label="How many passwords" htmlFor="pw-count">
            <select id="pw-count" value={count} onChange={(e) => setCount(Number(e.target.value))} className={inputClass}>
              {[1, 5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-[#AAB4D0]">Strength</span>
              <span className="text-slate-900 dark:text-[#F8FAFC]">
                {label} · ~{bits} bits
              </span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-slate-200 dark:bg-zinc-800" role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={128} aria-valuenow={bits}>
              <div className={`h-2 rounded-full transition-all ${STRENGTH_STYLE[label].bar}`} style={{ width: STRENGTH_STYLE[label].width }} />
            </div>
          </div>
        </Panel>
      </div>

      <div className="lg:col-span-7">
        <Panel
          title="Your passwords"
          actions={
            <>
              <CopyButton text={passwords.join("\n")} label="Copy all" />
              <PrimaryButton onClick={generate}>
                <RefreshCw className="h-4 w-4" />
                Generate
              </PrimaryButton>
            </>
          }
        >
          <InlineError message={error} />
          <ul className="space-y-2" aria-live="polite">
            {passwords.map((p, i) => (
              <li key={`${i}-${p}`} className="flex items-center gap-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-3 py-2">
                <code className="min-w-0 flex-1 break-all font-mono text-sm text-slate-900 dark:text-[#F8FAFC]">{p}</code>
                <CopyButton text={p} />
              </li>
            ))}
          </ul>
          <p className="inline-flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-[#AAB4D0]/80">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" aria-hidden="true" />
            Created on your device with the browser&apos;s secure random generator (crypto.getRandomValues).
            Passwords are never sent, logged or saved. Refreshing the page clears them.
          </p>
        </Panel>
      </div>
    </div>
  );
}
