import Compass from "./Compass";
import { WORD_NEXTMOVE, WORD_UR } from "./brand-paths";
import { BRAND, LOGO_HEIGHT, LOGO_VERSION, LOGO_WIDTH } from "./brand-svg";
import s from "./brand.module.css";

const FILES = {
  light: "/brand/urnextmove-logo.svg",
  /** For dark backgrounds */
  dark: "/brand/urnextmove-logo-dark.svg",
  /** Ring draws, needle spins, name rises, once (the file itself respects reduced motion) */
  animated: "/brand/urnextmove-logo-animated.svg",
} as const;

/** The UrNextMove logo as an image. Set the size with className (the shape is kept). */
export default function Logo({ variant = "light", className = "" }: { variant?: keyof typeof FILES; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small SVG file: nothing for next/image to resize
    <img src={FILES[variant] + LOGO_VERSION} alt="UrNextMove" width={LOGO_WIDTH} height={LOGO_HEIGHT} className={className} />
  );
}

/**
 * The header's logo, drawn inline so the needle can turn when its link is hovered (CSS can't reach inside an <img>).
 * Hidden from screen readers: the link around it has class brand.module.css "logoLink" and its own aria-label.
 */
export function HeaderLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`} aria-hidden="true" focusable="false" className={className}>
      <Compass needleClass={s.hoverNeedle} />
      <path d={WORD_UR} fill={BRAND.coral} />
      <path d={WORD_NEXTMOVE} fill={BRAND.ink} />
    </svg>
  );
}
