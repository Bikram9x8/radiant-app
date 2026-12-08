// Unit tests for the study habits scoring (data/tests/learning-style.md, "Scoring" and the safety rule).
// Run: npx tsx --test lib/tests/study-habits/score.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { validAnswers, type Answers } from "../engine";
import { ITEMS, STUDY_DEF, TIPS, itemId } from "./content";
import { habitBand, sampleAnswers, scoreStudy } from "./score";

const all = (v: number): Answers => Object.fromEntries(ITEMS.map((_, i) => [itemId(i), v]));
const areas = (a: Answers) => Object.fromEntries(scoreStudy(a).areas.map((x) => [x.key, x]));
const prefs = (a: Answers) => Object.fromEntries(scoreStudy(a).prefs.map((x) => [x.key, x.score]));

test("the item set: 36 items, 6 per habit area, 2 per preference, 8 reverse items", () => {
  const counts: Record<string, number> = {};
  for (const [, k] of ITEMS) counts[k] = (counts[k] ?? 0) + 1;
  assert.deepEqual(counts, { Plan: 6, Focus: 6, Revise: 6, Exam: 6, Calm: 6, Pictures: 2, Words: 2, Doing: 2 });
  assert.deepEqual(
    ITEMS.map(([, , r], i) => (r ? i + 1 : 0)).filter(Boolean),
    [5, 6, 7, 15, 17, 21, 23, 25],
  );
  assert.equal(STUDY_DEF.screens.length, 36);
  assert.ok(validAnswers(STUDY_DEF, all(2)));
  assert.ok(validAnswers(STUDY_DEF, sampleAnswers()));
});

test("bands: 75+ Strong habit, 50–74 Getting there, under 50 Work on this", () => {
  assert.equal(habitBand(75), "Strong habit");
  assert.equal(habitBand(74), "Getting there");
  assert.equal(habitBand(50), "Getting there");
  assert.equal(habitBand(49), "Work on this");
});

test("all answers 0 (Never): only the reverse items score", () => {
  const k = areas(all(0));
  // Plan: items 6, 21 reversed = 8/24 = 33% · Focus: 7, 17 = 33% · Revise: 23 = 4/24 = 17% · Exam: none = 0% ·
  // Calm: 5, 15, 25 = 12/24 = 50%
  assert.deepEqual(
    Object.values(k).map((x) => [x.key, x.score, x.pct, x.band]),
    [
      ["Plan", 8, 33, "Work on this"],
      ["Focus", 8, 33, "Work on this"],
      ["Revise", 4, 17, "Work on this"],
      ["Exam", 0, 0, "Work on this"],
      ["Calm", 12, 50, "Getting there"],
    ],
  );
  assert.equal(k.Plan.tip, TIPS.Plan["Work on this"]);
  assert.equal(k.Calm.tip, TIPS.Calm["Getting there"]);
  assert.deepEqual(prefs(all(0)), { Pictures: 0, Words: 0, Doing: 0 });
  const r = scoreStudy(all(0));
  assert.equal(r.topPref, null); // all equal: "You like a mix"
  assert.equal(r.overall, Math.round((33 + 33 + 17 + 0 + 50) / 5)); // 27
  assert.equal(r.safety, false); // Calm "Getting there", items 5 and 25 answered 0
});

test("all answers 4 (Almost always): the reverse items score 0", () => {
  const k = areas(all(4));
  // Plan: 4 forward × 4 = 16 = 67% · Focus 67% · Revise: 5 × 4 = 20 = 83% · Exam: 24 = 100% · Calm: 3 × 4 = 50%
  assert.deepEqual(
    Object.values(k).map((x) => [x.key, x.score, x.pct, x.band]),
    [
      ["Plan", 16, 67, "Getting there"],
      ["Focus", 16, 67, "Getting there"],
      ["Revise", 20, 83, "Strong habit"],
      ["Exam", 24, 100, "Strong habit"],
      ["Calm", 12, 50, "Getting there"],
    ],
  );
  assert.deepEqual(prefs(all(4)), { Pictures: 8, Words: 8, Doing: 8 });
  const r = scoreStudy(all(4));
  assert.equal(r.topPref, null);
  assert.equal(r.overall, 73); // (67 + 67 + 83 + 100 + 50) / 5 = 73.4
  assert.equal(r.safety, true); // item 5 (and 25) answered 4
});

test("preferences: a clear top preference, or a mix when the top two are within 1 point", () => {
  const a = all(2);
  a[itemId(25)] = 4; // Pictures: items 26, 29
  a[itemId(28)] = 4;
  assert.equal(scoreStudy(a).topPref, "Pictures"); // 8 vs 4 vs 4
  a[itemId(26)] = 4; // Words: item 27 → Words 6, Pictures 8: 2 apart, still Pictures
  assert.equal(scoreStudy(a).topPref, "Pictures");
  a[itemId(29)] = 3; // Words: item 30 → Words 7, Pictures 8: within 1 point
  assert.equal(scoreStudy(a).topPref, null);
});

test("safety box: Calm 'Work on this', or item 5 or item 25 answered 4", () => {
  const base = all(2); // Calm 12/24 = 50% "Getting there", no item answered 4
  assert.equal(scoreStudy(base).safety, false);
  assert.equal(scoreStudy({ ...base, [itemId(4)]: 4 }).safety, true); // item 5 = 4
  assert.equal(scoreStudy({ ...base, [itemId(24)]: 4 }).safety, true); // item 25 = 4
  // Item 15 (Calm, reverse) answered 4 is not one of the two safety items, but it pulls Calm to 10/24 = 42%
  // = "Work on this", so the box shows through the Calm rule
  assert.equal(areas({ ...base, [itemId(14)]: 4 }).Calm.band, "Work on this");
  assert.equal(scoreStudy({ ...base, [itemId(14)]: 4 }).safety, true);
  // Item 3 (Plan) answered 4: no safety trigger
  assert.equal(scoreStudy({ ...base, [itemId(2)]: 4 }).safety, false);
});
