import type { Metadata } from "next";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { STUDY_SLUG } from "@/lib/tests/study-habits/content";
import { savedForResultPage } from "@/lib/tests/result-page";
import { testsSavingOn } from "@/lib/tests/server";
import StudyHabitsResult from "@/components/tests/StudyHabitsResult";

export const metadata: Metadata = {
  title: "Your study habits result | Radiant Educations",
  description: "Your five study habits, with one practical tip for each.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ sample?: string | string[]; attempt?: string | string[] }> };

// The result is worked out in the browser from the answers kept there (or the fixed sample answers, or a saved
// result). While saving is on, the student's saved result is read: the one opened from the dashboard
// (?attempt=<id>, only the student's own), else the latest (for the retake date and "Delete").
export default async function StudyHabitsResultPage({ searchParams }: Props) {
  const sp = await searchParams;
  const sample = sp.sample === "1";
  const saved = await savedForResultPage(STUDY_SLUG, sample, typeof sp.attempt === "string" ? sp.attempt : null);
  return (
    <StudyHabitsResult
      sample={sample}
      showCareerTest={SHOW_CAREER_TEST}
      saveEnabled={testsSavingOn()}
      {...saved}
    />
  );
}
