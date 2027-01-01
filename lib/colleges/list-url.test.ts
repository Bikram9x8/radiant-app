// The /colleges list's state in its URL. Run: npx tsx --test lib/colleges/list-url.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_FILTERS, PAGE, readList, writeList, type ListState } from "./list-url";

const any: Parameters<typeof readList>[1] = { filter: () => true, college: () => true };
const read = (search: string, valid = any) => readList(new URLSearchParams(search), valid);

test("what is written is read back", () => {
  const s: ListState = { filters: { ...NO_FILTERS, course: "bca", type: "State University" }, q: "punjab", sort: "fee", limit: 60, compare: ["a-b", "c"] };
  assert.deepEqual(read(writeList("", s)), s);
});

test("the default list has a clean URL, and other parameters stay", () => {
  const empty = read("");
  assert.equal(writeList("?course=bca&q=x&sort=fee&show=40&compare=a", empty), "");
  assert.equal(writeList("?utm_source=x&course=bca", empty), "?utm_source=x");
});

test("values no college has are ignored", () => {
  const s = read("?course=nope&state=Punjab&compare=a,b", { filter: (k) => k === "state", college: (x) => x === "a" });
  assert.deepEqual(s.filters, { ...NO_FILTERS, state: "Punjab" });
  assert.deepEqual(s.compare, ["a"]);
});

test("bad sort and show values fall back", () => {
  for (const show of ["-20", "0", "21", "abc", "1e999", ""]) assert.equal(read(`?show=${show}`).limit, PAGE, show);
  assert.equal(read("?sort=price").sort, "name");
});
