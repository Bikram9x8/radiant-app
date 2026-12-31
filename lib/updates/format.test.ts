// Which updates may show on the homepage. Run: npx tsx --test lib/updates/format.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { forSchoolOrUg } from "./format";

const item = (type: string, title: string, forWho: string | null = null, oneLine = "") => ({ type, title, forWho, oneLine });

test("PhD, MS and research posts stay off the homepage", () => {
  for (const x of [
    item("PhD", "3 PhD positions in Tactile Flight (ERC project)", "Master's graduates"),
    item("MS", "MS in data science"),
    item("Internship", "M2 research internship in photoelectrochemistry", "Final-year Master's / engineering"),
    item("Internship", "Lab internship", "Master’s/Bachelor’s graduates"),
    item("Fellowship", "Postdoctoral fellowship"),
    item("Workshop", "Winter school", null, "For M.Tech and Ph.D. students"),
  ])
    assert.equal(forSchoolOrUg(x), false, x.title);
});

test("school and UG items may show", () => {
  for (const x of [
    item("Exam date", "JEE Main 2027 session 1", "Class 12"),
    item("Scholarship", "Scholarship for first-year B.Tech students", "UG students"),
    item("Internship", "Summer internship", "B.Tech / BCA students"),
  ])
    assert.equal(forSchoolOrUg(x), true, x.title);
});
