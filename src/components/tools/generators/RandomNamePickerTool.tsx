"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, RotateCcw, Shuffle, Trophy, X } from "lucide-react";
import { parseNames, pickWinners, randomBelow } from "@/lib/generators/random";
import { CopyButton, Field, InlineError, InlineNote, Panel, PrimaryButton, SecondaryButton, Toggle, inputClass } from "./ui";

const MAX_NAMES = 5000;

export function RandomNamePickerTool() {
  const [names, setNames] = useState<string[]>([]);
  const [single, setSingle] = useState("");
  const [bulk, setBulk] = useState("");
  const [winnerCount, setWinnerCount] = useState(1);
  const [removePicked, setRemovePicked] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const [rolling, setRolling] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const duplicateCount = useMemo(() => names.length - parseNames(names.join("\n"), true).names.length, [names]);

  const addNames = (incoming: string[]) => {
    if (!incoming.length) return;
    const room = MAX_NAMES - names.length;
    if (room <= 0) {
      setError(`The list is limited to ${MAX_NAMES.toLocaleString("en")} names.`);
      return;
    }
    setNames((n) => [...n, ...incoming.slice(0, room)]);
    setError(incoming.length > room ? `Only the first ${room} names were added (limit ${MAX_NAMES}).` : null);
    setWinners([]);
  };

  const addSingle = () => {
    addNames(parseNames(single, false).names.slice(0, 1));
    setSingle("");
  };

  const addBulk = () => {
    addNames(parseNames(bulk, false).names);
    setBulk("");
  };

  const removeDuplicates = () => {
    const { names: unique, duplicatesRemoved } = parseNames(names.join("\n"), true);
    setNames(unique);
    setNote(`${duplicatesRemoved} duplicate ${duplicatesRemoved === 1 ? "name" : "names"} removed.`);
  };

  const pick = () => {
    if (names.length === 0) {
      setError("Add at least one name first.");
      return;
    }
    setError(null);
    setNote(null);
    setWinners([]);
    const chosen = pickWinners(names, winnerCount);
    const finish = () => {
      setRolling(null);
      setWinners(chosen);
      if (removePicked) {
        const remaining = [...names];
        for (const w of chosen) remaining.splice(remaining.indexOf(w), 1);
        setNames(remaining);
      }
    };

    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || names.length === 1) {
      finish();
      return;
    }
    // Spin through names, slowing down, then reveal the (already chosen) winners.
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRolling(names[randomBelow(names.length)]); // marks the picker busy immediately
    let elapsed = 0;
    for (let i = 0; i < 22; i++) {
      elapsed += 40 + i * i * 0.9;
      timers.current.push(setTimeout(() => setRolling(names[randomBelow(names.length)]), elapsed));
    }
    timers.current.push(setTimeout(finish, elapsed + 250));
  };

  const busy = rolling !== null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-6 space-y-6">
        <Panel title="1. Add names">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSingle();
            }}
            className="flex gap-2"
          >
            <label htmlFor="np-single" className="sr-only">
              Name
            </label>
            <input id="np-single" value={single} onChange={(e) => setSingle(e.target.value)} placeholder="Type a name and press Enter" maxLength={100} className={inputClass} />
            <SecondaryButton onClick={addSingle} disabled={!single.trim()} label="Add name">
              <Plus className="h-4 w-4" />
            </SecondaryButton>
          </form>
          <Field label="Or paste a list" htmlFor="np-bulk" hint="One name per line, or separated by commas.">
            <textarea id="np-bulk" value={bulk} onChange={(e) => setBulk(e.target.value)} rows={5} placeholder={"Asha\nRahul\nPriya\nChen"} className={`${inputClass} resize-y`} />
          </Field>
          <SecondaryButton onClick={addBulk} disabled={!bulk.trim()}>
            <Plus className="h-3.5 w-3.5" />
            Add list
          </SecondaryButton>
        </Panel>

        <Panel
          title={`Names (${names.length})`}
          actions={
            <>
              <SecondaryButton onClick={removeDuplicates} disabled={duplicateCount === 0 || busy}>
                Remove duplicates{duplicateCount ? ` (${duplicateCount})` : ""}
              </SecondaryButton>
              <SecondaryButton onClick={() => { setNames([]); setWinners([]); setNote(null); }} disabled={!names.length || busy}>
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </SecondaryButton>
            </>
          }
        >
          <InlineNote message={note} />
          {names.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-400">No names yet.</p>
          ) : (
            <ul className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
              {names.map((n, i) => (
                <li key={`${i}-${n}`} className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] pl-2.5 pr-1 py-1 text-sm text-slate-800 dark:text-[#F8FAFC]">
                  {n}
                  <button
                    type="button"
                    onClick={() => setNames((list) => list.filter((_, j) => j !== i))}
                    disabled={busy}
                    aria-label={`Remove ${n}`}
                    className="rounded p-0.5 text-slate-400 hover:text-rose-500 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="lg:col-span-6">
        <Panel title="2. Pick the winner">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Number of winners" htmlFor="np-count">
              <input
                id="np-count"
                type="number"
                min={1}
                max={Math.max(1, names.length)}
                value={winnerCount}
                onChange={(e) => setWinnerCount(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end pb-2">
              <Toggle id="np-remove" label="Remove winners from list" checked={removePicked} onChange={setRemovePicked} />
            </div>
          </div>
          <InlineError message={error} />
          <PrimaryButton onClick={pick} disabled={busy || names.length === 0}>
            <Shuffle className="h-4 w-4" />
            {busy ? "Picking…" : winnerCount > 1 ? `Pick ${Math.min(winnerCount, names.length)} winners` : "Pick a winner"}
          </PrimaryButton>

          <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center" aria-live="polite">
            {busy ? (
              <p className="text-3xl font-bold text-slate-500 dark:text-[#AAB4D0] motion-safe:animate-pulse">{rolling}</p>
            ) : winners.length ? (
              <>
                <Trophy className="h-8 w-8 text-amber-500" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#AAB4D0]">
                  {winners.length === 1 ? "Winner" : "Winners"}
                </p>
                <ol className="mt-2 space-y-1">
                  {winners.map((w, i) => (
                    <li key={`${i}-${w}`} className="text-2xl sm:text-3xl font-extrabold sorts-gradient-text">
                      {winners.length > 1 && <span className="mr-2 text-base text-slate-400">{i + 1}.</span>}
                      {w}
                    </li>
                  ))}
                </ol>
                <div className="mt-4">
                  <CopyButton text={winners.join("\n")} label="Copy winners" />
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400">The winner will appear here.</p>
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-[#AAB4D0]/80">
            Winners are chosen with your browser&apos;s secure random generator before the animation starts, so every
            entry has an equal chance. Names stay on your device.
          </p>
        </Panel>
      </div>
    </div>
  );
}
