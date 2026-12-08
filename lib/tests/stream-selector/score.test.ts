// Unit tests for the stream selector scoring (data/tests/stream-selector.md, "Scoring").
// Run: npx tsx --test lib/tests/stream-selector/score.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { BLANK, validAnswers, type Answers } from "../engine";
import { INTERESTS, STREAM_DEF, interestId, type StreamKey } from "./content";
import { NOTE_BIOLOGY, NOTE_COMMERCE, NOTE_MATHS, NOTE_SPREAD, fitLabel, sampleAnswers, scoreStream } from "./score";

/** Complete answers: subject ratings, marks, the interest answer per stream, P1, P2 */
function answers(
  subj: [number, number, number, number],
  perStream: Record<StreamKey, number>,
  marks: [number, number],
  p1: number,
  p2: number,
): Answers {
  const a: Answers = { s1: subj[0], s2: subj[1], s3: subj[2], s4: subj[3], mathsMarks: marks[0], scienceMarks: marks[1], p1, p2 };
  INTERESTS.forEach(([, k], i) => (a[interestId(i)] = perStream[k]));
  return a;
}

const byKey = (r: ReturnType<typeof scoreStream>) => Object.fromEntries(r.ranked.map((s) => [s.key, s]));

test("the item set: 24 interests, 6 per stream, and valid answer checking", () => {
  const counts = { M: 0, N: 0, C: 0, A: 0 };
  INTERESTS.forEach(([, k]) => counts[k]++);
  assert.deepEqual(counts, { M: 6, N: 6, C: 6, A: 6 });
  assert.equal(STREAM_DEF.screens.length, 31); // 4 subjects + 1 marks screen + 24 interests + 2 practical
  const ok = answers([2, 2, 2, 2], { M: 2, N: 2, C: 2, A: 2 }, [BLANK, BLANK], 0, 0);
  assert.ok(validAnswers(STREAM_DEF, ok));
  assert.equal(validAnswers(STREAM_DEF, { ...ok, s1: 5 }), null); // out of range
  assert.equal(validAnswers(STREAM_DEF, { ...ok, mathsMarks: 101 }), null);
  assert.equal(validAnswers(STREAM_DEF, { ...ok, extra: 1 }), null); // unknown item
  const missing = { ...ok };
  delete missing.p2;
  assert.equal(validAnswers(STREAM_DEF, missing), null);
  assert.ok(validAnswers(STREAM_DEF, sampleAnswers()));
});

test("fit labels: 70+ Strong, 45–69 Good, under 45 Less likely", () => {
  assert.equal(fitLabel(100), "Strong fit");
  assert.equal(fitLabel(70), "Strong fit");
  assert.equal(fitLabel(69), "Good fit");
  assert.equal(fitLabel(45), "Good fit");
  assert.equal(fitLabel(44), "Less likely fit");
});

test("1. all answers equal: four equal fits, tie-break M, N, C, A, spread note, no other notes", () => {
  const r = scoreStream(answers([2, 2, 2, 2], { M: 2, N: 2, C: 2, A: 2 }, [BLANK, BLANK], 0, 4));
  assert.deepEqual(r.ranked.map((s) => s.key), ["M", "N", "C", "A"]);
  for (const s of r.ranked) {
    assert.equal(s.interest, 12);
    assert.equal(s.subject, 4);
    assert.equal(s.fit, 50); // round(100 × 16 / 32)
    assert.equal(s.label, "Good fit");
    assert.deepEqual(s.notes, []);
    assert.deepEqual(s.liked, []); // "Unsure" is not liked
  }
  assert.equal(r.spreadNote, NOTE_SPREAD);
  assert.equal(r.maths, "Yes");
  assert.equal(r.matters, "Not sure yet");
});

test("2. clear Medical: Medical first at 100%, the two liked Medical items, Maths note on Non-medical", () => {
  const r = scoreStream(answers([1, 4, 4, 1], { M: 4, N: 1, C: 1, A: 1 }, [40, 85], 1, 2));
  const k = byKey(r);
  assert.deepEqual(r.ranked.map((s) => s.key), ["M", "N", "C", "A"]); // C and A tie at 25%: equal interest, so M, N, C, A order
  assert.equal(k.M.interest, 24);
  assert.equal(k.M.subject, 8);
  assert.equal(k.M.fit, 100);
  assert.equal(k.M.label, "Strong fit");
  assert.equal(k.N.fit, 34); // (6 + 5) / 32
  assert.equal(k.C.fit, 25);
  assert.equal(k.A.fit, 25);
  assert.deepEqual(k.M.liked, ["learning how the human body works", "caring for sick or injured people"]);
  assert.deepEqual(k.M.notes, []); // Biology rated 4, Science 85%
  assert.deepEqual(k.N.notes, [NOTE_MATHS]); // Non-medical in the top 2 and Maths rated 1 (and 40%)
  assert.equal(r.spreadNote, null);
  assert.equal(r.matters, "Helping people");
});

test("3. clear Commerce with P1 = No: Commerce first, Maths note on Non-medical, Commerce note", () => {
  const r = scoreStream(answers([2, 0, 1, 3], { M: 0, N: 3, C: 4, A: 1 }, [72, 30], 2, 3));
  const k = byKey(r);
  assert.deepEqual(r.ranked.map((s) => s.key), ["C", "N", "A", "M"]);
  assert.equal(k.C.fit, 91); // (24 + 5) / 32
  assert.equal(k.C.label, "Strong fit");
  assert.equal(k.N.fit, 66); // (18 + 3) / 32 = 65.6
  assert.equal(k.N.label, "Good fit");
  assert.equal(k.A.fit, 38); // (6 + 6) / 32 = 37.5
  assert.equal(k.M.fit, 3);
  assert.deepEqual(k.N.notes, [NOTE_MATHS]); // P1 = No (Maths marks 72 alone would not trigger it)
  assert.deepEqual(k.C.notes, [NOTE_COMMERCE]);
  assert.deepEqual(k.M.notes, []); // Medical is not in the top 2 (Science 30% does not matter then)
  assert.equal(r.maths, "No");
  assert.equal(r.spreadNote, null);
});

test("Biology note: Medical in the top 2 with Science under 50%", () => {
  const r = scoreStream(answers([1, 3, 3, 1], { M: 4, N: 2, C: 1, A: 1 }, [BLANK, 42], 0, 0));
  assert.deepEqual(byKey(r).M.notes, [NOTE_BIOLOGY]);
});
