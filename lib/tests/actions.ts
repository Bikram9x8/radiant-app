"use server";

// Server actions for saving results of the /tests tests. They do nothing while TESTS_SAVE is off.
// Rules (the same as the career test):
// - only the logged-in student, for their own account
// - the answers are checked and the scores worked out here; anything else the browser sends is ignored
// - consent: 18 or older consents by saving; under 18 needs a parent's consent and phone, asked ONCE per student
//   (ParentConsent) and reused by every test (also a consent given earlier with a career test result)
// - one saved result per test per 30 days
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validAnswers } from "./engine";
import { SAVABLE } from "./registry";
import { consentOnFile, nextTestSaveAllowed, testsSavingOn } from "./server";
import { savingOn as careerSavingOn } from "@/lib/career-test/server";
import { classTestsOpen } from "./class-tests/server";
import { cleanPhone, hasVerifiedParentConsent, recordParentConsent } from "./parent-consent";

export type TestSaveInput = {
  test: unknown;
  answers: unknown;
  level: unknown;
  age: unknown;
  parentConsent?: boolean;
  parentPhone?: string;
};

export type TestSaveResult =
  | { ok: true; savedAt: string }
  | { ok: false; reason: "disabled" | "login" | "invalid" | "consent" | "error" }
  | { ok: false; reason: "too-soon"; retakeAfter: string };

export async function saveTestAttempt(input: TestSaveInput): Promise<TestSaveResult> {
  if (!testsSavingOn()) return { ok: false, reason: "disabled" };
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return { ok: false, reason: "login" };

    const t = typeof input.test === "string" ? SAVABLE[input.test] : undefined;
    if (!t || (t.classTest && !classTestsOpen())) return { ok: false, reason: "invalid" };
    const answers = validAnswers(t.def, input.answers);
    const level = typeof input.level === "string" && t.levels.includes(input.level) ? input.level : null;
    // Class tests (Class 5–10): ages 9–16. Every other test: 10–99, as before.
    const [minAge, maxAge] = t.classTest ? [t.classTest.minAge, t.classTest.maxAge] : [10, 99];
    const age = Number.isInteger(input.age) && (input.age as number) >= minAge && (input.age as number) <= maxAge ? (input.age as number) : null;
    if (!answers || !level || age === null) return { ok: false, reason: "invalid" };

    // Class tests: every user is a minor, so a parent's consent is always needed. The check is ONE function
    // (lib/tests/parent-consent.ts), so a later parent OTP changes nothing here.
    if (t.classTest) {
      const wait = await nextTestSaveAllowed(userId, t.def.slug);
      if (wait) return { ok: false, reason: "too-soon", retakeAfter: wait.toISOString() };
      if (!(await hasVerifiedParentConsent(userId))) {
        const phone = cleanPhone(input.parentPhone);
        if (input.parentConsent !== true || !phone) return { ok: false, reason: "consent" };
        await recordParentConsent(userId, phone, t.def.slug);
        if (!(await hasVerifiedParentConsent(userId))) return { ok: false, reason: "consent" };
      }
      const scores = JSON.parse(JSON.stringify(t.score(answers)));
      const saved = await prisma.testAttempt.create({
        data: { userId, testSlug: t.def.slug, version: t.def.version, level, age, answers, scores, consentAt: new Date() },
        select: { createdAt: true },
      });
      revalidatePath("/dashboard");
      return { ok: true, savedAt: saved.createdAt.toISOString() };
    }

    // Under 18: a parent's consent on file, or given now (tick + phone), before anything is saved
    const minor = age < 18;
    const onFile = minor ? await consentOnFile(userId) : null;
    const phoneNow = minor && !onFile ? cleanPhone(input.parentPhone) : null;
    if (minor && !onFile && (input.parentConsent !== true || !phoneNow)) return { ok: false, reason: "consent" };

    const wait = await nextTestSaveAllowed(userId, t.def.slug);
    if (wait) return { ok: false, reason: "too-soon", retakeAfter: wait.toISOString() };

    const scores = JSON.parse(JSON.stringify(t.score(answers)));
    const saved = await prisma.$transaction(async (tx) => {
      // Record the consent once: given now, or copied from the career test so it is on file for every test
      if (minor && (phoneNow || onFile?.fromCareerTest))
        await tx.parentConsent.upsert({
          where: { userId },
          create: { userId, parentPhone: (phoneNow ?? onFile!.parentPhone)!, source: phoneNow ? t.def.slug : "career-test" },
          update: phoneNow ? { parentPhone: phoneNow, source: t.def.slug, givenAt: new Date() } : {},
        });
      return tx.testAttempt.create({
        data: { userId, testSlug: t.def.slug, version: t.def.version, level, age, answers, scores, consentAt: new Date() },
        select: { createdAt: true },
      });
    });
    revalidatePath("/dashboard");
    return { ok: true, savedAt: saved.createdAt.toISOString() };
  } catch {
    return { ok: false, reason: "error" };
  }
}

/** "Delete my result": removes every saved result of this test of the logged-in student */
export async function deleteMyTestResults(test: string): Promise<void> {
  if (!testsSavingOn() || !SAVABLE[test]) return;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return;
  await prisma.testAttempt.deleteMany({ where: { userId, testSlug: test } });
  revalidatePath("/dashboard");
}

/** "Delete" on the dashboard: removes ONE saved result, and only if it belongs to the logged-in student */
export async function deleteMyTestAttempt(id: string): Promise<void> {
  if (!testsSavingOn() || typeof id !== "string" || !id) return;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return;
  await prisma.testAttempt.deleteMany({ where: { id, userId } });
  revalidatePath("/dashboard");
}

/** The same for a saved career test result (only while the career test saves results) */
export async function deleteMyCareerAttempt(id: string): Promise<void> {
  if (!careerSavingOn() || typeof id !== "string" || !id) return;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return;
  await prisma.careerTestAttempt.deleteMany({ where: { id, userId } });
  revalidatePath("/dashboard");
}
