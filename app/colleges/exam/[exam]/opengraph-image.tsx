import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";
import { SHOW_COLLEGES } from "@/lib/features";
import { verifiedColleges } from "@/lib/colleges/data";
import { collegesForExam } from "@/lib/colleges/exams";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Colleges by entrance exam on Radiant Educations";
// Rebuilt at most once a day
export const revalidate = 86400;

// The exam's name and how many checked colleges accept it (VERIFIED rows only)
export default async function Image({ params }: { params: Promise<{ exam: string }> }) {
  const { exam } = await params;
  const found = SHOW_COLLEGES ? collegesForExam(await verifiedColleges(), exam) : null;
  if (!found || found.list.length === 0) return ogImage({ label: "Entrance exams", title: "Colleges by entrance exam" });
  const n = found.list.length;
  return ogImage({
    label: "Entrance exam",
    title: `Colleges that accept ${found.name}`,
    line: `${n} checked ${n === 1 ? "college" : "colleges"}, each from its official page`,
  });
}
