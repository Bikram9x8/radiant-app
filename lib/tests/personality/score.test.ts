// Unit tests for the personality scoring (data/tests/personality-ipip50.md, "Scoring").
// Run: npx tsx --test lib/tests/personality/score.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { validAnswers, type Answers } from "../engine";
import { FACTOR_ORDER, ITEMS, PERSONALITY_DEF, asI, itemId } from "./content";
import { band, itemPoints, sampleAnswers, scorePersonality } from "./score";

/** Every item answered with the same IPIP answer (1–5) */
const all = (answer: number): Answers => Object.fromEntries(ITEMS.map((_, i) => [itemId(i), answer - 1]));
const byKey = (a: Answers) => Object.fromEntries(scorePersonality(a).factors.map((f) => [f.key, f]));

test("the item set: 50 items, 10 per factor, keys as on ipip.ori.org", () => {
  assert.equal(ITEMS.length, 50);
  const per: Record<string, [number, number]> = {};
  for (const [, f, k] of ITEMS) {
    per[f] ??= [0, 0];
    per[f][k === "+" ? 0 : 1]++;
  }
  // E 5+/5-, A 6+/4-, C 6+/4-, S 2+/8-, O 7+/3- = 26 forward, 24 reverse
  assert.deepEqual(per, { E: [5, 5], A: [6, 4], C: [6, 4], S: [2, 8], O: [7, 3] });
  assert.equal(PERSONALITY_DEF.screens.length, 50);
  assert.ok(validAnswers(PERSONALITY_DEF, all(3)));
  assert.equal(validAnswers(PERSONALITY_DEF, { ...all(3), q1: 5 }), null); // stored values are 0–4
  assert.equal(asI("Am the life of the party."), "I am the life of the party.");
  assert.equal(asI("Don't talk a lot."), "I don't talk a lot.");
});

test("all answers 3 (Neither): 30 per factor, every factor Middle", () => {
  const r = scorePersonality(all(3));
  assert.deepEqual(r.factors.map((f) => f.key), FACTOR_ORDER);
  for (const f of r.factors) {
    assert.equal(f.score, 30);
    assert.equal(f.band, "Middle");
  }
});

test("reverse items: forward = answer, reverse = 6 − answer", () => {
  assert.equal(itemPoints(4, "+"), 5); // answer 5, forward
  assert.equal(itemPoints(4, "-"), 1); // answer 5, reverse
  assert.equal(itemPoints(0, "-"), 5); // answer 1, reverse
  // All 5 (Very accurate): each factor = 5 × forward + 1 × reverse
  const k5 = byKey(all(5));
  assert.equal(k5.E.score, 5 * 5 + 5 * 1); // 30
  assert.equal(k5.A.score, 6 * 5 + 4 * 1); // 34
  assert.equal(k5.C.score, 34);
  assert.equal(k5.S.score, 2 * 5 + 8 * 1); // 18
  assert.equal(k5.O.score, 7 * 5 + 3 * 1); // 38
  assert.equal(k5.S.band, "Lower");
  assert.equal(k5.O.band, "Higher");
  // All 1: the mirror image
  const k1 = byKey(all(1));
  assert.equal(k1.S.score, 2 * 1 + 8 * 5); // 42
  assert.equal(k1.O.score, 7 * 1 + 3 * 5); // 22
});

test("a fully consistent high scorer gets 50, a low scorer 10", () => {
  const high: Answers = {};
  const low: Answers = {};
  ITEMS.forEach(([, , k], i) => {
    high[itemId(i)] = k === "+" ? 4 : 0; // answer 5 on forward items, 1 on reverse items
    low[itemId(i)] = k === "+" ? 0 : 4;
  });
  for (const f of scorePersonality(high).factors) assert.deepEqual([f.score, f.band], [50, "Higher"]);
  for (const f of scorePersonality(low).factors) assert.deepEqual([f.score, f.band], [10, "Lower"]);
});

test("fixed bands: 10–23 Lower, 24–36 Middle, 37–50 Higher", () => {
  assert.equal(band(23), "Lower");
  assert.equal(band(24), "Middle");
  assert.equal(band(36), "Middle");
  assert.equal(band(37), "Higher");
  assert.ok(validAnswers(PERSONALITY_DEF, sampleAnswers()));
});
