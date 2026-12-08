// Personality scoring, exactly as in data/tests/personality-ipip50.md ("Scoring"). Pure: the server runs it before
// saving, the result page runs it to show the result.
import type { Answers } from "../engine";
import { FACTOR_ORDER, ITEMS, itemId, type Band, type FactorKey } from "./content";

export type FactorScore = { key: FactorKey; score: number; band: Band };
export type PersonalityResult = { factors: FactorScore[] };

/** 10–23 Lower · 24–36 Middle · 37–50 Higher (fixed bands, no norms yet) */
export function band(score: number): Band {
  if (score >= 37) return "Higher";
  if (score >= 24) return "Middle";
  return "Lower";
}

/** One item's points: the answer is 1–5 (stored 0–4); forward = answer, reverse = 6 − answer */
export function itemPoints(stored: number, key: "+" | "-"): number {
  const answer = stored + 1;
  return key === "+" ? answer : 6 - answer;
}

/** The five factor scores (10–50 each), in the order E, A, C, S, O. No overall score, no type. */
export function scorePersonality(a: Answers): PersonalityResult {
  const sums: Record<FactorKey, number> = { E: 0, A: 0, C: 0, S: 0, O: 0 };
  ITEMS.forEach(([, f, key], i) => (sums[f] += itemPoints(a[itemId(i)], key)));
  return { factors: FACTOR_ORDER.map((key) => ({ key, score: sums[key], band: band(sums[key]) })) };
}

/** Fixed sample answers for "See a sample result" (labelled SAMPLE, never saved): a mix of all three bands */
export function sampleAnswers(): Answers {
  // Target answer (1–5) per factor if the item were forward keyed; reverse items get the mirror answer
  const target: Record<FactorKey, number> = { E: 2, A: 5, C: 4, S: 3, O: 4 };
  const a: Answers = {};
  ITEMS.forEach(([, f, key], i) => {
    const answer = key === "+" ? target[f] : 6 - target[f];
    a[itemId(i)] = answer - 1;
  });
  return a;
}
