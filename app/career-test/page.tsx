import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import Intro from "@/components/career-test/Intro";

const TITLE = "Free career test: find your stream and course | Radiant Educations";
const DESCRIPTION =
  "A free 50-question career test for Class 9–12 and graduates: your interest type, your reasoning strengths, and the streams, courses and exams that suit you.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl("/career-test") },
  openGraph: { type: "website", url: absoluteUrl("/career-test"), title: TITLE, description: DESCRIPTION, siteName: "Radiant Educations", locale: "en_IN" },
};

// Intro: class and age, then the test (/career-test/take). Login required (middleware.ts).
export default function CareerTestPage() {
  return <Intro />;
}
