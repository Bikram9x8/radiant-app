// What a /tests result page reads from the database before it renders. Server only. Nothing is read while saving is
// off or for the sample; if the database can't be reached, the result from this device is still shown.
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { lastTestAttempt, myTestAttempt, testsSavingOn } from "./server";
import type { Answers } from "./engine";

export type SavedForPage = {
  saved: { answers: Answers; level: string | null; createdAt: string } | null;
  /** A result opened from the dashboard (?attempt=<id>): shown even when this device has one */
  preferSaved: boolean;
  /** While the latest saved result is less than 30 days old: when a new one can be saved */
  retakeAfter: string | null;
  /** Whether the account holds a saved result of this test (null = unknown) */
  accountHasResult: boolean | null;
};

export async function savedForResultPage(slug: string, sample: boolean, attemptId: string | null): Promise<SavedForPage> {
  const none: SavedForPage = { saved: null, preferSaved: false, retakeAfter: null, accountHasResult: null };
  if (!testsSavingOn() || sample) return none;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return none;
  const last = await lastTestAttempt(userId, slug).catch(() => undefined);
  if (last === undefined) return none;
  // Only the student's own attempt (myTestAttempt matches on id AND userId)
  const opened = attemptId ? await myTestAttempt(userId, slug, attemptId).catch(() => null) : null;
  const pick = opened ?? last;
  return {
    saved: pick ? { answers: pick.answers, level: pick.level, createdAt: pick.createdAt } : null,
    preferSaved: opened !== null,
    retakeAfter: last && new Date(last.retakeAfter) > new Date() ? last.retakeAfter : null,
    accountHasResult: last !== null,
  };
}
