"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BLANK, firstUnanswered, isAnswered, type Screen, type TestDef } from "@/lib/tests/engine";
import { useTestProgress, writeProgress, type TestProgress } from "@/lib/tests/progress";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

const ADVANCE_MS = 250;

// The shared question runner for the /tests tests (built from the career test's Take screen): one question per
// screen, progress bar, Back, answers written to localStorage at once, keyboard 1–n for rated and choice
// questions. A screen of number boxes (the stream selector's optional marks) has its own Next button.
export default function Runner({ def, basePath }: { def: TestDef; basePath: string }) {
  const router = useRouter();
  const progress = useTestProgress(def);
  const timer = useRef<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const si = progress?.si ?? 0;
  const total = def.screens.length;

  /** Store the screen's answers, then move on (or finish when every screen is answered) */
  const commit = useCallback(
    (p: TestProgress, values: Record<string, number>, delay = ADVANCE_MS) => {
      if (p.finishedAt) return;
      const answers = { ...p.answers, ...values };
      const answered = { ...p, answers };
      writeProgress(def, answered);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (p.si >= total - 1) {
          // Finished only when every screen has its answer (Back may have been used along the way)
          const first = firstUnanswered(def, answers);
          if (first === -1) {
            writeProgress(def, { ...answered, finishedAt: new Date().toISOString() });
            router.push(`${basePath}/result`);
          } else writeProgress(def, { ...answered, si: first });
        } else writeProgress(def, { ...answered, si: p.si + 1 });
      }, delay);
    },
    [def, total, basePath, router],
  );

  function back(p: TestProgress) {
    if (timer.current) window.clearTimeout(timer.current);
    if (p.si === 0) router.push(basePath);
    else writeProgress(def, { ...p, si: p.si - 1 });
  }

  // Keyboard: 1–n picks the answer shown with that number (not on a screen of number boxes)
  useEffect(() => {
    if (!progress || progress.finishedAt) return;
    const p = progress;
    const screen = def.screens[p.si];
    if (screen.kind === "numbers") return;
    const n = screen.kind === "scale" ? screen.scale.length : screen.options.length;
    const id = screen.id;
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      const k = Number(e.key);
      if (Number.isInteger(k) && k >= 1 && k <= n) {
        e.preventDefault();
        commit(p, { [id]: k - 1 });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [progress, def, commit]);

  // A new question: move focus to it, so keyboard and screen-reader users start there
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [si]);

  if (progress === undefined) return <div className={s.narrow} style={{ minHeight: "60vh" }} aria-busy="true" />;

  if (!progress) {
    return (
      <div className={s.narrow}>
        <div className={s.notice}>
          <h1>No test in progress</h1>
          <p>Choose your class and age to start the {def.title.toLowerCase()}.</p>
          <Link href={basePath} className={`${s.btn} ${s.btnMain}`}>
            Go to the {def.title.toLowerCase()}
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
          <p>Your answers are complete. See your result, or start again from the test page.</p>
          <div className={s.btnRow}>
            <Link href={`${basePath}/result`} className={`${s.btn} ${s.btnMain}`}>
              See your result
            </Link>
            <Link href={basePath} className={`${s.btn} ${s.btnQuiet}`}>
              Test page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const p = progress;
  const screen = def.screens[si];
  const part = def.parts[screen.part];
  const done = def.screens.filter((x) => isAnswered(x, p.answers)).length;
  const pct = Math.round((done / total) * 100);

  return (
    <section className={s.narrow} style={{ paddingTop: 36 }} aria-labelledby="tq">
      <div className={s.testTop}>
        <span className={s.part}>{part.title}</span>
        <span aria-live="polite">
          Question {si + 1} of {total}
        </span>
      </div>
      <div className={s.track} role="progressbar" aria-label="Answered" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <div className={s.trackFill} style={{ width: `${pct}%` }} />
      </div>

      {/* key = screen: the card slides in again for every new question */}
      <div key={si} className={s.qcard}>
        <p className={s.prompt}>{screen.kind === "numbers" ? "Optional" : part.prompt}</p>
        <h2 id="tq" ref={heading} tabIndex={-1} className={s.qtext}>
          {screen.kind === "scale" && screen.display ? screen.display : screen.text}
        </h2>
        {screen.kind === "scale" && screen.hint && (
          <details className={t.hint}>
            <summary>What does this mean?</summary>
            <p>{screen.hint}</p>
          </details>
        )}
        <Answer screen={screen} p={p} onAnswer={(v) => commit(p, v)} onNumbers={(v) => commit(p, v, 0)} />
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

function Answer({
  screen,
  p,
  onAnswer,
  onNumbers,
}: {
  screen: Screen;
  p: TestProgress;
  onAnswer: (v: Record<string, number>) => void;
  onNumbers: (v: Record<string, number>) => void;
}) {
  if (screen.kind === "numbers") return <Numbers screen={screen} p={p} onDone={onNumbers} />;
  const labels = screen.kind === "scale" ? screen.scale : screen.options;
  const chosen = p.answers[screen.id];
  return (
    <div
      className={screen.kind === "scale" ? s.likert : s.mcq}
      role="group"
      aria-label={`Your answer (keys 1 to ${labels.length})`}
    >
      {labels.map((label, v) => (
        <button key={label} type="button" className={s.opt} aria-pressed={chosen === v} onClick={() => onAnswer({ [screen.id]: v })}>
          <span className={screen.kind === "scale" ? s.keyNum : s.key} aria-hidden="true">
            {v + 1}
          </span>
          {label}
        </button>
      ))}
    </div>
  );
}

/** Number boxes on one screen (each may stay blank): Next stores them, blanks as BLANK */
function Numbers({
  screen,
  p,
  onDone,
}: {
  screen: Extract<Screen, { kind: "numbers" }>;
  p: TestProgress;
  onDone: (v: Record<string, number>) => void;
}) {
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries(screen.fields.map((f) => [f.id, Number.isInteger(p.answers[f.id]) && p.answers[f.id] !== BLANK ? String(p.answers[f.id]) : ""])),
  );
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const out: Record<string, number> = {};
    for (const f of screen.fields) {
      const raw = vals[f.id].trim();
      if (raw === "") {
        out[f.id] = BLANK;
        continue;
      }
      const n = Number(raw);
      if (!Number.isInteger(n) || n < f.min || n > f.max) {
        setError(`${f.label}: enter a whole number from ${f.min} to ${f.max}, or leave it blank.`);
        document.getElementById(`tn-${f.id}`)?.focus();
        return;
      }
      out[f.id] = n;
    }
    setError("");
    onDone(out);
  }

  return (
    <form onSubmit={submit} noValidate>
      {screen.help && <p className={t.help}>{screen.help}</p>}
      <div className={t.numbers}>
        {screen.fields.map((f) => (
          <label key={f.id} htmlFor={`tn-${f.id}`}>
            {f.label}
            <input
              id={`tn-${f.id}`}
              type="number"
              inputMode="numeric"
              min={f.min}
              max={f.max}
              step={1}
              value={vals[f.id]}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? "tn-err" : undefined}
              onChange={(e) => setVals((v) => ({ ...v, [f.id]: e.target.value }))}
            />
          </label>
        ))}
      </div>
      {error && (
        <p className={s.error} id="tn-err" role="alert">
          {error}
        </p>
      )}
      <div className={s.btnRow} style={{ marginTop: 18 }}>
        <button type="submit" className={`${s.btn} ${s.btnMain}`}>
          Next
        </button>
        <button
          type="button"
          className={`${s.btn} ${s.btnQuiet}`}
          onClick={() => onDone(Object.fromEntries(screen.fields.map((f) => [f.id, BLANK])))}
        >
          Skip (leave blank)
        </button>
      </div>
    </form>
  );
}
