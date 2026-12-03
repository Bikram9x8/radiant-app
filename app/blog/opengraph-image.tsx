import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Radiant Educations blog";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Blog", title: "Guides for students after Class 12", line: "Facts checked against official sources" });
}
