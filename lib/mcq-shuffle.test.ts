// Unit tests for the per-attempt MCQ shuffle and scoring by option (not by position).
// Run: npx tsx --test lib/mcq-shuffle.test.ts
import { before, test } from "node:test";
import assert from "node:assert/strict";

process.env.NEXTAUTH_SECRET ??= "unit-test-secret"; // for the start-token tests only
process.env.DATABASE_URL ??= "postgresql://unit:test@localhost:5432/none"; // never connected: no query runs here

import {
  IDENTITY,
  attemptLayout,
  isOptionOrder,
  newSeed,
  optionOrderFor,
  orderDependent,
  originalAt,
  shownIndexOf,
} from "./mcq-shuffle";

// lib/mcq is loaded after the env above is set (it imports Prisma and next-auth)
let mcq: typeof import("./mcq");
before(async () => {
  mcq = await import("./mcq");
});

const seeds = Array.from({ length: 2000 }, (_, i) => `seed-${i}-abcdef`);

test("option order: always a permutation of A–D, the same for the same seed and question", () => {
  for (const s of seeds.slice(0, 200)) {
    const o = optionOrderFor(s, "q1", false);
    assert.ok(isOptionOrder(o), o);
    assert.equal(optionOrderFor(s, "q1", false), o);
  }
  assert.ok(isOptionOrder("CADB"));
  assert.ok(!isOptionOrder("AABC"));
  assert.ok(!isOptionOrder("ABC"));
});

test("option order: varies between attempts and between questions, and is roughly fair", () => {
  const perms = new Set(seeds.map((s) => optionOrderFor(s, "q1", false)));
  assert.equal(perms.size, 24); // every one of the 24 orders turns up
  // Each original option is shown first about a quarter of the time
  const first: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const s of seeds) first[optionOrderFor(s, "q1", false)[0]]++;
  for (const k of "ABCD") assert.ok(first[k] > 400 && first[k] < 600, `${k} first ${first[k]} times`);
  // Two questions in the same attempt don't share one order every time
  const same = seeds.slice(0, 200).filter((s) => optionOrderFor(s, "q1", false) === optionOrderFor(s, "q2", false)).length;
  assert.ok(same < 30, `same order ${same}/200`);
  // A new seed is new each time
  assert.notEqual(newSeed(), newSeed());
});

test("no shuffle: questions marked keep, order-dependent options, and old tokens without a seed", () => {
  assert.equal(optionOrderFor("seed-1-abcdef", "q1", true), IDENTITY);
  assert.equal(optionOrderFor(null, "q1", false), IDENTITY);
  assert.ok(orderDependent(["All roses fade", "Some roses fade", "No rose fades", "None of these is definitely true"]));
  assert.ok(orderDependent(["1", "2", "3", "All of the above"]));
  assert.ok(orderDependent(["x", "y", "Both A and B", "z"]));
  assert.ok(orderDependent(["x", "y", "A and C", "z"]));
  assert.ok(orderDependent(["x", "y", "Option B is wrong", "z"]));
  assert.ok(!orderDependent(["₹680", "₹685", "₹700", "₹720"]));
  assert.ok(!orderDependent(["Brush", "Pen", "Book", "Paper"]));
  assert.ok(!orderDependent(["A", "B", "C", "D"])); // single letters are answers to "what comes next", not references
  assert.ok(orderDependent(["x", "y", "Neither A nor C", "z"]));
  assert.ok(orderDependent(["x", "y", "Both of these", "z"]));
  // Ordinary words that happen to be "both"/"neither" don't count
  assert.ok(!orderDependent(["Neither of the boys have finished.", "Neither of the boys has finished.", "Neither of the boy has finished.", "Neither of the boys are finished."]));
  assert.ok(!orderDependent(["Both sides are equal", "x", "y", "z"]));
});

test("question order: kept unless the test shuffles questions; then a fixed permutation per attempt", () => {
  const qs = Array.from({ length: 10 }, (_, i) => ({ id: `q${i + 1}`, keep: i === 3 }));
  const plain = attemptLayout("seed-7-abcdef", qs, false);
  assert.deepEqual(plain.map((l) => l.id), qs.map((q) => q.id));
  assert.equal(plain[3].options, IDENTITY); // the kept question
  const mixed = attemptLayout("seed-7-abcdef", qs, true);
  assert.deepEqual([...mixed.map((l) => l.id)].sort(), [...qs.map((q) => q.id)].sort());
  assert.notDeepEqual(mixed.map((l) => l.id), qs.map((q) => q.id));
  assert.deepEqual(attemptLayout("seed-7-abcdef", qs, true), mixed);
  assert.deepEqual(attemptLayout(null, qs, true).map((l) => l.options), qs.map(() => IDENTITY));
});

test("scoring is by the correct option, never by position", () => {
  const { scoreAttempt } = mcq;
  const questions = [{ id: "q1", correctOption: "C" as const }];
  const t0 = new Date("2026-12-09T10:00:00Z");
  const t1 = new Date("2026-12-09T10:05:00Z");
  let byPositionRight = 0;
  for (const s of seeds.slice(0, 400)) {
    const layout = attemptLayout(s, [{ id: "q1", keep: false }], false);
    const order = layout[0].options;
    // The student picks the option that reads like the right answer, wherever it is shown
    const place = shownIndexOf(order, "C");
    const right = scoreAttempt({ questions, answers: { q1: originalAt(order, place) }, startedAt: t0, now: t1, timeLimitMin: 10, layout });
    assert.equal(right.score, 1);
    assert.equal(right.results[0].optionOrder, order === "ABCD" ? null : order); // what was shown is recorded
    assert.equal(right.results[0].position, 1);
    // Always tapping the 3rd place on screen is only right when C happens to be shown there
    const third = scoreAttempt({ questions, answers: { q1: originalAt(order, 2) }, startedAt: t0, now: t1, timeLimitMin: 10, layout });
    assert.equal(third.score, order[2] === "C" ? 1 : 0);
    byPositionRight += third.score;
  }
  assert.ok(byPositionRight > 50 && byPositionRight < 150, `3rd place right ${byPositionRight}/400`);
  // Skipped and unknown answers
  const r = scoreAttempt({ questions, answers: { q9: "C" }, startedAt: t0, now: t1, timeLimitMin: null });
  assert.deepEqual([r.score, r.results[0].selected, r.results[0].optionOrder, r.results[0].position], [0, null, null, null]);
});

test("start token carries the seed; a changed seed or test is refused; old tokens still work", () => {
  const { readStartToken, signStartToken, verifyStartToken } = mcq;
  const now = new Date();
  const tok = signStartToken("test-1", now, "abcdefghijklmnop");
  assert.deepEqual(readStartToken(tok, "test-1", now), { startedAt: now, seed: "abcdefghijklmnop" });
  assert.equal(readStartToken(tok, "test-2", now), null);
  // Swap the seed inside the payload: the signature no longer matches
  const [payload, sig] = tok.split(".");
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload, "base64url").toString()), r: "zzzzzzzzzzzzzzzz" })).toString("base64url");
  assert.equal(readStartToken(`${forged}.${sig}`, "test-1", now), null);
  // A token from before the shuffle (no seed): accepted, no shuffle
  const old = signStartToken("test-1", now);
  assert.deepEqual(readStartToken(old, "test-1", now), { startedAt: now, seed: null });
  assert.deepEqual(verifyStartToken(old, "test-1", now), now);
});
