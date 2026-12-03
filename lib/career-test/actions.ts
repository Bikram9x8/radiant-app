"use server";

// Server actions for saving career test results. They do nothing while CAREER_TEST_SAVE is off (the
// CareerTestAttempt table only exists once the add_career_test migration has been applied).
// Rules:
// - only the logged-in student, for their own account
// - the scores are worked out here from the answers; anything the browser sends besides answers is ignored
// - consent: 18 or older consents by saving; under 18 needs a parent's consent and phone first (DPDP)
// - one saved result per 30 days ("Retake allowed after 30 days")
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeResult, validAnswers } from "./score";
import { nextSaveAllowed, savingOn } from "./server";
import type { LevelKey } from "./data";

export type SaveInput = {
  answers: unknown;
  level: unknown;
  age: unknown;
  parentConsent?: boolean;
  parentPhone?: string;
};

export type SaveResult =
  | { ok: true; savedAt: string }
  | { ok: false; reason: "disabled" | "login" | "invalid" | "consent" | "error" }
  | { ok: false; reason: "too-soon"; retakeAfter: string };

const LEVELS: LevelKey[] = ["9-10", "11-12", "grad"];

/** An Indian mobile number: 10 digits starting 6–9, with an optional +91 / 0 in front */
function cleanPhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const digits = raw.replace(/[\s()-]/g, "").replace(/^(\+91|0091|0)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export async function saveCareerTestAttempt(input: SaveInput): Promise<SaveResult> {
  if (!savingOn()) return { ok: false, reason: "disabled" };
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return { ok: false, reason: "login" };

    const answers = validAnswers(input.answers);
    const level = LEVELS.includes(input.level as LevelKey) ? (input.level as LevelKey) : null;
    const age = Number.isInteger(input.age) && (input.age as number) >= 10 && (input.age as number) <= 99 ? (input.age as number) : null;
    if (!answers || !level || age === null) return { ok: false, reason: "invalid" };

    // Under 18: a parent must agree, with a phone number, before the result is saved
    const minor = age < 18;
    const parentPhone = minor ? cleanPhone(input.parentPhone) : null;
    if (minor && (input.parentConsent !== true || !parentPhone)) return { ok: false, reason: "consent" };

    const wait = await nextSaveAllowed(userId);
    if (wait) return { ok: false, reason: "too-soon", retakeAfter: wait.toISOString() };

    const r = computeResult(answers, level);
    const saved = await prisma.careerTestAttempt.create({
      data: {
        userId,
        level,
        age,
        answers,
        interestScores: r.interests,
        aptitudeScores: r.aptitude,
        code: r.letters,
        consentAt: new Date(),
        parentConsent: minor,
        parentPhone,
      },
      select: { createdAt: true },
    });
    revalidatePath("/dashboard");
    return { ok: true, savedAt: saved.createdAt.toISOString() };
  } catch {
    return { ok: false, reason: "error" };
  }
}

/** "Delete my result": removes every saved career test result of the logged-in student */
export async function deleteMyCareerTestResults(): Promise<void> {
  if (!savingOn()) return;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return;
  await prisma.careerTestAttempt.deleteMany({ where: { userId } });
  revalidatePath("/dashboard");
}
