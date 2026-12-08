// Study habits scoring, exactly as in data/tests/learning-style.md ("Scoring" and the safety rule). Pure: the server
// runs it before saving, the result page runs it to show the result.
import type { Answers } from "../engine";
import {
  AREA_ORDER,
  ITEMS,
  PREF_ORDER,
  SAFETY_ITEMS,
  TIPS,
  itemId,
  type AreaKey,
  type HabitBand,
  type PrefKey,
} from "./content";

export type AreaScore = { key: AreaKey; score: number; pct: number; band: HabitBand; tip: string };
export type PrefScore = { key: PrefKey; score: number };

export type StudyResult = {
  areas: AreaScore[];
  /** Pictures, Words, Doing: 0–8 each */
  prefs: PrefScore[];
  /** The top preference, or null when the top two are within 1 point ("You like a mix") */
  topPref: PrefKey | null;
  /** Average of the five habit-area % (rounded) */
  overall: number;
  /** Calm is "Work on this", or item 5 or item 25 answered 4 (Almost always) */
  safety: boolean;
};

/** 75–100 "Strong habit" · 50–74 "Getting there" · 0–49 "Work on this" */
export function habitBand(pct: number): HabitBand {
  if (pct >= 75) return "Strong habit";
  if (pct >= 50) return "Getting there";
  return "Work on this";
}

export function scoreStudy(a: Answers): StudyResult {
  const sums: Record<string, number> = {};
  ITEMS.forEach(([, k, reverse], i) => {
    const v = a[itemId(i)];
    sums[k] = (sums[k] ?? 0) + (reverse ? 4 - v : v);
  });
  const areas = AREA_ORDER.map((key) => {
    const score = sums[key];
    const pct = Math.round((100 * score) / 24);
    const b = habitBand(pct);
    return { key, score, pct, band: b, tip: TIPS[key][b] };
  });
  const prefs = PREF_ORDER.map((key) => ({ key, score: sums[key] }));
  const sorted = [...prefs].sort((x, y) => y.score - x.score);
  const topPref = sorted[0].score - sorted[1].score <= 1 ? null : sorted[0].key;
  const overall = Math.round(areas.reduce((t, x) => t + x.pct, 0) / areas.length);
  const calm = areas.find((x) => x.key === "Calm")!;
  const safety = calm.band === "Work on this" || SAFETY_ITEMS.some((id) => a[id] === 4);
  return { areas, prefs, topPref, overall, safety };
}

/** Fixed sample answers for "See a sample result" (labelled SAMPLE, never saved): mixed habits, prefers pictures */
export function sampleAnswers(): Answers {
  const forward: Record<string, number> = { Plan: 2, Focus: 3, Revise: 1, Exam: 3, Calm: 3, Pictures: 4, Words: 2, Doing: 1 };
  const a: Answers = {};
  ITEMS.forEach(([, k, reverse], i) => (a[itemId(i)] = reverse ? 4 - forward[k] : forward[k]));
  return a;
}
