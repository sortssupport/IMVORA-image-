/**
 * Cryptographically secure random helpers (crypto.getRandomValues) plus the
 * password, number and name-picker logic built on them. Nothing here stores
 * or sends data anywhere.
 */

export type RandomSource = (buffer: Uint32Array) => Uint32Array;

const defaultSource: RandomSource = (buffer) => crypto.getRandomValues(buffer);

/** Unbiased integer in [0, n) using rejection sampling. n must be 1..2^32. */
export function randomBelow(n: number, source: RandomSource = defaultSource): number {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError("n must be an integer from 1 to 2^32");
  if (n === 1) return 0;
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  for (;;) {
    source(buf);
    if (buf[0] < limit) return buf[0] % n;
  }
}

/** Unbiased integer in [min, max] (inclusive). Supports ranges up to 2^53. */
export function randomInt(min: number, max: number, source: RandomSource = defaultSource): number {
  const span = max - min + 1;
  if (span <= 2 ** 32) return min + randomBelow(span, source);
  // Large ranges: combine two 32-bit draws into a 53-bit value with rejection.
  const limit = Math.floor(2 ** 53 / span) * span;
  const buf = new Uint32Array(2);
  for (;;) {
    source(buf);
    const v = (buf[0] & 0x1fffff) * 2 ** 32 + buf[1];
    if (v < limit) return min + (v % span);
  }
}

/** In-place Fisher–Yates shuffle. */
export function shuffle<T>(items: T[], source: RandomSource = defaultSource): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1, source);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// ---------------------------------------------------------------- passwords

export const PASSWORD_SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
} as const;

export const AMBIGUOUS = "Il1O0o|`'\"";

export interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export const PASSWORD_MIN = 4;
export const PASSWORD_MAX = 128;

export function passwordPools(opts: PasswordOptions): string[] {
  const strip = (s: string) =>
    opts.excludeAmbiguous ? [...s].filter((c) => !AMBIGUOUS.includes(c)).join("") : s;
  const pools: string[] = [];
  if (opts.upper) pools.push(strip(PASSWORD_SETS.upper));
  if (opts.lower) pools.push(strip(PASSWORD_SETS.lower));
  if (opts.numbers) pools.push(strip(PASSWORD_SETS.numbers));
  if (opts.symbols) pools.push(strip(PASSWORD_SETS.symbols));
  return pools.filter((p) => p.length > 0);
}

/**
 * Generate one password. Includes at least one character from every selected
 * set, then shuffles so their positions are random too.
 */
export function generatePassword(opts: PasswordOptions, source: RandomSource = defaultSource): string {
  const pools = passwordPools(opts);
  if (pools.length === 0) throw new Error("Select at least one character type.");
  const length = Math.min(PASSWORD_MAX, Math.max(PASSWORD_MIN, Math.floor(opts.length)));
  if (length < pools.length) throw new Error("Password is too short for the selected character types.");
  const all = pools.join("");
  const chars = pools.map((p) => p[randomBelow(p.length, source)]);
  while (chars.length < length) chars.push(all[randomBelow(all.length, source)]);
  return shuffle(chars, source).join("");
}

/** Approximate entropy in bits for a password made from the selected sets. */
export function passwordEntropyBits(opts: PasswordOptions): number {
  const size = passwordPools(opts).join("").length;
  return size > 1 ? Math.round(opts.length * Math.log2(size)) : 0;
}

export function strengthLabel(bits: number): "Weak" | "Fair" | "Strong" | "Very strong" {
  if (bits < 40) return "Weak";
  if (bits < 60) return "Fair";
  if (bits < 90) return "Strong";
  return "Very strong";
}

// ------------------------------------------------------------------ numbers

export const MAX_RANDOM_RESULTS = 10_000;

export type NumbersResult = { ok: true; numbers: number[] } | { ok: false; error: string };

export function generateNumbers(
  min: number,
  max: number,
  count: number,
  unique: boolean,
  source: RandomSource = defaultSource,
): NumbersResult {
  if (![min, max, count].every(Number.isFinite)) return { ok: false, error: "Enter valid numbers." };
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    return { ok: false, error: "Minimum and maximum must be whole numbers." };
  }
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) {
    return { ok: false, error: "Use numbers between −9,007,199,254,740,991 and 9,007,199,254,740,991." };
  }
  if (min > max) return { ok: false, error: "Minimum must be less than or equal to maximum." };
  if (!Number.isInteger(count) || count < 1) return { ok: false, error: "Generate at least 1 number." };
  if (count > MAX_RANDOM_RESULTS) {
    return { ok: false, error: `Generate at most ${MAX_RANDOM_RESULTS.toLocaleString("en")} numbers at a time.` };
  }
  const span = max - min + 1;
  if (span > 2 ** 53) return { ok: false, error: "The range is too large. Narrow the minimum and maximum." };
  if (unique && count > span) {
    return {
      ok: false,
      error: `Only ${span.toLocaleString("en")} unique numbers exist between ${min} and ${max}. Lower the count or allow duplicates.`,
    };
  }

  if (!unique) {
    return { ok: true, numbers: Array.from({ length: count }, () => randomInt(min, max, source)) };
  }
  if (span <= 100_000) {
    // Partial Fisher–Yates over the whole range.
    const pool = Array.from({ length: span }, (_, i) => min + i);
    for (let i = 0; i < count; i++) {
      const j = i + randomBelow(span - i, source);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return { ok: true, numbers: pool.slice(0, count) };
  }
  // Sparse range: rejection with a set (count ≤ 10,000 ≪ span).
  const seen = new Set<number>();
  while (seen.size < count) seen.add(randomInt(min, max, source));
  return { ok: true, numbers: [...seen] };
}

// -------------------------------------------------------------------- names

export interface ParsedNames {
  names: string[];
  duplicatesRemoved: number;
}

/** Split pasted text on new lines (or commas when there is a single line). */
export function parseNames(text: string, removeDuplicates: boolean): ParsedNames {
  const lines = text.split(/\r?\n/);
  const raw = lines.filter((l) => l.trim()).length <= 1 ? text.split(/[,;\t]/) : lines;
  const names = raw.map((n) => n.trim().replace(/\s+/g, " ")).filter(Boolean);
  return removeDuplicates ? dedupeNames(names) : { names, duplicatesRemoved: 0 };
}

/** Drop repeated names, ignoring letter case. Names are compared whole, so "Smith, Jo" stays one entry. */
export function dedupeNames(names: string[]): ParsedNames {
  const seen = new Set<string>();
  const unique = names.filter((n) => {
    const key = n.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { names: unique, duplicatesRemoved: names.length - unique.length };
}

/** Pick `count` distinct entries (by position) uniformly at random. */
export function pickWinners(names: string[], count: number, source: RandomSource = defaultSource): string[] {
  const k = Math.max(1, Math.min(Math.floor(count), names.length));
  const pool = [...names];
  for (let i = 0; i < k; i++) {
    const j = i + randomBelow(pool.length - i, source);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, k);
}
