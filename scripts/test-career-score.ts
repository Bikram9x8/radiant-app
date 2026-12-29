// Checks the career test scoring (lib/career-test/score.ts). No test framework in this project, so this is
// a plain script: it prints each check and exits with code 1 if any fails.
//   npx tsx scripts/test-career-score.ts
import assert from "node:assert/strict";
import { QB, type LevelKey, type TypeKey } from "../lib/career-test/data";
import { INTEREST_ITEMS, interestItems } from "../lib/career-test/items";
import {
  aptitudeLevel,
  computeResult,
  directionLinks,
  directionsFor,
  sampleAnswers,
  scoreAptitude,
  summaryText,
  scoreInterests,
  topTypes,
  validAnswers,
  type Answers,
} from "../lib/career-test/score";

let failed = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}\n     ${e instanceof Error ? e.message.split("\n").join("\n     ") : e}`);
  }
}

const ITEMS = interestItems("11-12");
const allZero: Answers = [...ITEMS.map(() => 0), ...QB.map(() => -1)]; // -1 never matches a correct index
const allMaxRight: Answers = [...ITEMS.map(() => 4), ...QB.map((q) => q[3])];
const empty: Answers = Array(50).fill(null);

check("data: 30 interest items per group (5 per type, same type order) and 20 aptitude questions (5 per area)", () => {
  const ref = INTEREST_ITEMS["11-12"].map((q) => q[1]);
  for (const lv of Object.keys(INTEREST_ITEMS) as LevelKey[]) {
    const items = INTEREST_ITEMS[lv];
    assert.equal(items.length, 30, lv);
    for (const t of ["R", "I", "A", "S", "E", "C"]) assert.equal(items.filter((q) => q[1] === t).length, 5, `${lv} ${t}`);
    assert.deepEqual(items.map((q) => q[1]), ref, `${lv} type order`);
  }
  assert.equal(QB.length, 20);
  for (const a of ["N", "L", "V", "S"]) assert.equal(QB.filter((q) => q[0] === a).length, 5, a);
  for (const q of QB) assert.ok(q[3] >= 0 && q[3] <= 3 && q[2].length === 4, q[1]);
});

check("all zero: every type 0, every area 0, Needs practice", () => {
  assert.deepEqual(scoreInterests(allZero, "11-12"), { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 });
  assert.deepEqual(scoreAptitude(allZero), { N: 0, L: 0, V: 0, S: 0 });
  assert.equal(aptitudeLevel(0), "Needs practice");
});

check("unanswered (null) counts as 0", () => {
  assert.deepEqual(scoreInterests(empty, "11-12"), { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 });
  assert.deepEqual(scoreAptitude(empty), { N: 0, L: 0, V: 0, S: 0 });
});

check("all max: every type 20, every area 5, Strong", () => {
  assert.deepEqual(scoreInterests(allMaxRight, "11-12"), { R: 20, I: 20, A: 20, S: 20, E: 20, C: 20 });
  assert.deepEqual(scoreAptitude(allMaxRight), { N: 5, L: 5, V: 5, S: 5 });
  assert.equal(aptitudeLevel(5), "Strong");
});

check("aptitude levels: 4–5 Strong, 2–3 Average, 0–1 Needs practice", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(aptitudeLevel), ["Needs practice", "Needs practice", "Average", "Average", "Strong", "Strong"]);
});

check("ties: all equal keeps R, I, A, S, E, C", () => {
  assert.deepEqual(topTypes({ R: 7, I: 7, A: 7, S: 7, E: 7, C: 7 }), ["R", "I", "A", "S", "E", "C"]);
});

check("ties: equal pairs keep R, I, A, S, E, C order inside each score", () => {
  assert.deepEqual(topTypes({ R: 5, I: 12, A: 5, S: 12, E: 18, C: 0 }), ["E", "I", "S", "R", "A", "C"]);
  assert.deepEqual(topTypes({ R: 3, I: 3, A: 3, S: 3, E: 3, C: 9 }), ["C", "R", "I", "A", "S", "E"]);
});

check("known sample: S and I first, code \"Social – Investigative\"", () => {
  // Part A: S items 4, I items 3, others 1; Part B: Numerical all right, Logical 3, Verbal 1, Spatial 0
  const a: Answers = ITEMS.map(([, t]) => (t === "S" ? 4 : t === "I" ? 3 : 1));
  QB.forEach(([area, , , correct], i) => {
    const right = area === "N" ? 5 : area === "L" ? 3 : area === "V" ? 1 : 0;
    const nth = QB.slice(0, i).filter((q) => q[0] === area).length; // 0..4 within its area
    a.push(nth < right ? correct : (correct + 1) % 4);
  });
  const r = computeResult(a, "11-12");
  assert.deepEqual(r.interests, { R: 5, I: 15, A: 5, S: 20, E: 5, C: 5 });
  assert.deepEqual(r.order.slice(0, 2), ["S", "I"]);
  assert.equal(r.code, "Social – Investigative");
  assert.equal(r.letters, "SI");
  assert.deepEqual(r.aptitude, { N: 5, L: 3, V: 1, S: 0 });
  assert.deepEqual(r.aptitudeLevels, { N: "Strong", L: "Average", V: "Needs practice", S: "Needs practice" });
  assert.equal(r.directions.length, 3);
  assert.deepEqual(r.directions.map((d) => d.type), ["S", "I", "R"]); // R wins the 5-5-5-5 tie for third
});

check("directions per level", () => {
  const order: TypeKey[] = ["I", "S", "R", "A", "E", "C"];
  const d910 = directionsFor("9-10", order);
  assert.equal(d910[0].head, "Stream: Medical (PCB) or Non-medical (PCM)");
  assert.ok(d910[0].items.every((x) => x.startsWith("Later: ")));
  assert.equal(d910[0].exams, null);
  const d1112 = directionsFor("11-12", order);
  assert.equal(d1112[0].head, "Courses to explore");
  assert.equal(d1112[0].exams, "NEET · JEE Main · CUET");
  const dg = directionsFor("grad", order);
  assert.equal(dg[0].head, "Fields and next steps");
  assert.deepEqual(dg[0].items, ["Research and M.Sc", "Data and lab roles", "Healthcare"]);
});

const NURSING = "/colleges/course/bsc-nursing";

check("links only to pages that exist", () => {
  const [inv] = directionsFor("11-12", ["I", "S", "R", "A", "E", "C"]);
  assert.deepEqual(directionLinks(inv, { courses: [], exams: [] }, NURSING), []);
  assert.deepEqual(
    directionLinks(inv, { courses: ["bca", "btech-cse", "mba"], exams: ["jee-main", "cuet-ug", "cat"] }, NURSING).map((l) => l.href),
    ["/colleges?course=btech-cse", "/colleges?course=bca", "/colleges/exam/jee-main", "/colleges/exam/cuet-ug"],
  );
  const [ent] = directionsFor("grad", ["E", "I", "S", "R", "A", "C"]);
  assert.deepEqual(directionLinks(ent, { courses: ["mba"], exams: ["cat"] }, NURSING).map((l) => l.href), ["/colleges?course=mba", "/colleges/exam/cat"]);
});

check("B.Sc Nursing links to the nursing page, only when the card names it and a verified college offers it", () => {
  const available = { courses: ["bca", "bsc-nursing", "btech-cse", "mba"], exams: ["neet-ug"] };
  const nursingLinks = (level: LevelKey, type: TypeKey, courses = available.courses) =>
    directionLinks(directionsFor(level, [type])[0], { ...available, courses }, NURSING).filter((l) => /nursing/i.test(l.label + l.href));
  for (const level of ["9-10", "11-12"] as const)
    for (const type of ["S", "I"] as const)
      assert.deepEqual(nursingLinks(level, type), [{ href: NURSING, label: "Colleges for B.Sc. Nursing" }]);
  assert.deepEqual(nursingLinks("11-12", "S", ["bca", "btech-cse", "mba"]), []);
  assert.deepEqual(nursingLinks("11-12", "R"), []);
  assert.deepEqual(nursingLinks("grad", "S"), []);
});

check("answer validation", () => {
  assert.ok(validAnswers(allMaxRight));
  assert.equal(validAnswers(empty), null);
  assert.equal(validAnswers([...allMaxRight.slice(0, 49)]), null);
  assert.equal(validAnswers([...allMaxRight.slice(0, 30), 4, ...allMaxRight.slice(31)]), null); // Part B max is 3
});

check("sample answers are complete and fixed", () => {
  assert.ok(validAnswers(sampleAnswers("11-12")));
  assert.deepEqual(sampleAnswers("11-12"), sampleAnswers("11-12"));
  assert.deepEqual(computeResult(sampleAnswers("11-12"), "11-12").order.slice(0, 2), ["S", "I"]);
});

check("summary sentence", () => {
  const r = computeResult(sampleAnswers("11-12"), "11-12"); // Social – Investigative; numerical, logical, verbal 4/5
  assert.equal(
    summaryText(r),
    "You enjoy helping and teaching people, and researching and solving problems. Your strongest reasoning areas are numerical, logical, verbal. The directions below come from your interests; your reasoning scores are shown separately.",
  );
  const es = { ...r, order: ["E", "S", "A", "C", "I", "R"] as typeof r.order, aptitude: { N: 1, L: 1, V: 0, S: 0 } };
  assert.ok(summaryText(es).startsWith("You enjoy leading and persuading people, and helping and teaching people. Keep practising"));
});

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nAll career test scoring checks passed");
