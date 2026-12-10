import { BADGE_UR, NEEDLE_NORTH, NEEDLE_SOUTH } from "./brand-paths";
import { BRAND } from "./brand-svg";

/** The compass of the logo, drawn in the logo's own units (132 x 132, centred on 66, 66). needleClass moves the needle only: the "ur" badge stays upright on top of it. */
export default function Compass({ needleClass }: { needleClass?: string }) {
  return (
    <>
      <circle cx="66" cy="66" r="57.46" fill="none" stroke={BRAND.teal} strokeWidth="9.07" />
      <g className={needleClass}>
        <path d={NEEDLE_NORTH} fill={BRAND.coral} />
        <path d={NEEDLE_SOUTH} fill={BRAND.ink} />
      </g>
      <circle cx="66" cy="66" r="21.32" fill={BRAND.white} stroke={BRAND.ink} strokeWidth="4.08" />
      <path d={BADGE_UR} fill={BRAND.ink} />
    </>
  );
}
