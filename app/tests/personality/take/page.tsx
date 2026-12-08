import type { Metadata } from "next";
import Runner from "@/components/tests/Runner";
import { PERSONALITY_DEF, PERSONALITY_PATH } from "@/lib/tests/personality/content";

export const metadata: Metadata = {
  title: "Personality test | Radiant Educations",
  description: "Answer the statements of the free personality test.",
  robots: { index: false, follow: false },
};

// One statement per screen. Answers stay in this browser while the test is taken.
export default function PersonalityTake() {
  return <Runner def={PERSONALITY_DEF} basePath={PERSONALITY_PATH} />;
}
