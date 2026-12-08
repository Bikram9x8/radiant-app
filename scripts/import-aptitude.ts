// Aptitude practice: builds the four import files from data/tests/aptitude-bank.md and imports them as practice
// tests (the existing MCQ module: 10-minute timer, shuffled options, worked solutions after submitting).
//
//   Build the import files (no database):
//     npx tsx scripts/import-aptitude.ts --build
//   Dry run (default; reads the database only, writes nothing):
//     npx tsx scripts/import-aptitude.ts --db .env
//   Write (only after the dry-run report has been approved, and after a Neon backup branch):
//     npx tsx scripts/import-aptitude.ts --db <env file> --write [--main]
//
// --write to the main database is refused unless --main is also passed (scripts/lib/db-target.ts).
// Each file is checked with the same row rules as the admin Excel import (lib/mcq-import.ts parseImportFile).
// What --write creates, all in one transaction:
//   - 1 CourseNode: Competitive › "Aptitude practice" (kind CHAPTER), only if it doesn't exist yet
//   - per set: 10 McqQuestion rows, 1 McqTest (10-minute timer, UNPUBLISHED), 10 McqTestQuestion links
// Nothing is ever updated or deleted; --write is refused when any of the four tests already exists in the chapter.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import ExcelJS from "exceljs";
import { openDb } from "./lib/db-target";
import { BANDS, CHAPTER, SETS, TIME_LIMIT_MIN, parseBank, setTest } from "./lib/aptitude-bank";

const OUT_DIR = "C:/radiant edu/data/tests/aptitude-import";
const COLUMNS = ["question", "option_a", "option_b", "option_c", "option_d", "correct", "explanation", "image_url"];

const args = process.argv.slice(2);
const BUILD = args.includes("--build");
const WRITE = args.includes("--write");
const ALLOW_MAIN = args.includes("--main");
const dbIdx = args.indexOf("--db");
const dbFile = dbIdx >= 0 ? args[dbIdx + 1] : undefined;

async function build() {
  const bank = parseBank();
  if (bank.length !== 40) throw new Error(`Expected 40 questions, found ${bank.length}`);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const set of SETS) {
    const qs = bank.filter((q) => q.set === set);
    if (qs.length !== 10) throw new Error(`${set}: expected 10 questions, found ${qs.length}`);
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Questions");
    ws.columns = COLUMNS.map((c) => ({ header: c, key: c, width: c === "question" ? 60 : c === "explanation" ? 60 : 18 }));
    ws.getRow(1).font = { bold: true };
    // Text format so Excel never turns answers like 3/4 or 9:15 into numbers, dates or times
    for (let c = 1; c <= COLUMNS.length; c++) ws.getColumn(c).numFmt = "@";
    for (const q of qs) ws.addRow([q.text, ...q.options, q.correct, q.solution, ""]);
    const file = path.join(OUT_DIR, setTest(set).file);
    await wb.xlsx.writeFile(file);
    console.log(`Wrote ${file} (${qs.length} questions)`);
  }
  const manifest = {
    source: "data/tests/aptitude-bank.md (revised 8 Dec 2026)",
    chapter: CHAPTER,
    timeLimitMin: TIME_LIMIT_MIN,
    bands: BANDS,
    published: false,
    sets: SETS.map((set) => ({ set, ...setTest(set), questions: bank.filter((q) => q.set === set).map((q) => q.no) })),
  };
  fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Wrote ${path.join(OUT_DIR, "manifest.json")}`);
}

async function importSets() {
  if (!dbFile) {
    console.error("Usage: npx tsx scripts/import-aptitude.ts --build | --db <env file> [--write [--main]]");
    process.exit(1);
  }
  const db = openDb(dbFile, { write: WRITE, allowMain: ALLOW_MAIN });
  // lib/mcq-import reads lib/prisma, which uses DATABASE_URL: point it at the same database before loading it
  const url = fs.readFileSync(dbFile, "utf8").match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m)?.[1];
  if (!url) throw new Error("No DATABASE_URL in the --db file");
  process.env.DATABASE_URL = url;
  const { parseImportFile, rowsToImport } = await import("../lib/mcq-import");

  try {
    const root = await db.courseNode.findFirst({ where: { parentId: null, slug: CHAPTER.parentSlug, kind: "COURSE" }, select: { id: true, isActive: true } });
    if (!root || !root.isActive) throw new Error(`The "${CHAPTER.parentSlug}" course is missing or inactive`);
    const existing = await db.courseNode.findFirst({ where: { parentId: root.id, slug: CHAPTER.slug }, select: { id: true, kind: true, isActive: true } });
    if (existing && (existing.kind !== "CHAPTER" || !existing.isActive)) throw new Error(`A node "${CHAPTER.slug}" exists but is not an active CHAPTER`);
    const siblings = await db.courseNode.count({ where: { parentId: root.id } });
    const chapterId = existing?.id ?? null;

    const plan: { set: string; title: string; description: string; questions: ReturnType<typeof rowsToImport> }[] = [];
    let problems = 0;
    for (const set of SETS) {
      const t = setTest(set);
      const file = path.join(OUT_DIR, t.file);
      // A chapter id that can't exist yet: the duplicate check then reads nothing
      const parsed = await parseImportFile(fs.readFileSync(file), t.file, chapterId ?? "aptitude-practice-not-created-yet");
      if (!parsed.ok) throw new Error(`${t.file}: ${parsed.error}`);
      const bad = parsed.rows.filter((r) => r.status !== "ready");
      for (const r of bad) console.log(`  ${t.file} row ${r.rowNumber}: ${r.status}: ${r.messages.join(" ")}`);
      problems += bad.length;
      const questions = rowsToImport(parsed, false);
      if (questions.length !== 10) throw new Error(`${t.file}: ${questions.length} rows ready, expected 10`);
      if (chapterId && (await db.mcqTest.count({ where: { chapterId, title: t.title } })) > 0) {
        console.log(`  ${t.title}: a test with this title already exists in the chapter`);
        problems++;
      }
      plan.push({ set, title: t.title, description: t.description, questions });
    }

    console.log("\nRows that --write would create:");
    console.log(
      existing
        ? `  CourseNode: none (the chapter already exists, id ${existing.id})`
        : `  CourseNode x1: parentId = Competitive (${root.id}), name "${CHAPTER.name}", slug "${CHAPTER.slug}", kind CHAPTER, position ${siblings}, isActive true`,
    );
    for (const p of plan) {
      console.log(`  McqTest x1: title "${p.title}", chapterId = the chapter, timeLimitMin ${TIME_LIMIT_MIN}, isPublished false, shuffleQuestions false`);
      console.log(`    McqQuestion x10 (chapterId = the chapter, isActive true, keepOptionOrder false) + McqTestQuestion x10 (positions 0–9):`);
      p.questions.forEach((q, i) => console.log(`      ${i}. [${q.correctOption}] ${q.text.slice(0, 90)}`));
    }
    const total = { nodes: existing ? 0 : 1, tests: plan.length, questions: plan.length * 10, links: plan.length * 10 };
    console.log(`\nTotal: ${total.nodes} CourseNode, ${total.tests} McqTest, ${total.questions} McqQuestion, ${total.links} McqTestQuestion`);
    if (problems > 0) {
      console.log(`\n${problems} problem(s): --write is blocked until they are fixed.`);
      process.exitCode = 1;
      return;
    }
    if (!WRITE) {
      console.log("\nDRY RUN: nothing was written. Re-run with --write after the report is approved.");
      return;
    }

    const now = new Date();
    await db.$transaction(async (tx) => {
      const chapter =
        chapterId ??
        (
          await tx.courseNode.create({
            data: { parentId: root.id, name: CHAPTER.name, slug: CHAPTER.slug, kind: CHAPTER.kind, position: siblings, isActive: true },
            select: { id: true },
          })
        ).id;
      for (const p of plan) {
        const qs = p.questions.map((q) => ({ ...q, id: randomUUID(), chapterId: chapter }));
        await tx.mcqQuestion.createMany({ data: qs });
        const testId = randomUUID();
        await tx.mcqTest.create({
          data: { id: testId, title: p.title, description: p.description, chapterId: chapter, timeLimitMin: TIME_LIMIT_MIN, isPublished: false, createdAt: now },
        });
        await tx.mcqTestQuestion.createMany({ data: qs.map((q, position) => ({ testId, questionId: q.id, position })) });
        console.log(`Created "${p.title}" (${testId}), unpublished`);
      }
    });
    console.log("WRITE done. The four tests are UNPUBLISHED: publish them from Admin › MCQ when ready.");
  } finally {
    await db.$disconnect();
  }
}

(BUILD ? build() : importSets()).catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
