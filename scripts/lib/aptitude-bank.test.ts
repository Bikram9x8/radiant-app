// Checks the aptitude bank as read for the import files. Run: npx tsx --test scripts/lib/aptitude-bank.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { orderDependent } from "../../lib/mcq-shuffle";
import { SETS, parseBank } from "./aptitude-bank";

const bank = parseBank();

test("40 questions, numbered 1–40, 10 per set in order", () => {
  assert.equal(bank.length, 40);
  assert.deepEqual(bank.map((q) => q.no), Array.from({ length: 40 }, (_, i) => i + 1));
  SETS.forEach((set, s) => assert.deepEqual(bank.filter((q) => q.set === set).map((q) => q.no), Array.from({ length: 10 }, (_, i) => s * 10 + i + 1)));
});

test("every question has 4 different options, a key A–D and a worked solution", () => {
  for (const q of bank) {
    assert.equal(new Set(q.options).size, 4, `#${q.no} options`);
    assert.match(q.correct, /^[A-D]$/);
    assert.ok(q.solution.length > 5, `#${q.no} solution`);
    assert.ok(!/\*\*|\s{2,}$/.test(q.text + q.solution), `#${q.no} markdown left over`);
  }
});

test("word for word: spot checks against the bank", () => {
  assert.equal(bank[0].text, "A shirt costs ₹800. The shop gives a 15% discount. What is the sale price?");
  assert.deepEqual(bank[0].options, ["₹680", "₹685", "₹700", "₹720"]);
  assert.equal(bank[0].solution, "15% of 800 = 120. 800 − 120 = ₹680.");
  assert.equal(bank[38].text, "How many corners (vertices) does a triangular prism (shaped like a tent or a ramp) have?");
  assert.equal(bank[37].correct, "A");
});

test("only question 14 ('None of these is definitely true') keeps its option order when shuffled", () => {
  assert.deepEqual(bank.filter((q) => orderDependent(q.options)).map((q) => q.no), [14]);
});
