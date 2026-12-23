// The class tests (Class 5–6, 7–8, 9–10): imports the six aptitude and reasoning sheets from
// data/tests/class-tests as practice tests in the MCQ module (30 questions, 30-minute timer, shuffled options, the
// answer and explanation after submitting). The personality tests are code (lib/tests/class-personality), not imported.
//
//   Dry run (default; reads the database only, writes nothing):
//     npx tsx scripts/import-class-tests.ts --db .env
//   Write (only after the dry-run report has been approved, and after a Neon backup branch):
//     npx tsx scripts/import-class-tests.ts --db <env file> --write [--main]
//
// --write to the main database is refused unless --main is also passed (scripts/lib/db-target.ts).
// Each sheet is checked with the same row rules as the admin Excel import (lib/mcq-import.ts parseImportFile), and its
// title, class group, 30 questions and 30 minutes are checked against manifest.json. What --write creates, in one
// transaction:
//   - per class group: 1 CourseNode CHAPTER under Competitive ("class-tests-5-6" …), INACTIVE (never shown on the
//     course pages), only if it doesn't exist yet
//   - per sheet: 30 McqQuestion rows, 1 McqTest (30-minute timer, UNPUBLISHED), 30 McqTestQuestion links
// Nothing is ever updated or deleted; --write is refused when any of the six tests already exists.
// Even once published, the tests stay closed while NEXT_PUBLIC_SHOW_CLASS_TESTS is off (lib/tests/class-tests/server.ts).
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { openDb } from "./lib/db-target";
import {
  CLASS_BANDS,
  CLASS_CHAPTER,
  CLASS_MCQ_MINUTES,
  CLASS_MCQ_QUESTIONS,
  CLASS_MCQ_TESTS,
  CLASS_TESTS_COURSE,
} from "../lib/tests/class-tests/shared";

const SRC_DIR = "C:/radiant edu/data/tests/class-tests";

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const ALLOW_MAIN = args.includes("--main");
const dbIdx = args.indexOf("--db");
const dbFile = dbIdx >= 0 ? args[dbIdx + 1] : undefined;

type ManifestTest = { slug: string; kind: string; classBand: string; title: string; questions: number; timeLimitMin?: number; file: string };

async function main() {
  if (!dbFile) {
    console.error("Usage: npx tsx scripts/import-class-tests.ts --db <env file> [--write [--main]]");
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(SRC_DIR, "manifest.json"), "utf8")) as { published: boolean; tests: ManifestTest[] };
  if (manifest.published !== false) throw new Error("manifest.json must say published: false");

  const db = openDb(dbFile, { write: WRITE, allowMain: ALLOW_MAIN });
  // lib/mcq-import reads lib/prisma, which uses DATABASE_URL: point it at the same database before loading it
  const url = fs.readFileSync(dbFile, "utf8").match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m)?.[1];
  if (!url) throw new Error("No DATABASE_URL in the --db file");
  process.env.DATABASE_URL = url;
  const { parseImportFile, rowsToImport } = await import("../lib/mcq-import");

  try {
    const root = await db.courseNode.findFirst({ where: { parentId: null, slug: CLASS_TESTS_COURSE, kind: "COURSE" }, select: { id: true, isActive: true } });
    if (!root || !root.isActive) throw new Error(`The "${CLASS_TESTS_COURSE}" course is missing or inactive`);
    let position = await db.courseNode.count({ where: { parentId: root.id } });

    let problems = 0;
    const chapters: { band: string; slug: string; name: string; id: string | null; position: number }[] = [];
    for (const band of CLASS_BANDS) {
      const ch = CLASS_CHAPTER[band];
      const existing = await db.courseNode.findFirst({ where: { parentId: root.id, slug: ch.slug }, select: { id: true, kind: true, isActive: true } });
      if (existing && (existing.kind !== "CHAPTER" || existing.isActive)) {
        console.log(`  Chapter "${ch.slug}" exists but is not an INACTIVE CHAPTER (kind ${existing.kind}, active ${existing.isActive})`);
        problems++;
      }
      chapters.push({ band, slug: ch.slug, name: ch.name, id: existing?.id ?? null, position: existing ? -1 : position++ });
    }

    const plan: { band: string; title: string; description: string; file: string; questions: ReturnType<typeof rowsToImport> }[] = [];
    for (const t of CLASS_MCQ_TESTS) {
      const m = manifest.tests.find((x) => x.file === t.file);
      if (!m || m.title !== t.title || m.classBand !== t.band || m.kind !== t.kind || m.questions !== CLASS_MCQ_QUESTIONS || m.timeLimitMin !== CLASS_MCQ_MINUTES) {
        console.log(`  ${t.file}: does not match manifest.json (title, class group, kind, 30 questions, 30 minutes)`);
        problems++;
      }
      const chapter = chapters.find((c) => c.band === t.band)!;
      // A chapter id that can't exist yet: the duplicate check then reads nothing
      const parsed = await parseImportFile(fs.readFileSync(path.join(SRC_DIR, t.file)), t.file, chapter.id ?? `${chapter.slug}-not-created-yet`);
      if (!parsed.ok) throw new Error(`${t.file}: ${parsed.error}`);
      const bad = parsed.rows.filter((r) => r.status !== "ready");
      for (const r of bad) console.log(`  ${t.file} row ${r.rowNumber}: ${r.status}: ${r.messages.join(" ")}`);
      problems += bad.length;
      const questions = rowsToImport(parsed, false);
      if (questions.length !== CLASS_MCQ_QUESTIONS) {
        console.log(`  ${t.file}: ${questions.length} rows ready, expected ${CLASS_MCQ_QUESTIONS}`);
        problems++;
      }
      if ((await db.mcqTest.count({ where: { title: t.title } })) > 0) {
        console.log(`  ${t.title}: a test with this title already exists`);
        problems++;
      }
      plan.push({ band: t.band, title: t.title, description: t.description, file: t.file, questions });
    }

    console.log("Rows that --write would create:");
    for (const c of chapters)
      console.log(
        c.id
          ? `  CourseNode: none for ${c.slug} (it already exists, id ${c.id})`
          : `  CourseNode x1: parentId = Competitive (${root.id}), name "${c.name}", slug "${c.slug}", kind CHAPTER, position ${c.position}, isActive FALSE`,
      );
    for (const p of plan) {
      const answers = p.questions.map((q) => q.correctOption).join("");
      console.log(`  McqTest x1: "${p.title}" (${p.file}), chapter class-tests-${p.band}, timeLimitMin ${CLASS_MCQ_MINUTES}, isPublished false, shuffleQuestions false`);
      console.log(`    McqQuestion x${p.questions.length} + McqTestQuestion x${p.questions.length} (positions 0–${p.questions.length - 1}); answers ${answers}`);
      p.questions.slice(0, 2).forEach((q, i) => console.log(`      ${i}. [${q.correctOption}] ${q.text.slice(0, 80)}`));
    }
    const nodes = chapters.filter((c) => !c.id).length;
    const qs = plan.reduce((n, p) => n + p.questions.length, 0);
    console.log(`\nTotal: ${nodes} CourseNode, ${plan.length} McqTest, ${qs} McqQuestion, ${qs} McqTestQuestion`);
    if (problems > 0) {
      console.log(`\n${problems} problem(s): --write is blocked until they are fixed.`);
      process.exitCode = 1;
      return;
    }
    console.log("Problems: 0");
    if (!WRITE) {
      console.log("\nDRY RUN: nothing was written. Re-run with --write after the report is approved.");
      return;
    }

    const now = new Date();
    await db.$transaction(
      async (tx) => {
        const ids: Record<string, string> = {};
        for (const c of chapters) {
          ids[c.band] =
            c.id ??
            (
              await tx.courseNode.create({
                data: { parentId: root.id, name: c.name, slug: c.slug, kind: "CHAPTER", position: c.position, isActive: false },
                select: { id: true },
              })
            ).id;
        }
        for (const p of plan) {
          const chapterId = ids[p.band];
          const rows = p.questions.map((q) => ({ ...q, id: randomUUID(), chapterId }));
          await tx.mcqQuestion.createMany({ data: rows });
          const testId = randomUUID();
          await tx.mcqTest.create({
            data: { id: testId, title: p.title, description: p.description, chapterId, timeLimitMin: CLASS_MCQ_MINUTES, isPublished: false, createdAt: now },
          });
          await tx.mcqTestQuestion.createMany({ data: rows.map((q, position) => ({ testId, questionId: q.id, position })) });
          console.log(`Created "${p.title}" (${testId}), unpublished`);
        }
      },
      { timeout: 60000 },
    );
    console.log("WRITE done. The six tests are UNPUBLISHED and their chapters INACTIVE. They stay closed while NEXT_PUBLIC_SHOW_CLASS_TESTS is off.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
