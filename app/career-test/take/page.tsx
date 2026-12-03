import type { Metadata } from "next";
import Take from "@/components/career-test/Take";

export const metadata: Metadata = {
  title: "Career test | Radiant Educations",
  description: "Answer the 50 questions of the free career test.",
  robots: { index: false, follow: false },
};

// The 50 questions, one per screen. Answers stay in this browser while the test is taken.
export default function TakePage() {
  return <Take />;
}
