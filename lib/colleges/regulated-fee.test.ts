import assert from "node:assert/strict";
import { test } from "node:test";
import { courseFee, lowestFee as lowest } from "./finder";
import { feeLines } from "./format";
import { nursingFacts, nursingFaq, nursingFeeText, nursingRows } from "./nursing";
import { HARYANA_FEE_URL, MM_MULLANA_FEE_URL, ownFeeNote, PUNJAB_FEE_URL, stateRate } from "./regulated-fee";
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
  assert.equal(stateRate(govt.courses[0])?.state, "Punjab");
  assert.equal(stateRate(own.courses[0]), null);
  assert.equal(stateRate(course(null, PUNJAB_FEE_URL)), null);
});

test("the Punjab rate is labelled as tuition, other fees as before", () => {
  assert.deepEqual(feeLines(priv.courses[0]), [{ amount: "₹63,800", label: "Tuition per year" }]);
  assert.deepEqual(feeLines(own.courses[0]), [{ amount: "₹1,50,000", label: "Fee per year" }]);
  assert.equal(lowestFee(priv.courses)?.rateTag, "Punjab Government rate");
  assert.equal(lowestFee(own.courses)?.rateTag, null);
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
    assert.match(text, /Across all the states on this page, 1 other course shows a fee its college publishes and 1 says “Not available yet” \(1 in Punjab\)\./);
    assert.doesNotMatch(text, /most/);
  }
  const before = nursingFeeText(nursingFacts(nursingRows([own, none])));
  assert.match(before, /most fees here show “Not available yet” \(1 of 2 courses/);
});

const haryana = (slug: string, type: string, fee: number) =>
  college(slug, type, { ...course(fee, HARYANA_FEE_URL), feeYear: "2026-27 (provisional)" }, "Haryana");
const hGovt = haryana("hg", "Government", 20000);
const hPriv = haryana("hp", "Private", 60000);

test("the Haryana rate is labelled as tuition, with its own government's name", () => {
  assert.equal(stateRate(hPriv.courses[0])?.tag, "Haryana Government rate");
  assert.match(stateRate(hPriv.courses[0])!.note, /2026-27.*affiliated to Pt\. B\.D\. Sharma UHS Rohtak\. Provisional/);
  assert.equal(stateRate(hPriv.courses[0])!.page("Private"), "page 2460");
  assert.equal(stateRate(hGovt.courses[0])!.page("Government"), "page 2458");
  assert.deepEqual(feeLines(hPriv.courses[0]), [{ amount: "₹60,000", label: "Tuition per year" }]);
  assert.match(JSON.stringify(coursesJsonLd(hPriv)), /Tuition per year, 2026-27 \(provisional\), Haryana Government rate/);
});

test("nursing page: both states' rates are stated, and neither is counted as a college's own fee", () => {
  const text = nursingFeeText(nursingFacts(nursingRows([govt, priv, hGovt, hPriv, own, none])));
  assert.match(text, /Punjab Government tuition is ₹51,000 a year at government colleges and ₹63,800 a year at private colleges/);
  assert.match(text, /2 Punjab courses show this rate/);
  assert.match(text, /Haryana Government tuition is ₹20,000 a year at government colleges and ₹60,000 a year at private colleges/);
  assert.match(text, /2 Haryana courses show this rate/);
  assert.match(text, /1 other course shows/);
  assert.match(text, /Across all the states on this page, 1 other course shows .* and 1 says “Not available yet” \(1 in Punjab\)\./);
});

test("nursing page: courses without a fee are counted for the whole page, state by state", () => {
  const hNone = { ...none, slug: "hn", state: "Haryana" };
  const text = nursingFeeText(nursingFacts(nursingRows([priv, hPriv, none, hNone, { ...hNone, slug: "hn2" }])));
  assert.match(text, /1 Haryana course shows this rate\. Across all the states on this page, 3 courses say “Not available yet” \(1 in Punjab and 2 in Haryana\)\.$/);
  assert.doesNotMatch(text, /remaining/);
});

test("MM Mullana's fee keeps its fee sheet's words", () => {
  const mm = course(180000, MM_MULLANA_FEE_URL);
  assert.deepEqual(feeLines(mm), [{ amount: "₹1,80,000", label: "Fee for 1st Year" }]);
  assert.equal(courseFee(mm)?.shown.unit, "for 1st Year");
  assert.equal(stateRate(mm), null);
  assert.match(ownFeeNote(mm)!, /Tuition fee increases @ 7% per annum/);
  assert.equal(ownFeeNote(own.courses[0]), null);
});
