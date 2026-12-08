import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import StreamIntro from "@/components/tests/StreamIntro";

const TITLE = "Stream selector after Class 10: Medical, Non-medical, Commerce or Arts | Radiant Educations";
const DESCRIPTION =
  "A free 8-minute test for Class 9–10: compare Medical, Non-medical, Commerce and Arts for Class 11 from the subjects and activities you enjoy.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl("/tests/stream-selector") },
  openGraph: {
    type: "website",
    url: absoluteUrl("/tests/stream-selector"),
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Radiant Educations",
    locale: "en_IN",
    images: [{ url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, type: "image/png" }],
  },
};

// Intro: class and age, then the questions (/tests/stream-selector/take). Login required (middleware.ts).
export default function StreamSelectorPage() {
  return <StreamIntro />;
}
