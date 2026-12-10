import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";
import { SITE_NAME } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "UrNextMove: colleges, entrance exams and updates";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: SITE_NAME, title: "Colleges, entrance exams and updates after Class 12", line: "Every fact from an official source, with the date we checked it" });
}
