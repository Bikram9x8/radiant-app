import type { Metadata } from "next";
import { SHOW_COLLEGES } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { NURSING_PATH } from "@/lib/colleges/nursing";
import { STREAM_SLUG } from "@/lib/tests/stream-selector/content";
import type { Available } from "@/lib/tests/stream-selector/score";
import { testsSavingOn } from "@/lib/tests/server";
import { savedForResultPage } from "@/lib/tests/result-page";
import StreamResult from "@/components/tests/StreamResult";

export const metadata: Metadata = {
  title: "Your stream selector result | Radiant Educations",
  description: "The four Class 11 streams ranked by how well they fit you.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ sample?: string | string[]; attempt?: string | string[] }> };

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

// The result is worked out in the browser from the answers kept there (or the fixed sample answers, or a saved
// result). While saving is on, the student's saved result is read: the one opened from the dashboard
// (?attempt=<id>, only the student's own), else the latest (for the retake date and "Delete").
export default async function StreamSelectorResult({ searchParams }: Props) {
  const sp = await searchParams;
  const sample = sp.sample === "1";
  const saved = await savedForResultPage(STREAM_SLUG, sample, typeof sp.attempt === "string" ? sp.attempt : null);
  return (
    <StreamResult
      sample={sample}
      available={await availablePages().catch(() => ({ courses: [], exams: [] }))}
      nursingPath={NURSING_PATH}
      showCareerTest={SHOW_CAREER_TEST}
      saveEnabled={testsSavingOn()}
      {...saved}
    />
  );
}
