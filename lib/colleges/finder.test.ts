// College list: name search, lowest fee, sort. Run: npx tsx --test lib/colleges/finder.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { courseFee, lowestFee as lowest, matchesName, sortRows } from "./finder";
import type { CourseView } from "./types";

const src = { url: "https://example.edu/fees", checked: "2026-12-01" };
const course = (x: Partial<CourseView>, fee: typeof src | null = src) =>
  ({ feePerYearInr: null, feePerSemesterInr: null, totalFeeInr: null, feeYear: null, durationYears: 4, src: { course: null, fee, eligibility: null, exams: null }, ...x }) as CourseView;

const lowestFee = (list: CourseView[]) => lowest(list.map((k) => ({ fee: courseFee(k)?.shown ?? null })));

test("name search ignores case, dots and word order", () => {
  const c = { name: "A.P.S. College of Nursing", shortName: null, city: "Malsian" };
  for (const q of ["aps", "a.p.s.", "NURSING aps", "malsian", ""]) assert.equal(matchesName(c, q), true, q);
  assert.equal(matchesName(c, "aps mohali"), false);
});

test("lowest fee is shown as stored, compared by yearly cost", () => {
  const f = lowestFee([course({ feePerYearInr: 100000 }), course({ feePerSemesterInr: 45000 }), course({ totalFeeInr: 600000 })]);
  assert.equal(f?.amount, "₹45,000");
  assert.equal(f?.unit, "per semester");
  assert.equal(lowestFee([course({ feePerSemesterInr: 60000 }), course({ feePerYearInr: 100000 })])?.unit, "per year");
});

test("no fee without an official source", () => {
  assert.equal(lowestFee([course({ feePerYearInr: 100 }, null), course({})]), null);
});

test("fee sort puts colleges without a checked fee last", () => {
  const row = (name: string, fee: number | null) => ({ college: { name }, fee: lowestFee(fee ? [course({ feePerYearInr: fee })] : []) });
  const names = sortRows([row("A", null), row("B", 300), row("D", 100), row("C", 100)], "fee").map((r) => r.college.name);
  assert.deepEqual(names, ["C", "D", "B", "A"]);
});
