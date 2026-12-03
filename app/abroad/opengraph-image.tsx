import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Study abroad for Indian students";

// The picture shown when this page is shared (lib/og.tsx)
export default function Image() {
  return ogImage({ label: "Study abroad", title: "Study abroad: costs in rupees, visas and scholarships", line: "Country guides with the official source for every fact" });
}
