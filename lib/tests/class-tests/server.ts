// The class tests' gate and their practice tests in the MCQ module. Server only (Prisma).
//
// The gate (classTestsOpen) is the single place that decides whether the class tests exist on the site. Today it is
// only the NEXT_PUBLIC_SHOW_CLASS_TESTS switch (off). The payments task adds the paid check here (e.g. a paid
// Purchase for this student and class group), so the same switch then means "on sale", and no test page changes.
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SHOW_CLASS_TESTS } from "../switches";
import { CLASS_CHAPTER, CLASS_CHAPTER_SLUGS, CLASS_MCQ_TESTS, CLASS_TESTS_COURSE, bandOfChapterSlug, type ClassBand, type ClassMcqKind } from "./shared";

/** Whether the class tests are open on this site (switch on). The payment check will be added here. */
export function classTestsOpen(): boolean {
  return SHOW_CLASS_TESTS;
}

/**
 * Added to every public read of a practice test (page, answer key, start, submit): while the class tests are closed,
 * a test in a class-test chapter counts as not found, even if it was published by mistake.
 */
export function visibleTestWhere(): Prisma.McqTestWhereInput {
  return classTestsOpen() ? {} : { chapter: { slug: { notIn: CLASS_CHAPTER_SLUGS } } };
}

/** The class group of a practice test (from its chapter), or null for every other test */
export async function classBandOfTest(testId: string): Promise<ClassBand | null> {
  const t = await prisma.mcqTest.findUnique({
    where: { id: testId },
    select: { chapter: { select: { slug: true, parent: { select: { slug: true, parentId: true } } } } },
  });
  if (!t) return null;
  const { slug, parent } = t.chapter;
  return parent && parent.parentId === null && parent.slug === CLASS_TESTS_COURSE ? bandOfChapterSlug(slug) : null;
}

/** Whether a chapter id belongs to a class-test chapter (for pages that already have the test's chapterId) */
export async function classBandOfChapter(chapterId: string): Promise<ClassBand | null> {
  const c = await prisma.courseNode.findUnique({
    where: { id: chapterId },
    select: { slug: true, parent: { select: { slug: true, parentId: true } } },
  });
  if (!c || !c.parent || c.parent.parentId !== null || c.parent.slug !== CLASS_TESTS_COURSE) return null;
  return bandOfChapterSlug(c.slug);
}

export type ClassMcqTest = { id: string; kind: ClassMcqKind; title: string; questions: number; timeLimitMin: number | null };

/** The PUBLISHED aptitude and reasoning tests of a class group (with at least one active question); [] while closed */
export async function classMcqTests(band: ClassBand): Promise<ClassMcqTest[]> {
  if (!classTestsOpen()) return [];
  const tests = await prisma.mcqTest.findMany({
    where: {
      isPublished: true,
      chapter: { slug: CLASS_CHAPTER[band].slug, parent: { slug: CLASS_TESTS_COURSE, parentId: null } },
    },
    select: {
      id: true,
      title: true,
      timeLimitMin: true,
      _count: { select: { questions: { where: { question: { isActive: true } } } } },
    },
  });
  const out: ClassMcqTest[] = [];
  for (const def of CLASS_MCQ_TESTS.filter((d) => d.band === band)) {
    const t = tests.find((x) => x.title === def.title && x._count.questions > 0);
    if (t) out.push({ id: t.id, kind: def.kind, title: t.title, questions: t._count.questions, timeLimitMin: t.timeLimitMin });
  }
  return out;
}

export type ClassMcqAttempt = { id: string; testId: string; score: number; total: number; submittedAt: string };

/** The student's latest attempt of each of these tests (only the student's own); empty while closed */
export async function lastClassAttempts(studentId: string, testIds: string[]): Promise<ClassMcqAttempt[]> {
  if (!classTestsOpen() || testIds.length === 0) return [];
  const rows = await prisma.mcqAttempt.findMany({
    where: { studentId, testId: { in: testIds } },
    orderBy: { submittedAt: "desc" },
    select: { id: true, testId: true, score: true, total: true, submittedAt: true },
  });
  const seen = new Set<string>();
  return rows
    .filter((r) => (seen.has(r.testId) ? false : (seen.add(r.testId), true)))
    .map((r) => ({ id: r.id, testId: r.testId, score: r.score, total: r.total, submittedAt: r.submittedAt.toISOString() }));
}
