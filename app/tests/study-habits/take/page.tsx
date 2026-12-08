import type { Metadata } from "next";
import Runner from "@/components/tests/Runner";
import { STUDY_DEF, STUDY_PATH } from "@/lib/tests/study-habits/content";

export const metadata: Metadata = {
  title: "Study habits test | Radiant Educations",
  description: "Answer the statements of the free study habits test.",
  robots: { index: false, follow: false },
};

// One statement per screen. Answers stay in this browser while the test is taken.
export default function StudyHabitsTake() {
  return <Runner def={STUDY_DEF} basePath={STUDY_PATH} />;
}
