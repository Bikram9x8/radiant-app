import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TestIntro, { IntroAside } from "@/components/tests/TestIntro";
import { CLASS_BAND_LABEL, CLASS_TEST_AGES, isClassBand } from "@/lib/tests/class-tests/shared";
import {
  AREA_COLOR,
  CLASS_PERSONALITY_DATA,
  CLASS_PERSONALITY_DEFS,
  INSTRUCTIONS,
  classPersonalityPath,
} from "@/lib/tests/class-personality/content";
import type { AreaKey } from "@/lib/tests/class-personality/types";
import s from "@/components/career-test/career.module.css";

type Props = { params: Promise<{ band: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { band } = await params;
  const label = isClassBand(band) ? CLASS_BAND_LABEL[band] : "Class";
  return {
    title: `Personality (self-discovery) for ${label} | UrNextMove`,
    description: `A 30-statement self-discovery activity for ${label} students: five sides of how you usually are.`,
    robots: { index: false, follow: false },
  };
}

// Intro: class group and age (9–16), then the 30 statements (./take). Login required (middleware.ts).
export default async function ClassPersonalityIntro({ params }: Props) {
  const { band } = await params;
  if (!isClassBand(band)) notFound();
  const data = CLASS_PERSONALITY_DATA[band];
  const label = CLASS_BAND_LABEL[band];
  return (
    <TestIntro
      def={CLASS_PERSONALITY_DEFS[band]}
      path={classPersonalityPath(band)}
      name={`Personality (self-discovery), ${label}`}
      levels={[[band, label]]}
      defaultLevel={band}
      ages={CLASS_TEST_AGES}
      ageHelp="A parent or guardian agrees once before results are saved. You can see your result either way."
      pill={`${label} · 30 statements · about 6–8 minutes`}
      title={
        <>
          Personality <span className={s.acc}>(self-discovery)</span>
        </>
      }
      lead="Five sides of how you usually are: with friends, with others, with your work, with your feelings and with new ideas. There are no right or wrong answers, and no area is good or bad."
      note={INSTRUCTIONS}
      steps={[
        { title: "30 statements", text: `Say how much each one is like you, from "${data.scale[0]}" to "${data.scale[4]}".`, color: "var(--teal)" },
        { title: "Five areas", text: "One bar for each area, with a plain line about what it means.", color: "var(--teal-dark)" },
        { title: "Talk about it", text: "Share your result with a parent, teacher or counsellor.", color: "var(--coral-text)" },
      ]}
      aside={
        <IntroAside
          items={(Object.keys(data.traits) as AreaKey[]).map((k) => ({ title: data.traits[k], text: "One of the five areas", color: AREA_COLOR[k] }))}
        />
      }
    />
  );
}
