import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import TestIntro, { IntroAside } from "@/components/tests/TestIntro";
import {
  FACTOR_ORDER,
  FACTORS,
  INSTRUCTIONS,
  PERSONALITY_DEF,
  PERSONALITY_LEVELS,
  PERSONALITY_PATH,
} from "@/lib/tests/personality/content";
import s from "@/components/career-test/career.module.css";

const TITLE = "Free personality test (Big Five, IPIP) for students | Radiant Educations";
const DESCRIPTION =
  "A free 8–10 minute personality test for Class 9 and above: five sides of your personality from public-domain IPIP questions, and how they can help you choose.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl(PERSONALITY_PATH) },
  openGraph: {
    type: "website",
    url: absoluteUrl(PERSONALITY_PATH),
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Radiant Educations",
    locale: "en_IN",
    images: [{ url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, type: "image/png" }],
  },
};

// Class 9 and above: ages 13 to 25 ("25 or older")
const AGES = Array.from({ length: 13 }, (_, i) => 13 + i);

// Intro: class and age, then the 50 statements (/tests/personality/take). Login required (middleware.ts).
export default function PersonalityPage() {
  return (
    <TestIntro
      def={PERSONALITY_DEF}
      path={PERSONALITY_PATH}
      name="Personality test"
      levels={PERSONALITY_LEVELS}
      ages={AGES}
      pill="Free · 50 statements · about 8–10 minutes"
      title={
        <>
          Five sides of <span className={s.acc}>your personality</span>
        </>
      }
      lead="How you get your energy, work with others, plan, handle pressure and enjoy ideas, from 50 public-domain IPIP statements. There is no type and no pass or fail."
      note={INSTRUCTIONS}
      steps={[
        { title: "50 statements", text: "Say how well each one describes you, from Very inaccurate to Very accurate.", color: "var(--teal)" },
        { title: "Five scores", text: "One bar for each side of your personality, with a plain line about what it means.", color: "var(--teal-dark)" },
        { title: "How it can help", text: "Ideas for choosing, to use together with your interests and your marks.", color: "var(--coral-text)" },
      ]}
      aside={<IntroAside items={FACTOR_ORDER.map((k) => ({ title: FACTORS[k].label, text: FACTORS[k].name, color: FACTORS[k].color }))} />}
    />
  );
}
