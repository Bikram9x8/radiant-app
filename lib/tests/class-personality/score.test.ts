// Unit tests for the class personality tests and the class-test score bands.
// Run: npx tsx --test lib/tests/class-personality/score.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validAnswers, type Answers } from "../engine";
import { bandFor } from "../bands";
import { CLASS_BANDS, CLASS_MCQ_BANDS, CLASS_MCQ_BANDS_OUT_OF, CLASS_MCQ_TESTS } from "../class-tests/shared";
import { CLASS_PERSONALITY_DATA, CLASS_PERSONALITY_DEFS, classPersonalitySlug, itemId } from "./content";
import { areaBand, classSampleAnswers, itemPoints, scoreClassPersonality } from "./score";
import type { ClassPersonalityData } from "./types";

const SOURCE = "C:/radiant edu/data/tests/class-tests";

/** Every statement answered with the same answer (1–5) */
const all = (d: ClassPersonalityData, answer: number): Answers => Object.fromEntries(d.items.map((it) => [itemId(it.n), answer - 1]));
/** Agree fully with forward statements and not at all with reverse ones (or the opposite) */
const keyed = (d: ClassPersonalityData, high: boolean): Answers =>
  Object.fromEntries(d.items.map((it) => [itemId(it.n), (it.key === "+") === high ? 4 : 0]));
const byKey = (d: ClassPersonalityData, a: Answers) => Object.fromEntries(scoreClassPersonality(d, a).areas.map((x) => [x.key, x]));

for (const band of CLASS_BANDS) {
  const d = CLASS_PERSONALITY_DATA[band];
  const def = CLASS_PERSONALITY_DEFS[band];

  test(`${band}: the statement set: 30 statements, 6 per area, 3 forward and 3 reverse each`, () => {
    assert.equal(d.items.length, 30);
    assert.deepEqual(
      d.items.map((it) => it.n),
      Array.from({ length: 30 }, (_, i) => i + 1),
    );
    const per: Record<string, [number, number]> = {};
    for (const it of d.items) {
      per[it.trait] ??= [0, 0];
      per[it.trait][it.key === "+" ? 0 : 1]++;
    }
    assert.deepEqual(per, { E: [3, 3], A: [3, 3], C: [3, 3], S: [3, 3], O: [3, 3] });
    assert.equal(d.scale.length, 5);
    for (const k of Object.keys(d.traits)) assert.equal(d.results[k as keyof typeof d.results].length, 3);
    assert.equal(def.slug, classPersonalitySlug(band));
    assert.equal(def.screens.length, 30);
    assert.ok(validAnswers(def, all(d, 3)));
    assert.equal(validAnswers(def, { ...all(d, 3), q1: 5 }), null); // stored values are 0–4
    assert.equal(validAnswers(def, { ...all(d, 3), q31: 0 }), null); // no extra items
  });

  test(`${band}: copied verbatim from data/tests/class-tests/personality-class-${band}.json`, { skip: !fs.existsSync(SOURCE) }, () => {
    const json = JSON.parse(fs.readFileSync(`${SOURCE}/personality-class-${band}.json`, "utf8"));
    assert.deepEqual(d, json);
  });

  test(`${band}: same answer everywhere gives 18 (Balanced) in every area`, () => {
    for (const answer of [1, 3, 5]) {
      for (const a of scoreClassPersonality(d, all(d, answer)).areas) {
        assert.equal(a.score, 18);
        assert.equal(a.band, "Balanced");
        assert.equal(a.text, d.results[a.key][1]);
      }
    }
  });

  test(`${band}: reverse keys: fully keyed answers give 30 / 6`, () => {
    for (const a of scoreClassPersonality(d, keyed(d, true)).areas) {
      assert.equal(a.score, 30);
      assert.equal(a.band, "Shows a lot");
      assert.equal(a.text, d.results[a.key][0]);
    }
    for (const a of scoreClassPersonality(d, keyed(d, false)).areas) {
      assert.equal(a.score, 6);
      assert.equal(a.band, "Shows less");
      assert.equal(a.text, d.results[a.key][2]);
    }
  });

  test(`${band}: the sample shows all three bands`, () => {
    const r = byKey(d, classSampleAnswers(d));
    assert.deepEqual(
      Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [v.score, v.band]])),
      { E: [12, "Shows less"], A: [30, "Shows a lot"], C: [24, "Shows a lot"], S: [18, "Balanced"], O: [30, "Shows a lot"] },
    );
  });
}

test("item points: forward = answer, reverse = 6 − answer", () => {
  assert.equal(itemPoints(0, "+"), 1);
  assert.equal(itemPoints(4, "+"), 5);
  assert.equal(itemPoints(0, "-"), 5);
  assert.equal(itemPoints(4, "-"), 1);
});

test("area bands: 6–14 Shows less · 15–23 Balanced · 24–30 Shows a lot", () => {
  assert.equal(areaBand(6), "Shows less");
  assert.equal(areaBand(14), "Shows less");
  assert.equal(areaBand(15), "Balanced");
  assert.equal(areaBand(23), "Balanced");
  assert.equal(areaBand(24), "Shows a lot");
  assert.equal(areaBand(30), "Shows a lot");
});

test("class aptitude/reasoning bands (0–30): 24–30 Strong · 15–23 Good · 0–14 Needs practice", () => {
  const b = (score: number) => bandFor(CLASS_MCQ_BANDS, score, 30, CLASS_MCQ_BANDS_OUT_OF);
  assert.equal(b(0), "Needs practice");
  assert.equal(b(14), "Needs practice");
  assert.equal(b(15), "Good");
  assert.equal(b(23), "Good");
  assert.equal(b(24), "Strong");
  assert.equal(b(30), "Strong");
});

test("aptitude practice bands (10 questions) are unchanged", () => {
  const bands = [
    { min: 8, label: "Strong" },
    { min: 5, label: "Average" },
    { min: 0, label: "Needs practice" },
  ];
  assert.equal(bandFor(bands, 8, 10), "Strong");
  assert.equal(bandFor(bands, 7, 10), "Average");
  assert.equal(bandFor(bands, 4, 10), "Needs practice");
  assert.equal(bandFor(bands, 16, 20), "Strong"); // scaled to 10, as before
});

test("the six MCQ class tests match manifest.json (titles, files, 30 questions, 30 minutes, bands)", { skip: !fs.existsSync(SOURCE) }, () => {
  const m = JSON.parse(fs.readFileSync(`${SOURCE}/manifest.json`, "utf8"));
  const mcq = m.tests.filter((t: { kind: string }) => t.kind !== "personality");
  assert.equal(mcq.length, 6);
  for (const t of mcq) {
    const ours = CLASS_MCQ_TESTS.find((x) => x.file === t.file);
    assert.ok(ours, t.file);
    assert.equal(ours.title, t.title);
    assert.equal(ours.kind, t.kind);
    assert.equal(ours.band, t.classBand);
    assert.equal(t.questions, 30);
    assert.equal(t.timeLimitMin, 30);
    assert.deepEqual(t.bands, CLASS_MCQ_BANDS);
  }
  const pers = m.tests.filter((t: { kind: string }) => t.kind === "personality");
  for (const t of pers) assert.equal(CLASS_PERSONALITY_DEFS[t.classBand as keyof typeof CLASS_PERSONALITY_DEFS].title, t.title);
  assert.equal(m.published, false);
  assert.equal(m.paid, true);
});
