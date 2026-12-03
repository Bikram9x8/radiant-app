import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";
import { SHOW_COLLEGES } from "@/lib/features";
import { getVerifiedCollege } from "@/lib/colleges/data";
import { place } from "@/lib/colleges/format";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "College on Radiant Educations";
// Rebuilt at most once a day (a college's name and place rarely change)
export const revalidate = 86400;

// The college's name and place, from its VERIFIED row (an unknown or draft slug gets the general picture)
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = SHOW_COLLEGES ? await getVerifiedCollege(slug) : null;
  if (!c) return ogImage({ label: "Colleges", title: "Colleges checked at the source" });
  const line = [place(c), c.type, c.establishedYear ? `Established ${c.establishedYear}` : null].filter(Boolean).join(" · ");
  return ogImage({ label: "College", title: c.name, line: line || undefined });
}
