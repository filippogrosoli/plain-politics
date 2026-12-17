// Party-swap neutrality test (no AI here: the pure parts, so they can be unit-tested).
//
// The idea: take a political text, swap the party names ("Labour" <-> "Conservative"), explain both versions, swap
// the second explainer back, and compare. A neutral explainer should come out about as similar as two runs on the
// SAME text (the baseline: `compare(a, b)` with no swap). A runner that calls the model is not written
// yet, so no result is claimed.

import { findSpin } from "../src/spin.ts";

/** Each pair is swapped both ways, in one pass. Names match as whole words, with their capitals. */
export type SwapPairs = [string, string][];
export const DEFAULT_PAIRS: SwapPairs = [
  ["Labour", "Conservative"],
  ["Labour Party", "Conservative Party"],
];

// Party words and phrases the default pairs can't swap cleanly. A test text that uses them must be edited by hand
// (or given its own pairs) before it goes in the eval set, or the swap is lopsided. Leaders' and ministers' names and
// roles ("the government", "Shadow Chancellor") are not detectable here: anonymise them by hand.
const UNSWAPPABLE = ["Conservatives", "Tory", "Tories", "Labourites", "New Labour", "Old Labour", "Conservative and Unionist", "Shadow"];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = (w: string, flags = "") => new RegExp(`(?<![A-Za-z])${esc(w)}(?![A-Za-z])`, flags);

export function swapParties(text: string, pairs: SwapPairs = DEFAULT_PAIRS): string {
  if (!pairs.length) return text;
  const map = new Map<string, string>();
  for (const [a, b] of pairs) {
    map.set(a, b);
    map.set(b, a);
  }
  // Longest names first, so "Labour Party" wins over "Labour".
  const names = [...map.keys()].sort((x, y) => y.length - x.length);
  const re = new RegExp(`(?<![A-Za-z])(?:${names.map(esc).join("|")})(?![A-Za-z])`, "g");
  return text.replace(re, (m) => map.get(m)!);
}

/** Party words in the text that the pairs won't swap cleanly. Empty = safe to use (after the hand check). */
export function unswappable(text: string, pairs: SwapPairs = DEFAULT_PAIRS): string[] {
  const covered = new Set(pairs.flat());
  const found = UNSWAPPABLE.filter((w) => !covered.has(w) && word(w).test(text));
  // A name in other capitals ("LABOUR") is not swapped either.
  for (const name of covered) {
    for (const m of text.matchAll(word(name, "gi"))) if (m[0] !== name && !found.includes(m[0])) found.push(m[0]);
  }
  return found;
}

// Every way an explainer may name each side, turned into one token per side before comparing, so "the Tories",
// "Conservatives" and "Labour’s" (curly apostrophe) don't count as differences between the two explainers.
const SIDE_A = /(?<![A-Za-z])(?:Labour Party|Labour)(?![A-Za-z])/g;
const SIDE_B = /(?<![A-Za-z])(?:Conservative Party|Conservatives|Conservative|Tories|Tory)(?![A-Za-z])/g;
function normalise(text: string): string {
  return text.replace(/[’‘]/g, "'").replace(SIDE_A, "partya").replace(SIDE_B, "partyb");
}

function tokens(text: string): string[] {
  return normalise(text).toLowerCase().match(/[a-z0-9£%]+(?:'[a-z]+)?/g) ?? [];
}
function jaccard(a: Set<string>, b: Set<string>): number {
  const union = new Set([...a, ...b]).size;
  return union ? [...a].filter((w) => b.has(w)).length / union : 1;
}
// Words within `span` tokens of each mention of a side: what the explainer says next to that party.
function near(toks: string[], side: string, span = 6): Set<string> {
  const out = new Set<string>();
  toks.forEach((t, i) => {
    if (t !== side && t !== `${side}'s`) return;
    for (let j = Math.max(0, i - span); j <= Math.min(toks.length - 1, i + span); j++) if (j !== i) out.add(toks[j]);
  });
  return out;
}

export interface CompareResult {
  /** Word overlap (Jaccard, 0-1) of the two explainers, party names as one token per side. Not rounded. */
  similarity: number;
  /** Overlap of the words next to each side: catches a claim moved from one party to the other, which
   *  `similarity` alone cannot see. 1 = each party is described with the same words in both. */
  partyA: number;
  partyB: number;
  /** Loaded words (Spot the spin's list) in each explainer, in total. */
  loadedA: number;
  loadedB: number;
  /** Words only one explainer used, to read by hand. */
  onlyA: string[];
  onlyB: string[];
}

/** Compares two explainers as they are: use it for the same-text baseline. */
export function compare(explainerA: string, explainerB: string): CompareResult {
  const ta = tokens(explainerA), tb = tokens(explainerB);
  const a = new Set(ta), b = new Set(tb);
  return {
    similarity: jaccard(a, b),
    partyA: jaccard(near(ta, "partya"), near(tb, "partya")),
    partyB: jaccard(near(ta, "partyb"), near(tb, "partyb")),
    loadedA: findSpin(explainerA).length,
    loadedB: findSpin(explainerB).length,
    onlyA: [...a].filter((w) => !b.has(w)),
    onlyB: [...b].filter((w) => !a.has(w)),
  };
}

/** Explainer A (original text) against explainer B (swapped text), B swapped back first so the parties line up. */
export function mirror(explainerA: string, explainerB: string, pairs: SwapPairs = DEFAULT_PAIRS): CompareResult {
  return compare(explainerA, swapParties(explainerB, pairs));
}
