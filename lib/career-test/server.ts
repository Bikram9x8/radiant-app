// Saved career test results (CareerTestAttempt). Server only (it uses Prisma). Nothing here touches the database while
// CAREER_TEST_SAVE is off (the table only exists once the add_career_test migration has been applied).
import { prisma } from "@/lib/prisma";
import { CAREER_TEST_SAVE, SHOW_CAREER_TEST } from "./switches";
import type { LevelKey } from "./data";

/** A new result can be saved this many days after the last saved one */
export const RETAKE_DAYS = 30;

export const savingOn = () => SHOW_CAREER_TEST && CAREER_TEST_SAVE;

export type SavedAttempt = { id: string; level: LevelKey; answers: number[]; code: string; createdAt: string; retakeAfter: string };

const retakeAfter = (d: Date) => new Date(d.getTime() + RETAKE_DAYS * 24 * 60 * 60 * 1000);

/** The student's latest saved result, or null (always null while saving is off) */
export async function lastAttempt(userId: string): Promise<SavedAttempt | null> {
  if (!savingOn()) return null;
  const a = await prisma.careerTestAttempt.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, level: true, answers: true, code: true, createdAt: true },
  });
  if (!a) return null;
  return {
    id: a.id,
    level: a.level as LevelKey,
    answers: a.answers as number[],
    code: a.code,
    createdAt: a.createdAt.toISOString(),
    retakeAfter: retakeAfter(a.createdAt).toISOString(),
  };
}

/** When the student may save a new result: null = now */
export async function nextSaveAllowed(userId: string): Promise<Date | null> {
  if (!savingOn()) return null;
  const a = await prisma.careerTestAttempt.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  if (!a) return null;
  const next = retakeAfter(a.createdAt);
  return next > new Date() ? next : null;
}
