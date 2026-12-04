"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AREAS, LIK, QB } from "@/lib/career-test/data";
import { PART_A, TOTAL_QUESTIONS, interestItems } from "@/lib/career-test/items";
import { useProgress, writeProgress, type Progress } from "@/lib/career-test/progress";
import s from "./career.module.css";

const ADVANCE_MS = 250;
const LETTERS = "ABCD";

// One question per screen. Every answer is written to localStorage at once (lib/career-test/progress.ts),
// then the next question appears ~250 ms later. Keyboard: 1–5 in Part A, A–D in Part B.
export default function Take() {
  const router = useRouter();
  const progress = useProgress();
  const timer = useRef<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const qi = progress?.qi ?? 0;
  const isA = qi < PART_A;

  const answer = useCallback(
    (p: Progress, value: number) => {
      if (p.finishedAt) return;
      const answers = p.answers.slice();
      answers[p.qi] = value;
      const answered = { ...p, answers };
      writeProgress(answered);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (p.qi >= TOTAL_QUESTIONS - 1) {
          // Finished only when every question has an answer (Back may have been used along the way)
          const first = answers.findIndex((a) => a === null);
          if (first === -1) {
            writeProgress({ ...answered, finishedAt: new Date().toISOString() });
            router.push("/career-test/result");
          } else writeProgress({ ...answered, qi: first });
        } else writeProgress({ ...answered, qi: p.qi + 1 });
      }, ADVANCE_MS);
    },
    [router],
  );

  function back(p: Progress) {
    if (timer.current) window.clearTimeout(timer.current);
    if (p.qi === 0) router.push("/career-test");
    else writeProgress({ ...p, qi: p.qi - 1 });
  }

  // Keyboard answers: 1–5 for Part A, A–D (or a–d) for Part B (the letter shown on screen)
  useEffect(() => {
    if (!progress || progress.finishedAt) return;
    const p = progress;
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (p.qi < PART_A) {
        const n = Number(e.key);
        if (Number.isInteger(n) && n >= 1 && n <= 5) {
          e.preventDefault();
          answer(p, n - 1);
        }
      } else {
        const pos = LETTERS.indexOf(e.key.toUpperCase());
        if (pos >= 0 && e.key.length === 1) {
          e.preventDefault();
          answer(p, p.shuffle[p.qi - PART_A][pos]);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [progress, answer]);

  // A new question: move focus to it, so keyboard and screen-reader users start there
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [qi]);

  if (progress === undefined) {
    return <div className={s.narrow} style={{ minHeight: "60vh" }} aria-busy="true" />;
  }

  if (!progress) {
    return (
      <div className={s.narrow}>
        <div className={s.notice}>
          <h1>No test in progress</h1>
          <p>Choose your class and age to start the career test.</p>
          <Link href="/career-test" className={`${s.btn} ${s.btnMain}`}>
            Go to the career test
          </Link>
        </div>
      </div>
    );
  }

  if (progress.finishedAt) {
    return (
      <div className={s.narrow}>
        <div className={s.notice}>
          <h1>You have finished the test</h1>
          <p>Your answers are complete. See your result, or start again from the career test page.</p>
          <div className={s.btnRow}>
            <Link href="/career-test/result" className={`${s.btn} ${s.btnMain}`}>
              See your result
            </Link>
            <Link href="/career-test" className={`${s.btn} ${s.btnQuiet}`}>
              Career test page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const p = progress;
  const chosen = p.answers[qi];
  const b = isA ? null : QB[qi - PART_A];
  const pct = Math.round((p.answers.filter((a) => a !== null).length / TOTAL_QUESTIONS) * 100);
  const partLabel = isA ? "Part A · Your interests" : `Part B · Your strengths (${AREAS[b![0]].n})`;

  return (
    <section className={s.narrow} style={{ paddingTop: 36 }} aria-labelledby="ct-q">
      <div className={s.testTop}>
        <span className={s.part}>{partLabel}</span>
        <span aria-live="polite">
          Question {qi + 1} of {TOTAL_QUESTIONS}
        </span>
      </div>
      <div
        className={s.track}
        role="progressbar"
        aria-label="Answered"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className={s.trackFill} style={{ width: `${pct}%` }} />
      </div>

      {/* key = question: the card slides in again for every new question */}
      <div key={qi} className={s.qcard}>
        <p className={s.prompt}>{isA ? "How much would you like doing this?" : "Choose one answer"}</p>
        <h2 id="ct-q" ref={heading} tabIndex={-1} className={s.qtext}>
          {isA ? interestItems(p.level)[qi][0] : b![1]}
        </h2>

        {isA ? (
          <div className={s.likert} role="group" aria-label="Your answer (keys 1 to 5)">
            {LIK.map((label, v) => (
              <button key={label} type="button" className={s.opt} aria-pressed={chosen === v} onClick={() => answer(p, v)}>
                <span className={s.keyNum} aria-hidden="true">
                  {v + 1}
                </span>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className={s.mcq} role="group" aria-label="Your answer (keys A to D)">
            {p.shuffle[qi - PART_A].map((orig, pos) => (
              <button
                key={orig}
                type="button"
                className={s.opt}
                aria-pressed={chosen === orig}
                onClick={() => answer(p, orig)}
              >
                <span className={s.key} aria-hidden="true">
                  {LETTERS[pos]}
                </span>
                {b![2][orig]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={s.testFoot}>
        <button type="button" className={`${s.btn} ${s.btnQuiet}`} onClick={() => back(p)}>
          ← Back
        </button>
        <span>Your answers save automatically on this device.</span>
      </div>
    </section>
  );
}
