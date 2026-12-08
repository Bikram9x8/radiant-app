import type { Metadata } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { SHOW_COLLEGES } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { NURSING_PATH } from "@/lib/colleges/nursing";
import { STREAM_SLUG } from "@/lib/tests/stream-selector/content";
import type { Available } from "@/lib/tests/stream-selector/score";
import { lastTestAttempt, testsSavingOn } from "@/lib/tests/server";
import StreamResult, { type SavedStream } from "@/components/tests/StreamResult";

export const metadata: Metadata = {
  title: "Your stream selector result | Radiant Educations",
  description: "The four Class 11 streams ranked by how well they fit you.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ sample?: string | string[] }> };

// Pages a stream card may link to: colleges for a course that a VERIFIED college offers (the B.Sc. Nursing page
// for nursing), and exam pages that exist. Read-only; nothing is linked while Colleges is switched off.
async function availablePages(): Promise<Available> {
  if (!SHOW_COLLEGES) return { courses: [], exams: [] };
  const { verifiedColleges } = await import("@/lib/colleges/data");
  const { courseGroups } = await import("@/lib/colleges/courses");
  const { examsInUse } = await import("@/lib/colleges/exams");
  const colleges = await verifiedColleges();
  return { courses: courseGroups(colleges).map((g) => g.id), exams: examsInUse(colleges).map((e) => e.slug) };
}

// The result is worked out in the browser from the answers kept there (or the fixed sample answers, or the saved
// result). While saving is on, the student's latest saved result is read for the retake date and "Delete".
export default async function StreamSelectorResult({ searchParams }: Props) {
  const sample = (await searchParams).sample === "1";
  let saved: SavedStream | null = null;
  let retakeAfter: string | null = null;
  let accountHasResult: boolean | null = null;
  if (testsSavingOn() && !sample) {
    const session = await getServerSession(authOptions);
    // If the database can't be reached, the result from this device is still shown
    const last = session?.user?.id ? await lastTestAttempt(session.user.id, STREAM_SLUG).catch(() => undefined) : undefined;
    if (last !== undefined) accountHasResult = last !== null;
    if (last) saved = { answers: last.answers, level: last.level, createdAt: last.createdAt };
    if (last && new Date(last.retakeAfter) > new Date()) retakeAfter = last.retakeAfter;
  }
  return (
    <StreamResult
      sample={sample}
      available={await availablePages().catch(() => ({ courses: [], exams: [] }))}
      nursingPath={NURSING_PATH}
      showCareerTest={SHOW_CAREER_TEST}
      saveEnabled={testsSavingOn()}
      saved={saved}
      retakeAfter={retakeAfter}
      accountHasResult={accountHasResult}
    />
  );
}
