// The UrNextMove logo (compass + "ur" + "NEXTMOVE") as an SVG string, for the share images (lib/og.tsx), which can't
// load files from public/. The pages use components/brand/Logo.tsx and the files in public/brand.
import { BADGE_UR, NEEDLE_NORTH, NEEDLE_SOUTH, WORD_NEXTMOVE, WORD_UR } from "./brand-paths";

export const BRAND = {
  teal: "#0e766d",
  coral: "#f97350",
  coralText: "#c2410c", // coral dark enough for small text on paper
  ink: "#0f2e33",
  white: "#ffffff",
  paper: "#fcfaf6",
} as const;

export const LOGO_WIDTH = 654;
export const LOGO_HEIGHT = 134;

/** Added to the address of the logo and icon files in public/: raise it when they change, so browsers load the new ones */
export const LOGO_VERSION = "?v=2";

// Joined from an array instead of using + between template strings: Next's production minifier once folded
// such strings wrongly and dropped a `"/>`, which broke the old logo in the build (fine in dev).
export function logoSvg() {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}">`,
    `<circle cx="66" cy="66" r="57.46" fill="none" stroke="${BRAND.teal}" stroke-width="9.07"/>`,
    `<path d="${NEEDLE_NORTH}" fill="${BRAND.coral}"/>`,
    `<path d="${NEEDLE_SOUTH}" fill="${BRAND.ink}"/>`,
    `<circle cx="66" cy="66" r="21.32" fill="${BRAND.white}" stroke="${BRAND.ink}" stroke-width="4.08"/>`,
    `<path d="${BADGE_UR}" fill="${BRAND.ink}"/>`,
    `<path d="${WORD_UR}" fill="${BRAND.coral}"/>`,
    `<path d="${WORD_NEXTMOVE}" fill="${BRAND.ink}"/>`,
    `</svg>`,
  ].join("");
}
