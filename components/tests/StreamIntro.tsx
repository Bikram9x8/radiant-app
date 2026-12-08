"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  QUESTION_COUNT,
  STREAM_DEF,
  STREAM_LEVELS,
  STREAM_ORDER,
  STREAM_PATH,
  STREAMS,
  type StreamLevel,
} from "@/lib/tests/stream-selector/content";
import {
  newProgress,
  useOwner,
  useTestProgress,
  writeProgress,
} from "@/lib/tests/progress";
import s from "@/components/career-test/career.module.css";

// Ages offered on the intro (11–24, then 25 for "25 or older"), as in the career test. Age only decides whether a
// parent has to agree before a result is saved; it changes nothing in the questions or the result.
const AGES = Array.from({ length: 15 }, (_, i) => 11 + i);

export default function StreamIntro() {
  const router = useRouter();
  const progress = useTestProgress(STREAM_DEF);
  const owner = useOwner();
  const [level, setLevel] = useState<StreamLevel | "">("");
  const [age, setAge] = useState("");
  const [err, setErr] = useState({ level: false, age: false });

  const unfinished = progress && !progress.finishedAt ? progress : null;
  const finished = progress && progress.finishedAt ? progress : null;

  function start() {
    const missing = { level: !level, age: !age };
    setErr(missing);
    if (missing.level || missing.age) {
      document.getElementById(missing.level ? "ss-level" : "ss-age")?.focus();
      return;
    }
    if (!owner) return; // session still loading (the page itself needs a login)
    writeProgress(
      STREAM_DEF,
      newProgress(STREAM_DEF, level, Number(age), owner),
    );
    router.push(`${STREAM_PATH}/take`);
  }

  return (
    <>
      <section className={`${s.wrap} ${s.hero}`}>
        <div>
          <nav
            aria-label="Breadcrumb"
            style={{ marginBottom: 14, fontSize: 14 }}
          >
            <Link
              href="/tests"
              style={{ color: "var(--teal-dark)", fontWeight: 700 }}
            >
              Tests
            </Link>{" "}
            / <span aria-current="page">Stream selector</span>
          </nav>
          <p className={`${s.pill} ${s.r1}`}>
            Free · {QUESTION_COUNT - 1} questions · about 8 minutes
          </p>
          <h1 className={`${s.h1} ${s.r2}`}>
            Which stream <span className={s.acc}>after Class 10?</span>
          </h1>
          <p className={`${s.lead} ${s.r3}`}>
            Compare Medical, Non-medical, Commerce and Arts from the subjects
            and activities you enjoy. You&rsquo;ll see the four streams ranked
            by fit, with reasons and what each one opens. It is a guide, not a
            rule.
          </p>

          {unfinished && (
            <div className={`${s.resume} ${s.r3}`}>
              <span>
                You have a test in progress: question {unfinished.si + 1} of{" "}
                {STREAM_DEF.screens.length}.
              </span>
              <Link
                href={`${STREAM_PATH}/take`}
                className={`${s.btn} ${s.btnMain}`}
              >
                Continue
              </Link>
            </div>
          )}
          {finished && (
            <div className={`${s.resume} ${s.r3}`}>
              <span>You finished the test on this device.</span>
              <Link
                href={`${STREAM_PATH}/result`}
                className={`${s.btn} ${s.btnOut}`}
              >
                See your result
              </Link>
            </div>
          )}

          <div className={s.r4}>
            <div className={s.field}>
              <span className={s.fieldLabel} id="ss-level-label">
                I am in
              </span>
              <div
                className={s.choices}
                role="group"
                aria-labelledby="ss-level-label"
                aria-describedby={err.level ? "ss-level-err" : undefined}
              >
                {STREAM_LEVELS.map(([key, label], i) => (
                  <button
                    key={key}
                    id={i === 0 ? "ss-level" : undefined}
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
              {err.level ? (
                <p className={s.error} id="ss-level-err" role="alert">
                  Choose your class first.
                </p>
              ) : (
                <p className={s.status}>
                  Class 11: if you are thinking of switching streams.
                </p>
              )}
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="ss-age">
                My age
              </label>
              <select
                id="ss-age"
                className={s.select}
                value={age}
                aria-invalid={err.age || undefined}
                aria-describedby={err.age ? "ss-age-err" : "ss-age-help"}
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
                <p className={s.error} id="ss-age-err" role="alert">
                  Choose your age.
                </p>
              ) : (
                <p className={s.status} id="ss-age-help">
                  Under 18? You can take the test and see your result; a parent
                  agrees once before results are saved.
                </p>
              )}
            </div>

            <div className={s.btnRow} style={{ marginTop: 26 }}>
              <button
                type="button"
                className={`${s.btn} ${s.btnMain} ${s.btnPulse}`}
                onClick={start}
              >
                {unfinished ? "Start again" : "Start the test"}
              </button>
              <Link
                href={`${STREAM_PATH}/result?sample=1`}
                className={`${s.btn} ${s.btnOut}`}
              >
                See a sample result
              </Link>
            </div>
          </div>
        </div>

        {/* The four streams (decorative summary; hidden on phones like the career test's orb) */}
        <ul
          className={s.orb}
          aria-hidden="true"
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            height: "auto",
            display: "grid",
            gap: 12,
            alignContent: "center",
          }}
        >
          {STREAM_ORDER.map((k) => (
            <li
              key={k}
              className={s.card}
              style={{
                padding: "16px 20px",
                borderLeft: `6px solid ${STREAMS[k].color}`,
              }}
            >
              <b style={{ fontSize: 18 }}>{STREAMS[k].name}</b>
              <p style={{ fontSize: 14 }}>{STREAMS[k].subjects}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* The list sits inside .wrap (on the same element, .steps would reset .wrap's side margins and padding) */}
      <div className={s.wrap}>
        <ol className={s.steps}>
          <li className={`${s.card} ${s.cardLift}`}>
            <div className={s.stepNo} style={{ color: "var(--teal)" }}>
              01
            </div>
            <h3>Your subjects</h3>
            <p>
              How you feel about four school subjects, and your last marks in
              Maths and Science if you want to add them.
            </p>
          </li>
          <li className={`${s.card} ${s.cardLift}`}>
            <div className={s.stepNo} style={{ color: "var(--teal-dark)" }}>
              02
            </div>
            <h3>Your interests</h3>
            <p>
              24 activities. Say how much you would enjoy each one. There are no
              right or wrong answers.
            </p>
          </li>
          <li className={`${s.card} ${s.cardLift}`}>
            <div className={s.stepNo} style={{ color: "var(--coral-text)" }}>
              03
            </div>
            <h3>Your streams</h3>
            <p>
              The four streams ranked by fit, with reasons, notes to think about
              and what each stream opens.
            </p>
          </li>
        </ol>
      </div>
    </>
  );
}
