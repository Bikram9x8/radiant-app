import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Entrance exams: colleges by exam";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Entrance exams", title: "Which colleges accept JEE Main, CUET UG, CAT and more", line: "Exam dates and open practice tests too" });
}
