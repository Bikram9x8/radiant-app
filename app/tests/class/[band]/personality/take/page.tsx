import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Runner from "@/components/tests/Runner";
import { isClassBand } from "@/lib/tests/class-tests/shared";
import { CLASS_PERSONALITY_DEFS, classPersonalityPath } from "@/lib/tests/class-personality/content";

export const metadata: Metadata = {
  title: "Personality (self-discovery) | UrNextMove",
  description: "Answer the statements of the personality (self-discovery) activity.",
  robots: { index: false, follow: false },
};

// One statement per screen. Answers stay in this browser while the test is taken.
export default async function ClassPersonalityTake({ params }: { params: Promise<{ band: string }> }) {
  const { band } = await params;
  if (!isClassBand(band)) notFound();
  return <Runner def={CLASS_PERSONALITY_DEFS[band]} basePath={classPersonalityPath(band)} />;
}
