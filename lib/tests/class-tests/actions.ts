"use server";

// Server actions of the class tests (Class 5–10). They do nothing while the class tests are closed.
// - giveParentConsent: a parent agrees on the class page before the aptitude and reasoning tests can start (their
//   attempts are saved). Goes through lib/tests/parent-consent.ts, the one place a later parent OTP will change.
// - deleteMyClassTestAttempt: "Delete my result" for one aptitude or reasoning attempt, only the student's OWN and only
//   in a class-test chapter (its answers go with it).
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMcqViewer } from "@/lib/mcq";
import { cleanPhone, hasVerifiedParentConsent, recordParentConsent } from "../parent-consent";
import { testsSavingOn } from "../server";
import { classTestsOpen } from "./server";
import { CLASS_CHAPTER_SLUGS, classPath, isClassBand } from "./shared";

export type ConsentResult = { ok: true } | { ok: false; reason: "closed" | "login" | "invalid" | "pending" | "error" };

export async function giveParentConsent(input: { band: unknown; agree: unknown; phone: unknown }): Promise<ConsentResult> {
  if (!classTestsOpen() || !testsSavingOn()) return { ok: false, reason: "closed" };
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return { ok: false, reason: "login" };
    const phone = cleanPhone(input.phone);
    if (input.agree !== true || !phone || !isClassBand(input.band)) return { ok: false, reason: "invalid" };
    await recordParentConsent(userId, phone, "class-tests");
    revalidatePath(classPath(input.band));
    // With a parent OTP (later), the consent only counts once the parent confirms it
    return (await hasVerifiedParentConsent(userId)) ? { ok: true } : { ok: false, reason: "pending" };
  } catch {
    return { ok: false, reason: "error" };
  }
}

export async function deleteMyClassTestAttempt(input: { id: unknown; band: unknown }): Promise<void> {
  if (!classTestsOpen() || typeof input.id !== "string" || !input.id || !isClassBand(input.band)) return;
  const viewer = await getMcqViewer();
  if (viewer.kind !== "student") return;
  await prisma.mcqAttempt.deleteMany({
    where: { id: input.id, studentId: viewer.studentId, test: { chapter: { slug: { in: CLASS_CHAPTER_SLUGS } } } },
  });
  revalidatePath(classPath(input.band));
}
