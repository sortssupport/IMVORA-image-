/** Lorem ipsum generator: paragraphs, sentences or words, as text or HTML. */

import { randomBelow, type RandomSource } from "./random";

export const LOREM_OPENING = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";

const WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore " +
  "et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip " +
  "ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla " +
  "pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim " +
  "id est laborum curabitur pretium tincidunt lacus nunc pulvinar sapien morbi tristique senectus netus " +
  "malesuada fames ac turpis egestas integer vitae justo eget magna fermentum iaculis porta lectus " +
  "vestibulum mattis ullamcorper eros donec ultrices augue mauris viverra accumsan"
).split(" ");

export type LoremUnit = "paragraphs" | "sentences" | "words";

export interface LoremOptions {
  unit: LoremUnit;
  count: number;
  startWithLorem: boolean;
  html: boolean;
}

export const LOREM_LIMITS: Record<LoremUnit, number> = {
  paragraphs: 50,
  sentences: 200,
  words: 5000,
};

const defaultSource: RandomSource = (b) => crypto.getRandomValues(b);

function between(min: number, max: number, source: RandomSource): number {
  return min + randomBelow(max - min + 1, source);
}

function words(n: number, source: RandomSource): string[] {
  return Array.from({ length: n }, () => WORDS[randomBelow(WORDS.length, source)]);
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function sentence(source: RandomSource): string {
  const w = words(between(6, 14, source), source);
  // Add a comma in longer sentences for a natural rhythm.
  if (w.length > 9) w[between(3, w.length - 4, source)] += ",";
  return `${capitalize(w.join(" "))}.`;
}

function sentences(n: number, source: RandomSource, startWithLorem: boolean): string[] {
  const out = Array.from({ length: n }, () => sentence(source));
  if (startWithLorem && n > 0) out[0] = `${LOREM_OPENING}.`;
  return out;
}

export function generateLorem(opts: LoremOptions, source: RandomSource = defaultSource): string {
  const count = Math.max(1, Math.min(LOREM_LIMITS[opts.unit], Math.floor(opts.count) || 1));

  if (opts.unit === "words") {
    let w = words(count, source);
    if (opts.startWithLorem) {
      const opening = LOREM_OPENING.replace(",", "").toLowerCase().split(" ");
      w = [...opening, ...w].slice(0, count);
    }
    const text = `${capitalize(w.join(" "))}.`;
    return opts.html ? `<p>${text}</p>` : text;
  }

  if (opts.unit === "sentences") {
    const text = sentences(count, source, opts.startWithLorem).join(" ");
    return opts.html ? `<p>${text}</p>` : text;
  }

  const paragraphs = Array.from({ length: count }, (_, i) =>
    sentences(between(4, 7, source), source, opts.startWithLorem && i === 0).join(" "),
  );
  return opts.html ? paragraphs.map((p) => `<p>${p}</p>`).join("\n") : paragraphs.join("\n\n");
}
