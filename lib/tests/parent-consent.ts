// A parent's consent for a student under 18: the ONE place the class tests ask "may we save this student's results?".
// Server only (Prisma).
//
// Today a consent is the existing tick + parent's mobile number (ParentConsent, asked once and reused by every test,
// or a consent given earlier with a career test result). The founder decided (23 Dec 2026) that this is not enough for
// launch: a later task adds a parent OTP (the parent confirms they are 18 or older, a code goes to the parent's phone
// or email, the confirmation is saved with its time). That task changes ONLY this file (plus its migration and the
// consent form), not the test pages: hasVerifiedParentConsent() then also requires the confirmed OTP, and
// recordParentConsent() starts the OTP instead of counting as consent straight away.
import { prisma } from "@/lib/prisma";
import { consentOnFile, testsSavingOn } from "./server";

/**
 * Whether this student has a parent's consent that counts for saving results. Always false while saving is off
 * (TESTS_SAVE): the ParentConsent table is never read then.
 */
export async function hasVerifiedParentConsent(userId: string): Promise<boolean> {
  if (!testsSavingOn()) return false;
  return (await consentOnFile(userId)) !== null;
}

/**
 * Records a parent's consent given now (the tick + a cleaned 10-digit mobile number). `source` = where it was given,
 * e.g. "class-tests" or a test's slug. Does nothing while saving is off.
 */
export async function recordParentConsent(userId: string, parentPhone: string, source: string): Promise<void> {
  if (!testsSavingOn()) return;
  await prisma.parentConsent.upsert({
    where: { userId },
    create: { userId, parentPhone, source },
    update: { parentPhone, source, givenAt: new Date() },
  });
}

/** An Indian mobile number: 10 digits starting 6–9, with an optional +91 / 0 in front; null when it isn't one */
export function cleanPhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const digits = raw.replace(/[\s()-]/g, "").replace(/^(\+91|0091|0)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
