import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Free practice tests for entrance exams";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Practice tests", title: "Free practice tests for entrance exams", line: "Test series, chapter tests and DPPs" });
}
