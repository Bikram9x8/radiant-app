// Run: npx tsx --test lib/db-url.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse } from "pg-connection-string";
import { secureDbUrl } from "./db-url";

const base = "postgresql://user:p%40ss@ep-x-pooler.example.neon.tech/db";

test("require / prefer / verify-ca become verify-full; other parameters stay", () => {
  for (const mode of ["require", "prefer", "verify-ca", "REQUIRE"]) {
    const out = secureDbUrl(`${base}?sslmode=${mode}&channel_binding=require`)!;
    const q = new URL(out).searchParams;
    assert.equal(q.get("sslmode"), "verify-full");
    assert.equal(q.get("channel_binding"), "require");
    assert.ok(out.startsWith("postgresql://user:p%40ss@ep-x-pooler.example.neon.tech/db?"));
  }
});

test("nothing is loosened: verify-full, disable, no sslmode and uselibpqcompat are left exactly as they are", () => {
  for (const url of [`${base}?sslmode=verify-full`, `${base}?sslmode=disable`, base, `${base}?uselibpqcompat=true&sslmode=require`]) {
    assert.equal(secureDbUrl(url), url);
  }
  assert.equal(secureDbUrl(undefined), undefined);
  assert.equal(secureDbUrl("not a url"), "not a url");
});

test("pg reads the result as full certificate checking, with no warning", () => {
  const warnings: string[] = [];
  const orig = process.emitWarning;
  process.emitWarning = ((w: string | Error) => void warnings.push(String(w))) as typeof process.emitWarning;
  try {
    const before = parse(`${base}?sslmode=require`);
    const after = parse(secureDbUrl(`${base}?sslmode=require`)!);
    // Same TLS settings as pg used before: certificate verified (rejectUnauthorized not turned off)
    assert.deepEqual(after.ssl, before.ssl);
    assert.notEqual((after.ssl as { rejectUnauthorized?: boolean } | boolean) , false);
    assert.equal(after.password, "p@ss");
  } finally {
    process.emitWarning = orig;
  }
  assert.equal(warnings.filter((w) => w.includes("SSL modes")).length, 1); // only the "before" parse warned
});
