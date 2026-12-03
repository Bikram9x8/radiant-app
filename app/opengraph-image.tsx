import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Radiant Educations: colleges, entrance exams and updates";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Radiant Educations", title: "Colleges, entrance exams and updates after Class 12", line: "Every fact from an official source, with the date we checked it" });
}
