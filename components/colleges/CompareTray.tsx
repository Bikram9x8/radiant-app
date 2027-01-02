"use client";

import Link from "next/link";
import { useRef } from "react";
import { IconX } from "@tabler/icons-react";
import { COMPARE_MAX, COMPARE_MIN, comparePath } from "@/lib/colleges/compare";
import type { ListCollege } from "@/lib/colleges/list-view";
import s from "./colleges.module.css";

// The colleges ticked for Compare, at the bottom of the screen while the list is in view. It has its own place after
// the list, so at the end of the page it never covers the last card or "Show more".
export default function CompareTray({
  colleges,
  onChange,
}: {
  colleges: ListCollege[];
  onChange: (slugs: string[]) => void;
}) {
  const tray = useRef<HTMLDivElement>(null);
  const slugs = colleges.map((c) => c.slug);
  const missing = COMPARE_MIN - slugs.length;

  // The pressed button goes away, so focus moves on: to the next chip, or back to the card's own tick box
  function change(next: string[], removed: string) {
    onChange(next);
    requestAnimationFrame(() => {
      const to =
        tray.current?.querySelector<HTMLElement>("li button") ??
        document.getElementById(`pick-${removed}`) ??
        document.getElementById("college-count");
      to?.focus({ preventScroll: true });
    });
  }

  return (
    <div ref={tray} className={s.tray} role="region" aria-label="Colleges to compare">
      <p className={s.trayCount} aria-live="polite">
        {slugs.length} of {COMPARE_MAX} selected
      </p>
      <ul className={s.trayChips}>
        {colleges.map((c) => (
          <li key={c.slug}>
            <button type="button" title={c.name} onClick={() => change(slugs.filter((x) => x !== c.slug), c.slug)}>
              <span className="sr-only">Remove {c.name}</span>
              <span className={s.trayName} aria-hidden="true">
                {c.shortName ?? c.name}
              </span>
              <IconX size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className={s.trayAct}>
        <button type="button" className={`${s.btn} ${s.btnOutDark}`} onClick={() => change([], slugs[0])}>
          Clear all
        </button>
        {missing > 0 ? (
          <button type="button" className={`${s.btn} ${s.btnPri}`} disabled aria-label={`Compare: pick ${missing} more`}>
            Compare
          </button>
        ) : (
          <Link className={`${s.btn} ${s.btnPri}`} href={comparePath(slugs)}>
            Compare
          </Link>
        )}
      </div>
    </div>
  );
}
