// Saved results of the /tests tests (TestAttempt) and the parent's consent (ParentConsent). Server only (Prisma).
// Nothing here touches the database while TESTS_SAVE is off (the tables only exist once the add_test_attempts
// migration has been applied).
import { prisma } from "@/lib/prisma";
import { TESTS_SAVE } from "./switches";
import type { Answers } from "./engine";

/** A new result of the same test can be saved this many days after the last saved one */
export const RETAKE_DAYS = 30;

export const testsSavingOn = () => TESTS_SAVE;

const retakeAfter = (d: Date) => new Date(d.getTime() + RETAKE_DAYS * 24 * 60 * 60 * 1000);

export type SavedTest = { level: string | null; answers: Answers; createdAt: string; retakeAfter: string };

/** The student's latest saved result of a test, or null (always null while saving is off) */
export async function lastTestAttempt(userId: string, testSlug: string): Promise<SavedTest | null> {
  if (!testsSavingOn()) return null;
  const a = await prisma.testAttempt.findFirst({
    where: { userId, testSlug },
    orderBy: { createdAt: "desc" },
    select: { level: true, answers: true, createdAt: true },
  });
  if (!a) return null;
  return {
    level: a.level,
    answers: a.answers as Answers,
    createdAt: a.createdAt.toISOString(),
    retakeAfter: retakeAfter(a.createdAt).toISOString(),
  };
}

/** When the student may save a new result of this test: null = now */
export async function nextTestSaveAllowed(userId: string, testSlug: string): Promise<Date | null> {
  if (!testsSavingOn()) return null;
  const a = await prisma.testAttempt.findFirst({
    where: { userId, testSlug },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (!a) return null;
  const next = retakeAfter(a.createdAt);
  return next > new Date() ? next : null;
}

/**
 * The parent's consent on file for this student, asked once and reused by every test: the ParentConsent row, or
 * else a parent's consent already given with a saved career test result (read only; the career test is unchanged).
 */
export async function consentOnFile(userId: string): Promise<{ parentPhone: string; fromCareerTest: boolean } | null> {
  if (!testsSavingOn()) return null;
  const row = await prisma.parentConsent.findUnique({ where: { userId }, select: { parentPhone: true } });
  if (row) return { parentPhone: row.parentPhone, fromCareerTest: false };
  const career = await prisma.careerTestAttempt.findFirst({
    where: { userId, parentConsent: true, parentPhone: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { parentPhone: true },
  });
  return career?.parentPhone ? { parentPhone: career.parentPhone, fromCareerTest: true } : null;
}

/** One saved result of the student's OWN, by id (for "View" on the dashboard), or null */
export async function myTestAttempt(userId: string, testSlug: string, id: string): Promise<SavedTest | null> {
  if (!testsSavingOn() || !id) return null;
  const a = await prisma.testAttempt.findFirst({
    where: { id, userId, testSlug },
    select: { level: true, answers: true, createdAt: true },
  });
  if (!a) return null;
  return {
    level: a.level,
    answers: a.answers as Answers,
    createdAt: a.createdAt.toISOString(),
    retakeAfter: retakeAfter(a.createdAt).toISOString(),
  };
}

export type MyAttempt = { id: string; testSlug: string; createdAt: string };

/** Every saved result of the student, newest first (the dashboard's "My tests"); empty while saving is off */
export async function myTestAttempts(userId: string): Promise<MyAttempt[]> {
  if (!testsSavingOn()) return [];
  const rows = await prisma.testAttempt.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, testSlug: true, createdAt: true },
  });
  return rows.map((r) => ({ id: r.id, testSlug: r.testSlug, createdAt: r.createdAt.toISOString() }));
}
