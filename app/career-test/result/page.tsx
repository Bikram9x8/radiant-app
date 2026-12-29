import type { Metadata } from "next";
import { SHOW_COLLEGES } from "@/lib/features";
import { SITE_URL } from "@/lib/site";
import { NURSING_PATH } from "@/lib/colleges/nursing";
import type { LevelKey } from "@/lib/career-test/data";
import Result, { type Available, type SavedView } from "@/components/career-test/Result";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { lastAttempt, savingOn } from "@/lib/career-test/server";

export const metadata: Metadata = {
  title: "Your career test result | UrNextMove",
  description: "Your interest type, reasoning strengths and the directions that suit you.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ sample?: string | string[]; level?: string | string[]; saved?: string | string[] }> };

// Pages a direction card may link to: colleges filtered by a course that a VERIFIED college offers (the
// B.Sc. Nursing page for nursing), and exam pages that exist. Read-only; nothing is linked while Colleges is switched off.
async function availablePages(): Promise<Available> {
  if (!SHOW_COLLEGES) return { courses: [], exams: [] };
  const { verifiedColleges } = await import("@/lib/colleges/data");
  const { courseGroups } = await import("@/lib/colleges/courses");
  const { examsInUse } = await import("@/lib/colleges/exams");
  const colleges = await verifiedColleges();
  return { courses: courseGroups(colleges).map((g) => g.id), exams: examsInUse(colleges).map((e) => e.slug) };
}

// The result is worked out in the browser from the answers kept there (or the fixed sample answers).
export default async function ResultPage({ searchParams }: Props) {
  const sp = await searchParams;
  const sample = sp.sample === "1";
  const level: LevelKey = sp.level === "9-10" || sp.level === "grad" ? sp.level : "11-12";
  // While saving is on: the student's latest saved result (for ?saved=1 from the dashboard, and for the
  // 30-day retake date). Nothing is read from the database while saving is off.
  let saved: SavedView | null = null;
  let retakeAfter: string | null = null;
  // Whether the account holds a saved result: null = unknown (saving off, or the database couldn't be read)
  let accountHasResult: boolean | null = null;
  if (savingOn() && !sample) {
    const session = await getServerSession(authOptions);
    // If the database can't be reached, the result from this device is still shown
    const last = session?.user?.id
      ? await lastAttempt(session.user.id).catch(() => undefined)
      : undefined;
    if (last !== undefined) accountHasResult = last !== null;
    if (last && sp.saved === "1") saved = { answers: last.answers, level: last.level, createdAt: last.createdAt };
    if (last && new Date(last.retakeAfter) > new Date()) retakeAfter = last.retakeAfter;
  }
  return (
    <Result
      sample={sample}
      sampleLevel={level}
      available={await availablePages()}
      nursingPath={NURSING_PATH}
      siteUrl={SITE_URL}
      saveEnabled={savingOn()}
      saved={saved}
      retakeAfter={retakeAfter}
      accountHasResult={accountHasResult}
    />
  );
}
