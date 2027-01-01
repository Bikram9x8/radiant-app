import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Colleges in Punjab, Haryana, Delhi and Chandigarh, checked at the source";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Colleges", title: "Colleges in Punjab, Haryana, Delhi and Chandigarh, checked at the source", line: "Courses, eligibility, entrance exams and fees from official pages" });
}
