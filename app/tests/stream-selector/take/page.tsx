import type { Metadata } from "next";
import Runner from "@/components/tests/Runner";
import { STREAM_DEF, STREAM_PATH } from "@/lib/tests/stream-selector/content";

export const metadata: Metadata = {
  title: "Stream selector | Radiant Educations",
  description: "Answer the questions of the free stream selector.",
  robots: { index: false, follow: false },
};

// One question per screen. Answers stay in this browser while the test is taken.
export default function StreamSelectorTake() {
  return <Runner def={STREAM_DEF} basePath={STREAM_PATH} />;
}
