import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import TestIntro, { IntroAside } from "@/components/tests/TestIntro";
import { AREA_COLORS, PROMPT, STUDY_DEF, STUDY_LEVELS, STUDY_PATH } from "@/lib/tests/study-habits/content";
import s from "@/components/career-test/career.module.css";

const TITLE = "Study habits test: how you study, and how to study smarter | Radiant Educations";
const DESCRIPTION =
  "A free 7-minute study habits test for Class 8 and above: planning, focus, revision, exams and staying calm, with one practical tip for each.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl(STUDY_PATH) },
  openGraph: {
    type: "website",
    url: absoluteUrl(STUDY_PATH),
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Radiant Educations",
    locale: "en_IN",
    images: [{ url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, type: "image/png" }],
  },
};

// Class 8 and above: ages 11 to 25 ("25 or older"), as in the stream selector
const AGES = Array.from({ length: 15 }, (_, i) => 11 + i);

const AREAS = [
  { title: "Plan", text: "Goals, timetables, starting early" },
  { title: "Focus", text: "Phone away, steady attention" },
  { title: "Revise", text: "Testing yourself, spacing it out" },
  { title: "Exam", text: "Past papers, timing, checking" },
  { title: "Calm", text: "Sleep, stress, asking for help" },
] as const;

// Intro: class and age, then the 36 statements (/tests/study-habits/take). Login required (middleware.ts).
export default function StudyHabitsPage() {
  return (
    <TestIntro
      def={STUDY_DEF}
      path={STUDY_PATH}
      name="Study habits test"
      levels={STUDY_LEVELS}
      ages={AGES}
      pill="Free · 36 statements · about 7 minutes"
      title={
        <>
          Study <span className={s.acc}>habits</span> test
        </>
      }
      lead="How you study, and how to study smarter. Five habits that research links to better results, and how you like to take in information. You get one practical tip for each habit. It is a self-check, not a label."
      note={`${PROMPT} Answer from Never to Almost always. There are no right or wrong answers.`}
      steps={[
        { title: "36 statements", text: "Say how often each one is true for you, from Never to Almost always.", color: "var(--teal)" },
        { title: "Five habits", text: "Plan, Focus, Revise, Exam and Calm, each as a bar with its band.", color: "var(--teal-dark)" },
        { title: "One tip each", text: "A practical next step for every habit, and how you like to take in information.", color: "var(--coral-text)" },
      ]}
      aside={<IntroAside items={AREAS.map((a) => ({ ...a, color: AREA_COLORS[a.title] }))} />}
    />
  );
}
