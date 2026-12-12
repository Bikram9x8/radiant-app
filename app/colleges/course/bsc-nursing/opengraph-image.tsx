import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";
import { SHOW_COLLEGES } from "@/lib/features";
import { verifiedColleges } from "@/lib/colleges/data";
import { nursingRows, nursingStates, nursingTitle } from "@/lib/colleges/nursing";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "B.Sc. Nursing colleges on UrNextMove";
// Rebuilt at most once a day
export const revalidate = 86400;

// The page title and how many checked colleges it lists (VERIFIED rows only)
export default async function Image() {
  const rows = SHOW_COLLEGES ? nursingRows(await verifiedColleges()) : [];
  const count = new Set(rows.map((r) => r.college.slug)).size;
  return ogImage({
    label: "Course",
    title: nursingTitle(nursingStates(rows)),
    line: count ? `${count} checked colleges: eligibility, admission routes and seats` : undefined,
  });
}
