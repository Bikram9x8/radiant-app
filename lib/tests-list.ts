// The practice-tests list (/opportunities): the rules for which posts it shows, shared by the page (first,
// unfiltered list, rendered on the server) and GET /api/opportunities?tests=1 (every filter after that).
// Server only (reads the database).
import type { Division, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SHOW_SCHOOL } from "@/lib/features";
import { notSchoolWhere } from "@/lib/school-posts";
import { EXPLICIT_TEST_DIVISIONS, READING_CONTENT_TYPES, parseClassSubject } from "@/lib/test-posts";
import type { PostCardData } from "@/components/tests/PostCard";

/** Only tests (QUIZ, or a test division), and only those that haven't ended (reading material has no end) */
export function testsOnlyWhere(now: Date = new Date()): Prisma.OpportunityWhereInput {
  return {
    AND: [
      { OR: [{ type: "QUIZ" as const }, { division: { in: EXPLICIT_TEST_DIVISIONS as Division[] } }] },
      { OR: [{ applyDeadline: { gte: now } }, { contentType: { in: READING_CONTENT_TYPES } }] },
    ],
  };
}

/** School Education switched off: School posts (incl. board-level tests) are left out */
export const schoolWhere = (): Prisma.OpportunityWhereInput => (SHOW_SCHOOL ? {} : notSchoolWhere);

/**
 * Subject names that have tests, across classes ("Physics", "Mathematics"...), for the Subject chips
 * while School is off. `where` is the list's own filter without class or subject.
 */
export async function subjectNamesFor(where: Prisma.OpportunityWhereInput): Promise<string[]> {
  const rows = await prisma.opportunity.findMany({
    where,
    distinct: ["categoryId"],
    select: { category: { select: { name: true } } },
  });
  return [...new Set(rows.map((r) => parseClassSubject(r.category.name).subject).filter((s): s is string => !!s))].sort(
    (a, b) => a.localeCompare(b),
  );
}

export type InitialTests = { tests: PostCardData[]; subjectNames: string[]; now: number };

/**
 * The first view of /opportunities (no filters): the same posts, order and Subject chips as
 * GET /api/opportunities?tests=1. Only the fields a card shows; dates as ISO strings.
 */
export async function initialTests(): Promise<InitialTests> {
  const now = new Date();
  const where: Prisma.OpportunityWhereInput = { status: "APPROVED", ...testsOnlyWhere(now), ...schoolWhere() };
  const [rows, subjectNames] = await Promise.all([
    prisma.opportunity.findMany({
      where,
      select: {
        id: true,
        title: true,
        type: true,
        division: true,
        contentType: true,
        chapter: true,
        requiresCode: true,
        applyDeadline: true,
        category: { select: { name: true } },
      },
      // Latest closing date first, so open tests come before ended ones
      orderBy: { applyDeadline: "desc" },
    }),
    subjectNamesFor(where),
  ]);
  return {
    tests: rows.map((r) => ({ ...r, applyDeadline: r.applyDeadline.toISOString() })),
    subjectNames,
    now: now.getTime(),
  };
}
