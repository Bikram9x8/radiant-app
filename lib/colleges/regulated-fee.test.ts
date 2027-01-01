import assert from "node:assert/strict";
import { test } from "node:test";
import { courseFee, lowestFee as lowest } from "./finder";
import { feeLines } from "./format";
import { nursingFacts, nursingFaq, nursingFeeText, nursingRows } from "./nursing";
import { isPunjabRate, PUNJAB_FEE_URL } from "./regulated-fee";
import { coursesJsonLd } from "./seo";
import type { CollegeView, CourseView } from "./types";

const course = (fee: number | null, url: string | null): CourseView => ({
  courseId: "bsc-nursing", name: "B.Sc. Nursing", level: "UG", stream: "Nursing", specialization: null,
  durationYears: 4, mode: null, seats: null, feePerYearInr: fee, feePerSemesterInr: null, totalFeeInr: null,
  feeYear: fee ? "2025 (provisional)" : null, eligibility: null, entranceExams: [],
  src: { course: null, fee: url ? { url, checked: "2027-01-01" } : null, eligibility: null, exams: null },
});
const college = (slug: string, type: string, k: CourseView, state = "Punjab") =>
  ({ slug, name: slug, shortName: null, type, city: null, district: null, state, approvedBy: [], src: {}, courses: [k] }) as unknown as CollegeView;

const lowestFee = (list: CourseView[]) => lowest(list.map((k) => ({ fee: courseFee(k)?.shown ?? null })));

const govt = college("g", "Government", course(51000, PUNJAB_FEE_URL));
const priv = college("p", "Private", course(63800, PUNJAB_FEE_URL));
const own = college("o", "Private", course(150000, "https://college.example/fees"), "Haryana");
const none = college("n", "Private", course(null, null));

test("only a fee from the BFUHS prospectus is the Punjab rate", () => {
  assert.equal(isPunjabRate(govt.courses[0]), true);
  assert.equal(isPunjabRate(own.courses[0]), false);
  assert.equal(isPunjabRate(course(null, PUNJAB_FEE_URL)), false);
});

test("the Punjab rate is labelled as tuition, other fees as before", () => {
  assert.deepEqual(feeLines(priv.courses[0]), [{ amount: "₹63,800", label: "Tuition per year" }]);
  assert.deepEqual(feeLines(own.courses[0]), [{ amount: "₹1,50,000", label: "Fee per year" }]);
  assert.equal(lowestFee(priv.courses)?.punjabRate, true);
  assert.equal(lowestFee(own.courses)?.punjabRate, false);
});

test("search-engine data says whose rate it is and that it is provisional", () => {
  assert.match(JSON.stringify(coursesJsonLd(priv)), /Tuition per year, 2025 \(provisional\), Punjab Government rate/);
  assert.match(JSON.stringify(coursesJsonLd(own)), /"category":"Fee per year, 2025 \(provisional\)"/);
});

test("nursing page: with Punjab rates the text states them; without, it still says not available", () => {
  const f = nursingFacts(nursingRows([govt, priv, own, none]));
  for (const text of [nursingFeeText(f), nursingFaq(f).find((x) => /fee/.test(x.q))!.a]) {
    assert.match(text, /₹51,000 a year at government colleges and ₹63,800 a year at private colleges/);
    assert.match(text, /2 Punjab courses/);
    assert.match(text, /provisional/);
    assert.match(text, /1 other course shows/);
    assert.match(text, /The remaining 1 says/);
    assert.doesNotMatch(text, /most/);
  }
  const before = nursingFeeText(nursingFacts(nursingRows([own, none])));
  assert.match(before, /most fees here show “Not available yet” \(1 of 2 courses/);
});
