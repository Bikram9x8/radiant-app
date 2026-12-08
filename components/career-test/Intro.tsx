"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LEVELS, TYPES, TYPE_ORDER, type LevelKey } from "@/lib/career-test/data";
import { TOTAL_QUESTIONS } from "@/lib/career-test/items";
import { newProgress, useOwner, useProgress, writeProgress } from "@/lib/career-test/progress";
import s from "./career.module.css";

// Ages offered on the intro (11–24, then 25 for "25 or older"). Age only decides whether a parent has to
// agree before a result is saved to the account; it changes nothing in the questions or the result.
const AGES = Array.from({ length: 15 }, (_, i) => 11 + i);

export default function Intro() {
  const router = useRouter();
  const progress = useProgress();
  const owner = useOwner();
  const [level, setLevel] = useState<LevelKey | "">("");
  const [age, setAge] = useState("");
  const [err, setErr] = useState({ level: false, age: false });

  const unfinished = progress && !progress.finishedAt ? progress : null;
  const finished = progress && progress.finishedAt ? progress : null;

  function start() {
    const missing = { level: !level, age: !age };
    setErr(missing);
    if (missing.level || missing.age) {
      document.getElementById(missing.level ? "ct-level" : "ct-age")?.focus();
      return;
    }
    if (!owner) return; // session still loading (the page itself needs a login)
    writeProgress(newProgress(level as LevelKey, Number(age), owner));
    router.push("/career-test/take");
  }

  return (
    <>
      <section className={`${s.wrap} ${s.hero}`}>
        <div>
          <p className={`${s.pill} ${s.r1}`}>Free · {TOTAL_QUESTIONS} questions · about 15 minutes</p>
          <h1 className={`${s.h1} ${s.r2}`}>
            Find the career that <span className={s.acc}>fits you.</span>
          </h1>
          <p className={`${s.lead} ${s.r3}`}>
            Answer 30 questions about what you enjoy and 20 short reasoning puzzles. You&rsquo;ll get your interest type,
            your strengths, and the streams, courses and exams that suit you.
          </p>

          {unfinished && (
            <div className={`${s.resume} ${s.r3}`}>
              <span>
                You have a test in progress: question {unfinished.qi + 1} of {TOTAL_QUESTIONS}.
              </span>
              <Link href="/career-test/take" className={`${s.btn} ${s.btnMain}`}>
                Continue
              </Link>
            </div>
          )}
          {finished && (
            <div className={`${s.resume} ${s.r3}`}>
              <span>You finished the test on this device.</span>
              <Link href="/career-test/result" className={`${s.btn} ${s.btnOut}`}>
                See your result
              </Link>
            </div>
          )}

          <div className={s.r4}>
            <div className={s.field}>
              <span className={s.fieldLabel} id="ct-level-label">
                I am in
              </span>
              <div
                className={s.choices}
                role="group"
                aria-labelledby="ct-level-label"
                aria-describedby={err.level ? "ct-level-err" : undefined}
              >
                {LEVELS.map(([key, label], i) => (
                  <button
                    key={key}
                    id={i === 0 ? "ct-level" : undefined}
                    type="button"
                    className={s.choice}
                    aria-pressed={level === key}
                    onClick={() => {
                      setLevel(key);
                      setErr((e) => ({ ...e, level: false }));
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {err.level && (
                <p className={s.error} id="ct-level-err" role="alert">
                  Choose your class first.
                </p>
              )}
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ct-age">
                My age
              </label>
              <select
                id="ct-age"
                className={s.select}
                value={age}
                aria-invalid={err.age || undefined}
                aria-describedby={err.age ? "ct-age-err" : "ct-age-help"}
                onChange={(e) => {
                  setAge(e.target.value);
                  setErr((x) => ({ ...x, age: false }));
                }}
              >
                <option value="">Choose your age</option>
                {AGES.map((a) => (
                  <option key={a} value={a}>
                    {a === 25 ? "25 or older" : a}
                  </option>
                ))}
              </select>
              {err.age ? (
                <p className={s.error} id="ct-age-err" role="alert">
                  Choose your age.
                </p>
              ) : (
                <p className={s.status} id="ct-age-help">
                  Under 18? You can take the test and see your result; a parent agrees before it is saved.
                </p>
              )}
            </div>

            <div className={s.btnRow} style={{ marginTop: 26 }}>
              <button type="button" className={`${s.btn} ${s.btnMain} ${s.btnPulse}`} onClick={start}>
                {unfinished ? "Start again" : "Start the test"}
              </button>
              <Link href={`/career-test/result?sample=1${level ? `&level=${level}` : ""}`} className={`${s.btn} ${s.btnOut}`}>
                See a sample result
              </Link>
            </div>
          </div>
        </div>

        {/* Six interest types circling a slowly morphing shape (decorative; hidden on phones) */}
        <div className={s.orb} aria-hidden="true">
          <div className={s.blob} />
          <div className={s.orbText}>
            <span>6 interest types</span>
            <b>Which are you?</b>
          </div>
          <div className={s.orbit}>
            {TYPE_ORDER.map((k, i) => (
              <div key={k} className={s.orbiter} style={{ animationDelay: `${-4 * i}s`, color: TYPES[k].c }}>
                <span>{TYPES[k].n}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The list sits inside .wrap (on the same element, .steps would reset .wrap's side margins and padding) */}
      <div className={s.wrap}>
        <ol className={s.steps}>
          <li className={`${s.card} ${s.cardLift}`}>
            <div className={s.stepNo} style={{ color: "var(--teal)" }}>
              01
            </div>
            <h3>Your interests</h3>
            <p>30 activities, written for your class group. Say how much you&rsquo;d like each one. There are no right or wrong answers.</p>
          </li>
          <li className={`${s.card} ${s.cardLift}`}>
            <div className={s.stepNo} style={{ color: "var(--teal-dark)" }}>
              02
            </div>
            <h3>Your strengths</h3>
            <p>20 short puzzles in numbers, logic, words and shapes.</p>
          </li>
          <li className={`${s.card} ${s.cardLift}`}>
            <div className={s.stepNo} style={{ color: "var(--coral-text)" }}>
              03
            </div>
            <h3>Your directions</h3>
            <p>Streams, courses, exams and colleges that match you, plus a full report to download.</p>
          </li>
        </ol>
      </div>
    </>
  );
}
