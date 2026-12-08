// The tests on the /tests hub, in the order shown. A test with a page links to it only while its switch is on;
// otherwise its card says "Coming soon" with no link (never a dead link).
// Server only for `live` (it reads the switches when the page renders).
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { SHOW_PERSONALITY, SHOW_STREAM_SELECTOR, SHOW_STUDY_HABITS } from "./switches";
import { PERSONALITY_PATH } from "./personality/content";
import { STUDY_PATH } from "./study-habits/content";

const APTITUDE_PATH = "/tests/aptitude";
import { QUESTION_COUNT, STREAM_PATH } from "./stream-selector/content";

export type HubTest = {
  slug: string;
  title: string;
  /** What it tells the student, one short line */
  about: string;
  who: string;
  size: string;
  /** The page when the test is live, else null ("Coming soon") */
  href: string | null;
  /** Accent colour of the card */
  color: string;
};

/** `aptitudeLive`: the aptitude switch is on AND at least one aptitude set is published (lib/tests/aptitude.ts) */
export function hubTests({ aptitudeLive = false }: { aptitudeLive?: boolean } = {}): HubTest[] {
  return [
    {
      slug: "career-test",
      title: "Career test",
      about: "Your interest type, your reasoning strengths, and the streams, courses and exams that suit you.",
      who: "Class 9–12 and graduates",
      size: "50 questions · about 15 minutes",
      href: SHOW_CAREER_TEST ? "/career-test" : null,
      color: "var(--teal)",
    },
    {
      slug: "stream-selector",
      title: "Stream selector",
      about: "Compare Medical, Non-medical, Commerce and Arts for Class 11, from the subjects and activities you enjoy.",
      who: "Class 9–10 (and Class 11 if you want to switch)",
      size: `${QUESTION_COUNT - 1} questions · about 8 minutes`,
      href: SHOW_STREAM_SELECTOR ? STREAM_PATH : null,
      color: "#2563A8",
    },
    {
      slug: "personality",
      title: "Personality test",
      about: "Five sides of your personality, from public-domain IPIP questions, and how they can help you choose.",
      who: "Class 9 and above",
      size: "50 statements · about 8–10 minutes",
      href: SHOW_PERSONALITY ? PERSONALITY_PATH : null,
      color: "#9D3A6E",
    },
    {
      slug: "study-habits",
      title: "Study habits test",
      about: "How you study, and how to study smarter: planning, focus, revision, exams and staying calm.",
      who: "Class 8 and above",
      size: "36 statements · about 7 minutes",
      href: SHOW_STUDY_HABITS ? STUDY_PATH : null,
      color: "#B45309",
    },
    {
      slug: "aptitude",
      title: "Aptitude practice",
      about: "Practice sets in numbers, logic, words and shapes, with a worked solution for every question.",
      who: "Class 9 and above",
      size: "4 sets of 10 questions · 10 minutes each",
      href: aptitudeLive ? APTITUDE_PATH : null,
      color: "#B8461A",
    },
  ];
}
