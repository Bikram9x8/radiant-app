import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";
import { SHOW_COLLEGES } from "@/lib/features";
import { verifiedColleges } from "@/lib/colleges/data";
import { NURSING_TITLE, nursingRows } from "@/lib/colleges/nursing";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "B.Sc. Nursing colleges in Punjab & Chandigarh on Radiant Educations";
// Rebuilt at most once a day
export const revalidate = 86400;

// The page title and how many checked colleges it lists (VERIFIED rows only)
export default async function Image() {
  const rows = SHOW_COLLEGES ? nursingRows(await verifiedColleges()) : [];
  const count = new Set(rows.map((r) => r.college.slug)).size;
  return ogImage({
    label: "Course",
    title: NURSING_TITLE,
    line: count ? `${count} checked colleges: eligibility, admission routes and seats` : undefined,
  });
}
