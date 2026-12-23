// Scoring of the class personality tests, exactly as in data/tests/class-tests/personality-class-*.md ("Scoring"):
// each area has 6 statements; answer 1–5 (stored 0–4); forward = answer, reverse = 6 − answer; area score 6–30;
// bands 24–30 "Shows a lot" · 15–23 "Balanced" · 6–14 "Shows less". No area is good or bad, no overall score.
// Pure: the server runs it before saving, the result page runs it to show the result.
import type { Answers } from "../engine";
import { itemId } from "./content";
import type { AreaKey, ClassPersonalityData } from "./types";

export type AreaBand = "Shows a lot" | "Balanced" | "Shows less";
export const AREA_BANDS: AreaBand[] = ["Shows a lot", "Balanced", "Shows less"];

export type AreaScore = { key: AreaKey; name: string; score: number; band: AreaBand; text: string };
export type ClassPersonalityResult = { areas: AreaScore[] };

export function areaBand(score: number): AreaBand {
  if (score >= 24) return "Shows a lot";
  if (score >= 15) return "Balanced";
  return "Shows less";
}

/** One statement's points: the answer is 1–5 (stored 0–4); forward = answer, reverse = 6 − answer */
export function itemPoints(stored: number, key: "+" | "-"): number {
  const answer = stored + 1;
  return key === "+" ? answer : 6 - answer;
}

/** The five area scores (6–30 each) in the data's area order, each with its band and result line */
export function scoreClassPersonality(data: ClassPersonalityData, a: Answers): ClassPersonalityResult {
  const keys = Object.keys(data.traits) as AreaKey[];
  const sums = Object.fromEntries(keys.map((k) => [k, 0])) as Record<AreaKey, number>;
  for (const it of data.items) sums[it.trait] += itemPoints(a[itemId(it.n)], it.key);
  return {
    areas: keys.map((key) => {
      const band = areaBand(sums[key]);
      return { key, name: data.traits[key], score: sums[key], band, text: data.results[key][AREA_BANDS.indexOf(band)] };
    }),
  };
}

/** Fixed sample answers for "See a sample result" (labelled SAMPLE, never saved): all three bands appear */
export function classSampleAnswers(data: ClassPersonalityData): Answers {
  // Target answer (1–5) per area if the statement were forward keyed; reverse statements get the mirror answer
  const target: Record<AreaKey, number> = { E: 2, A: 5, C: 4, S: 3, O: 5 };
  return Object.fromEntries(data.items.map((it) => [itemId(it.n), (it.key === "+" ? target[it.trait] : 6 - target[it.trait]) - 1]));
}
