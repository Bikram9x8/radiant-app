"use client";

import { useState } from "react";
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-react";
import s from "./landing.module.css";

// Shown while Colleges is off
const WORDS = [
  "B.Tech", "MBBS", "BCA", "JEE Main", "NEET UG", "Scholarships",
  "Internships", "BBA", "B.Com", "LLB", "B.Pharm", "Career test",
];
/** Fewer words than this are repeated, so one copy is always wider than the screen */
const MIN_WORDS = 24;
/** Seconds each word takes to pass, the same however many there are */
const SECONDS_PER_WORD = 3.2;

// Scrolling band of courses and exams. Decorative (hidden from screen readers), with a pause
// button; it also stops while hovered or focused, and stands still with reduced motion
// (the button is hidden then, see landing.module.css).
// `words`: with Colleges on, the courses and exams checked colleges really have (app/page.tsx).
// `extra`: more words from the page, e.g. verified Study Abroad items (empty when it is switched off).
export default function Ticker({ words: base = WORDS, extra = [] }: { words?: string[]; extra?: string[] }) {
  const [paused, setPaused] = useState(false);
  const own = [...base, ...extra];
  if (own.length === 0) return null;
  const words = Array.from({ length: Math.ceil(MIN_WORDS / own.length) }, () => own).flat();
  // Two copies side by side, so the loop (translateX -50%) is seamless
  const items = [...words, ...words];

  return (
    <div className={`${s.ticker} ${paused ? s.paused : ""}`}>
      <div className={s.track} style={{ animationDuration: `${Math.round(words.length * SECONDS_PER_WORD)}s` }} aria-hidden="true">
        {items.map((w, i) => (
          <span key={i} className="inline-flex items-center gap-[34px]">
            <span>{w}</span>
            <i>✦</i>
          </span>
        ))}
      </div>
      <button
        type="button"
        className={s.pauseBtn}
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {/* A toggle keeps one name; aria-pressed says whether it's paused */}
        {paused ? (
          <IconPlayerPlayFilled size={14} aria-hidden="true" />
        ) : (
          <IconPlayerPauseFilled size={14} aria-hidden="true" />
        )}
        Pause<span className="sr-only"> scrolling course names</span>
      </button>
    </div>
  );
}
