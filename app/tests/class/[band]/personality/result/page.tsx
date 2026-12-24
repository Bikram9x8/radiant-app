import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isClassBand } from "@/lib/tests/class-tests/shared";
import { classPersonalitySlug } from "@/lib/tests/class-personality/content";
import { savedForResultPage } from "@/lib/tests/result-page";
import { testsSavingOn } from "@/lib/tests/server";
import ClassPersonalityResult from "@/components/tests/ClassPersonalityResult";

export const metadata: Metadata = {
  title: "Your personality (self-discovery) result | UrNextMove",
  description: "Five areas of how you usually are, with fixed bands.",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ band: string }>;
  searchParams: Promise<{ sample?: string | string[]; attempt?: string | string[] }>;
};

// The result is worked out in the browser from the answers kept there (or the fixed sample answers, or a saved
// result). While saving is on, the student's saved result is read: the one opened from the dashboard
// (?attempt=<id>, only the student's own), else the latest (for the retake date and "Delete").
export default async function ClassPersonalityResultPage({ params, searchParams }: Props) {
  const [{ band }, sp] = await Promise.all([params, searchParams]);
  if (!isClassBand(band)) notFound();
  const sample = sp.sample === "1";
  const saved = await savedForResultPage(classPersonalitySlug(band), sample, typeof sp.attempt === "string" ? sp.attempt : null);
  return <ClassPersonalityResult band={band} sample={sample} saveEnabled={testsSavingOn()} {...saved} />;
}
