import type { Metadata } from "next";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { PERSONALITY_SLUG } from "@/lib/tests/personality/content";
import { savedForResultPage } from "@/lib/tests/result-page";
import { testsSavingOn } from "@/lib/tests/server";
import PersonalityResult from "@/components/tests/PersonalityResult";

export const metadata: Metadata = {
  title: "Your personality result | Radiant Educations",
  description: "Five sides of your personality, with fixed bands.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ sample?: string | string[]; attempt?: string | string[] }> };

// The result is worked out in the browser from the answers kept there (or the fixed sample answers, or a saved
// result). While saving is on, the student's saved result is read: the one opened from the dashboard
// (?attempt=<id>, only the student's own), else the latest (for the retake date and "Delete").
export default async function PersonalityResultPage({ searchParams }: Props) {
  const sp = await searchParams;
  const sample = sp.sample === "1";
  const saved = await savedForResultPage(PERSONALITY_SLUG, sample, typeof sp.attempt === "string" ? sp.attempt : null);
  return (
    <PersonalityResult
      sample={sample}
      showCareerTest={SHOW_CAREER_TEST}
      saveEnabled={testsSavingOn()}
      {...saved}
    />
  );
}
