// The college list's name search, lowest fee and sort order. Pure functions (server and client).
import { inr } from "./format";
import { stateRate, yearFeeUnit } from "./regulated-fee";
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

/** A fee as a finder shows it (its source link is not part of it: see CourseFee) */
export type ShownFee = {
  /** Exactly as stored: "₹45,000" */
  amount: string;
  /** "per year", "per semester", "for the full course" (or the college's own words: "for 1st Year") */
  unit: string;
  year: string | null;
  /** "Punjab Government rate": set by a state government, not published by the college; else null */
  rateTag: string | null;
  /** Only for ordering colleges, never shown: about what one year costs */
  order: number;
};

// The fee a course publishes, in the unit it publishes (a yearly fee first, else semester, else total).
// Only fees with an official source count.
export function courseFee(k: CourseView): { shown: ShownFee; src: SourceRef } | null {
  if (!k.src.fee) return null;
  const base = { year: k.feeYear, rateTag: stateRate(k)?.tag ?? null };
  const fee = (amount: number, unit: string, order: number) => ({ shown: { ...base, amount: inr(amount), unit, order }, src: k.src.fee! });
  if (k.feePerYearInr) return fee(k.feePerYearInr, yearFeeUnit(k), k.feePerYearInr);
  if (k.feePerSemesterInr) return fee(k.feePerSemesterInr, "per semester", k.feePerSemesterInr * 2);
  if (k.totalFeeInr) return fee(k.totalFeeInr, "for the full course", k.totalFeeInr / (k.durationYears || 1));
  return null;
}

/** The course with the lowest checked fee, with that fee; null when none publishes one. Both finders use this. */
export function lowestFee<T extends { fee: ShownFee | null }>(courses: T[]): (ShownFee & { course: T }) | null {
  let min: (ShownFee & { course: T }) | null = null;
  for (const course of courses) if (course.fee && (!min || course.fee.order < min.order)) min = { ...course.fee, course };
  return min;
}

export type Sort = "name" | "fee";

/** Name A to Z, or lowest fee first with the colleges that have no checked fee last (A to Z among equals) */
export function sortRows<T extends { college: Pick<CollegeView, "name">; fee: ShownFee | null }>(rows: T[], sort: Sort): T[] {
  const byName = (a: T, b: T) => a.college.name.localeCompare(b.college.name);
  if (sort === "name") return [...rows].sort(byName);
  return [...rows].sort((a, b) => (a.fee?.order ?? Infinity) - (b.fee?.order ?? Infinity) || byName(a, b));
}
