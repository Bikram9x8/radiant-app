// Open Graph images (the picture shown when a page is shared, and by some search and answer engines):
// 1200 x 630 PNG with the Radiant logo, a small label for the kind of page and the page title, in the
// portal colours. Used by the opengraph-image.tsx files of each section. Only titles from our own
// data are drawn (never text from the URL).
import { ImageResponse } from "next/og";
import { BRAND, lockup, svgDoc } from "@/components/brand/brand-svg";
import { SITE_URL } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const logo = (() => {
  const { viewBox, inner } = lockup();
  return `data:image/svg+xml;base64,${Buffer.from(svgDoc(viewBox, inner)).toString("base64")}`;
})();
const [, , LOGO_W, LOGO_H] = lockup().viewBox.split(" ").map(Number);

const host = SITE_URL.replace(/^https?:\/\//, "");

/** The image for one page: label ("College", "Entrance exam", …), title and an optional line under it */
export function ogImage({ label, title, line }: { label: string; title: string; line?: string }) {
  // Long titles get a smaller size so they stay on three lines at most
  const size = title.length > 60 ? 54 : title.length > 36 ? 64 : 76;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: BRAND.paper,
          position: "relative",
        }}
      >
        {/* The two brand circles, large and soft, in the corner */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -140,
            width: 420,
            height: 420,
            borderRadius: 9999,
            background: BRAND.teal,
            opacity: 0.12,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -260,
            top: -40,
            width: 420,
            height: 420,
            borderRadius: 9999,
            background: BRAND.coral,
            opacity: 0.14,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws plain <img> */}
        <img src={logo} width={LOGO_W * 2.4} height={LOGO_H * 2.4} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              color: BRAND.eduText,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            {label}
          </div>
          <div style={{ display: "flex", color: BRAND.ink, fontSize: size, fontWeight: 800, lineHeight: 1.08, maxWidth: 1040 }}>
            {title}
          </div>
          {line && (
            <div style={{ display: "flex", color: "#4b5d61", fontSize: 30, marginTop: 22, maxWidth: 1000 }}>{line}</div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", color: BRAND.teal, fontSize: 26, fontWeight: 700 }}>{host}</div>
          <div style={{ display: "flex", height: 10, width: 220, borderRadius: 9999, background: BRAND.coral }} />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
