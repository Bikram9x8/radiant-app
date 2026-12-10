import Compass from "./Compass";
import s from "./brand.module.css";

/** Loading spinner: the logo's compass with its needle swinging (still when the visitor asks for reduced motion). Decorative. */
export function CompassSpinner({ size = 64, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 132 132" width={size} height={size} aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
      <Compass needleClass={s.swingNeedle} />
    </svg>
  );
}

/** The spinner with its words, for a page or panel that is still loading */
export default function CompassLoading({ label }: { label: string }) {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center text-ink">
      <CompassSpinner />
      <span className="text-base font-bold">{label}</span>
    </div>
  );
}
