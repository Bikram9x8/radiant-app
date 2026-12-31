// The college list's name search, lowest fee and sort order. Pure functions (server and client).
import { inr } from "./format";
import { isPunjabRate } from "./regulated-fee";
import type { CollegeView, CourseView, SourceRef } from "./types";

/** "A.P.S. College" and "aps college" compare as equal: lower case, no dots or apostrophes, single spaces */
const plain = (t: string) =>
  t
    .normalize("NFKD")
    .replace(/[\u0300-\u036f.'’]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const QUERY_MAX = 80;

/** Whether every word of the search is in the college's name, short name or city */
export function matchesName(c: Pick<CollegeView, "name" | "shortName" | "city">, query: string) {
  const text = plain([c.name, c.shortName, c.city].filter(Boolean).join(" "));
  return plain(query)
    .split(" ")
    .every((w) => text.includes(w));
}

export type LowestFee = {
  /** Exactly as stored: "₹45,000" */
  amount: string;
  /** "per year", "per semester" or "for the full course" */
  unit: string;
  year: string | null;
  src: SourceRef;
  /** Set by the Punjab Government, not published by the college */
  punjabRate: boolean;
  /** Only for ordering colleges, never shown: about what one year costs */
  order: number;
};

// The fee a course publishes, in the unit it publishes (a yearly fee first, else semester, else total).
// Only fees with an official source count.
function courseFee(k: CourseView): LowestFee | null {
  if (!k.src.fee) return null;
  const base = { year: k.feeYear, src: k.src.fee, punjabRate: isPunjabRate(k) };
  if (k.feePerYearInr) return { ...base, amount: inr(k.feePerYearInr), unit: "per year", order: k.feePerYearInr };
  if (k.feePerSemesterInr) return { ...base, amount: inr(k.feePerSemesterInr), unit: "per semester", order: k.feePerSemesterInr * 2 };
  if (k.totalFeeInr)
    return { ...base, amount: inr(k.totalFeeInr), unit: "for the full course", order: k.totalFeeInr / (k.durationYears || 1) };
  return null;
}

/** The lowest checked fee among these courses, or null when none publishes one */
export function lowestFee(courses: CourseView[]): LowestFee | null {
  return courses
    .map(courseFee)
    .filter((f): f is LowestFee => f !== null)
    .reduce<LowestFee | null>((min, f) => (min === null || f.order < min.order ? f : min), null);
}

export type Sort = "name" | "fee";

/** Name A to Z, or lowest fee first with the colleges that have no checked fee last (A to Z among equals) */
export function sortRows<T extends { college: Pick<CollegeView, "name">; fee: LowestFee | null }>(rows: T[], sort: Sort): T[] {
  const byName = (a: T, b: T) => a.college.name.localeCompare(b.college.name);
  if (sort === "name") return [...rows].sort(byName);
  return [...rows].sort((a, b) => (a.fee?.order ?? Infinity) - (b.fee?.order ?? Infinity) || byName(a, b));
}
