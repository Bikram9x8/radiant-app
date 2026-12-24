"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { TestDef } from "@/lib/tests/engine";
import { newProgress, useOwner, useTestProgress, writeProgress } from "@/lib/tests/progress";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

export type IntroStep = { title: string; text: string; color: string };

// The intro page of a /tests test (personality, study habits): class and age, then the questions at `${path}/take`.
// Age only decides whether a parent has to agree before a result is saved; it changes nothing in the questions or
// the result. Same layout as the stream selector's intro, with the step cards inside .wrap so they line up.
export default function TestIntro({
  def,
  path,
  name,
  levels,
  defaultLevel = "",
  ages,
  ageHelp,
  pill,
  title,
  lead,
  note,
  steps,
  aside,
}: {
  def: TestDef;
  path: string;
  /** Short name for the breadcrumb */
  name: string;
  levels: [string, string][];
  /** A level chosen from the start (the class tests: the page's class group) */
  defaultLevel?: string;
  /** Ages offered; the last one reads "… or older" */
  ages: number[];
  /** The help line under the age (default: the under-18 line) */
  ageHelp?: string;
  pill: string;
  title: ReactNode;
  lead: ReactNode;
  /** Instructions shown under the lead */
  note?: ReactNode;
  steps: IntroStep[];
  /** Decorative summary on the right (hidden on phones) */
  aside: ReactNode;
}) {
  const router = useRouter();
  const progress = useTestProgress(def);
  const owner = useOwner();
  const [level, setLevel] = useState(defaultLevel);
  const [age, setAge] = useState("");
  const [err, setErr] = useState({ level: false, age: false });
  const id = def.slug;
  const last = ages[ages.length - 1];

  const unfinished = progress && !progress.finishedAt ? progress : null;
  const finished = progress && progress.finishedAt ? progress : null;

  function start() {
    const missing = { level: !level, age: !age };
    setErr(missing);
    if (missing.level || missing.age) {
      document.getElementById(missing.level ? `${id}-level` : `${id}-age`)?.focus();
      return;
    }
    if (!owner) return; // session still loading (the page itself needs a login)
    writeProgress(def, newProgress(def, level, Number(age), owner));
    router.push(`${path}/take`);
  }

  return (
    <>
      <section className={`${s.wrap} ${s.hero}`}>
        <div>
          <nav aria-label="Breadcrumb" style={{ marginBottom: 14, fontSize: 14 }}>
            <Link href="/tests" style={{ color: "var(--teal-dark)", fontWeight: 700 }}>
              Tests
            </Link>{" "}
            / <span aria-current="page">{name}</span>
          </nav>
          <p className={`${s.pill} ${s.r1}`}>{pill}</p>
          <h1 className={`${s.h1} ${s.r2}`}>{title}</h1>
          <p className={`${s.lead} ${s.r3}`}>{lead}</p>
          {note && <p className={`${s.status} ${s.r3}`}>{note}</p>}

          {unfinished && (
            <div className={`${s.resume} ${s.r3}`}>
              <span>
                You have a test in progress: question {unfinished.si + 1} of {def.screens.length}.
              </span>
              <Link href={`${path}/take`} className={`${s.btn} ${s.btnMain}`}>
                Continue
              </Link>
            </div>
          )}
          {finished && (
            <div className={`${s.resume} ${s.r3}`}>
              <span>You finished the test on this device.</span>
              <Link href={`${path}/result`} className={`${s.btn} ${s.btnOut}`}>
                See your result
              </Link>
            </div>
          )}

          <div className={s.r4}>
            <div className={s.field}>
              <span className={s.fieldLabel} id={`${id}-level-label`}>
                I am in
              </span>
              <div
                className={s.choices}
                role="group"
                aria-labelledby={`${id}-level-label`}
                aria-describedby={err.level ? `${id}-level-err` : undefined}
              >
                {levels.map(([key, label], i) => (
                  <button
                    key={key}
                    id={i === 0 ? `${id}-level` : undefined}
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
                <p className={s.error} id={`${id}-level-err`} role="alert">
                  Choose your class first.
                </p>
              )}
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor={`${id}-age`}>
                My age
              </label>
              <select
                id={`${id}-age`}
                className={s.select}
                value={age}
                aria-invalid={err.age || undefined}
                aria-describedby={err.age ? `${id}-age-err` : `${id}-age-help`}
                onChange={(e) => {
                  setAge(e.target.value);
                  setErr((x) => ({ ...x, age: false }));
                }}
              >
                <option value="">Choose your age</option>
                {ages.map((a) => (
                  <option key={a} value={a}>
                    {a === last ? `${a} or older` : a}
                  </option>
                ))}
              </select>
              {err.age ? (
                <p className={s.error} id={`${id}-age-err`} role="alert">
                  Choose your age.
                </p>
              ) : (
                <p className={s.status} id={`${id}-age-help`}>
                  {ageHelp ?? "Under 18? You can take the test and see your result; a parent agrees once before results are saved."}
                </p>
              )}
            </div>

            <div className={s.btnRow} style={{ marginTop: 26 }}>
              <button type="button" className={`${s.btn} ${s.btnMain} ${s.btnPulse}`} onClick={start}>
                {unfinished ? "Start again" : "Start the test"}
              </button>
              <Link href={`${path}/result?sample=1`} className={`${s.btn} ${s.btnOut}`}>
                See a sample result
              </Link>
            </div>
          </div>
        </div>

        {aside}
      </section>

      {/* The list sits inside .wrap (on the same element, .steps would reset .wrap's side margins and padding) */}
      <div className={s.wrap}>
        <ol className={s.steps}>
          {steps.map((st, i) => (
            <li key={st.title} className={`${s.card} ${s.cardLift}`}>
              <div className={s.stepNo} style={{ color: st.color }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

/** The decorative list on the right of the intro (hidden on phones, like the career test's orb) */
export function IntroAside({ items }: { items: { title: string; text: string; color: string }[] }) {
  return (
    <ul className={t.introAside} aria-hidden="true">
      {items.map((x) => (
        <li key={x.title} className={s.card} style={{ padding: "12px 18px", borderLeft: `6px solid ${x.color}` }}>
          <b style={{ fontSize: 17 }}>{x.title}</b>
          <p style={{ fontSize: 14 }}>{x.text}</p>
        </li>
      ))}
    </ul>
  );
}
