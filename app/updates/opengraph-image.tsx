import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Latest updates: internships, PhDs, scholarships and exam dates";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Latest updates", title: "Internships, PhD positions, scholarships and exam dates", line: "Each with its official link and the date we checked it" });
}
