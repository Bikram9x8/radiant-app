"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CompassLoading from "@/components/brand/CompassSpinner";
import {
  AREAS,
  AREA_ORDER,
  LEVELS,
  TYPES,
  type LevelKey,
} from "@/lib/career-test/data";
import {
  computeResult,
  directionLinks,
  sampleAnswers,
  summaryText,
  type Answers,
} from "@/lib/career-test/score";
import { GUEST, useProgress, writeProgress } from "@/lib/career-test/progress";
import { withReturnTo } from "@/lib/return-to";
import GuestClaim from "./GuestClaim";
import Report from "./Report";
import SaveBox from "./SaveBox";
import s from "./career.module.css";

export const DISCLAIMER =
  "These are directions to explore, not a final answer. Talk them over with your parents, teachers or a UrNextMove counsellor.";

const RESULT_PATH = "/career-test/result";

const LEVEL_COLOR = {
  Strong: "#047857",
  Average: "#b45309",
  "Needs practice": "#4b5b6e",
} as const;
const RING_C = 2 * Math.PI * 36; // ring circumference (r = 36)

export type Available = { courses: string[]; exams: string[] };

export function levelLabel(level: LevelKey) {
  return (LEVELS.find((l) => l[0] === level) ?? LEVELS[1])[1];
}


export type SavedView = { answers: number[]; level: LevelKey; createdAt: string };

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function Result({
  sample,
  sampleLevel,
  available,
  nursingPath,
  siteUrl,
  saveEnabled = false,
  saved = null,
  retakeAfter = null,
  accountHasResult = null,
}: {
  sample: boolean;
  sampleLevel: LevelKey;
  available: Available;
  /** The B.Sc. Nursing colleges page */
  nursingPath: string;
  /** Public address of the site, for the links written out in the printed report */
  siteUrl: string;
  /** Saving to the account is switched on (CAREER_TEST_SAVE) */
  saveEnabled?: boolean;
  /** The student's saved result (from the dashboard: /career-test/result?saved=1) */
  saved?: SavedView | null;
  /** While a saved result is less than 30 days old: when the test can be retaken */
  retakeAfter?: string | null;
  /** Whether the account holds a saved result (null = unknown) */
  accountHasResult?: boolean | null;
}) {
  const router = useRouter();
  const progress = useProgress();

  const data = useMemo<{ answers: Answers; level: LevelKey } | null>(() => {
    if (sample) return { answers: sampleAnswers(sampleLevel), level: sampleLevel };
    if (saved) return { answers: saved.answers, level: saved.level };
    if (progress && progress.finishedAt)
      return { answers: progress.answers, level: progress.level };
    return null;
  }, [sample, sampleLevel, saved, progress]);
  const r = useMemo(
    () => (data ? computeResult(data.answers, data.level) : null),
    [data],
  );

  if (!sample && !saved && progress === undefined)
    return <CompassLoading label="Loading your result…" />;

  if (!r || !data) {
    return (
      <div className={s.narrow}>
        <div className={s.notice}>
          <h1>No result yet</h1>
          <p>
            {progress && !progress.finishedAt
              ? `You are on question ${progress.qi + 1} of 50. Finish the test to see your result.`
              : "Take the career test to see your interest type, strengths and directions."}
          </p>
          <GuestClaim />
          <div className={s.btnRow}>
            <Link
              href={
                progress && !progress.finishedAt
                  ? "/career-test/take"
                  : "/career-test"
              }
              className={`${s.btn} ${s.btnMain}`}
            >
              {progress && !progress.finishedAt
                ? "Continue the test"
                : "Go to the career test"}
            </Link>
            <Link
              href="/career-test/result?sample=1"
              className={`${s.btn} ${s.btnOut}`}
            >
              See a sample result
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function retake() {
    writeProgress(null);
    router.push("/career-test");
  }

  return (
    <>
      <section
        className={`${s.wrap} ${s.result} ${s.screen}`}
        aria-labelledby="ct-result"
      >
        {sample && (
          <p className={s.sample} role="note">
            SAMPLE: example answers, not yours. Never saved.
          </p>
        )}
        {saved && (
          <p className={s.eyebrow}>Your saved result from {fmtDate(saved.createdAt)}</p>
        )}
        <p className={`${s.eyebrow} ${s.r1}`}>
          Your result · {levelLabel(data.level)}
        </p>
        <h1 id="ct-result" className={`${s.h1} ${s.r2}`}>
          You&rsquo;re <span className={s.acc}>{r.code}</span>
        </h1>
        <p className={`${s.lead} ${s.r3}`} style={{ maxWidth: 720 }}>
          {summaryText(r)}
        </p>

        <div className={s.grid2}>
          <div className={`${s.card} ${s.r3}`}>
            <h2 className={s.boxTitle}>Your interests</h2>
            {r.order.map((k) => (
              <div key={k} className={s.barRow}>
                <div className={s.barHead}>
                  <span>
                    {TYPES[k].n} <small>· {TYPES[k].d}</small>
                  </span>
                  <span>{r.interests[k]}/20</span>
                </div>
                <div className={s.barTrack} aria-hidden="true">
                  <div
                    className={s.barFill}
                    style={{
                      width: `${(r.interests[k] / 20) * 100}%`,
                      background: TYPES[k].c,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className={`${s.card} ${s.r4}`}>
            <h2 className={s.boxTitle}>Your strengths</h2>
            <ul className={s.rings}>
              {AREA_ORDER.map((a) => {
                const v = r.aptitude[a];
                const lvl = r.aptitudeLevels[a];
                return (
                  <li key={a} className={s.ring}>
                    <svg
                      viewBox="0 0 84 84"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <circle
                        cx="42"
                        cy="42"
                        r="36"
                        fill="none"
                        stroke="var(--line)"
                        strokeWidth="10"
                      />
                      <circle
                        className={s.ringArc}
                        cx="42"
                        cy="42"
                        r="36"
                        fill="none"
                        stroke={AREAS[a].c}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${(v / 5) * RING_C} ${RING_C}`}
                        transform="rotate(-90 42 42)"
                      />
                      <text
                        x="42"
                        y="48"
                        textAnchor="middle"
                        className={s.ringNum}
                        fill="var(--ink)"
                      >
                        {v}/5
                      </text>
                    </svg>
                    <div className={s.ringName}>{AREAS[a].n}</div>
                    <div
                      className={s.ringLevel}
                      style={{ color: LEVEL_COLOR[lvl] }}
                    >
                      {lvl}
                    </div>
                    <span className="sr-only">
                      {AREAS[a].n}: {v} out of 5, {lvl}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <h2 className={s.h2} style={{ marginTop: 48 }}>
          Directions to <span className={`${s.acc} ${s.acc2}`}>explore.</span>
        </h2>
        <ul className={s.dirs}>
          {r.directions.map((d) => {
            const links = directionLinks(d, available, nursingPath);
            return (
              <li
                key={d.type}
                className={`${s.card} ${s.cardLift} ${s.dir}`}
                style={{ borderTopColor: d.color }}
              >
                <p className={s.dirType} style={{ color: d.color }}>
                  {d.label}
                </p>
                <h3>{d.head}</h3>
                <ul className={s.dirItems}>
                  {d.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                {d.exams && <p className={s.dirExams}>Exams: {d.exams}</p>}
                {links.length > 0 && (
                  <ul className={s.dirLinks}>
                    {links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>{l.label} →</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <div className={`${s.btnRow} ${s.actions}`}>
          <button
            type="button"
            className={`${s.btn} ${s.btnMain}`}
            onClick={() => window.print()}
          >
            Download full report (PDF)
          </button>
          <Link
            href="/contact?reason=career-test"
            className={`${s.btn} ${s.btnOut}`}
          >
            Book a free counselling call
          </Link>
          {sample ? (
            <Link href="/career-test" className={`${s.btn} ${s.btnQuiet}`}>
              Take the test yourself
            </Link>
          ) : retakeAfter ? (
            <span className={s.status} style={{ alignSelf: "center", margin: 0 }}>
              You can retake the test after {fmtDate(retakeAfter)}.
            </span>
          ) : (
            <button
              type="button"
              className={`${s.btn} ${s.btnQuiet}`}
              onClick={retake}
            >
              Retake
            </button>
          )}
        </div>
        {/* Saving to the account: only a test just finished on this device, and only while saving is on */}
        {saveEnabled && !sample && !saved && progress && progress.finishedAt && progress.owner !== GUEST && (
          <SaveBox progress={progress} accountHasResult={accountHasResult} />
        )}
        {/* Taken without logging in: nothing is stored on our side. After signing up and logging in the student
            comes back here, confirms the result is theirs (GuestClaim), and the usual saving rules apply */}
        {!sample && !saved && progress?.finishedAt && progress.owner === GUEST && (
          <div className={`${s.card} ${s.consent}`}>
            <h2 className={s.boxTitle}>{saveEnabled ? "Keep this result" : "This result is only on this device"}</h2>
            <p className={s.muted} style={{ margin: "0 0 14px" }}>
              Your result is only in this browser and has not been sent to us. On a shared device, the next person can
              see it until someone presses &ldquo;Retake&rdquo;.
              {saveEnabled && " With a free account you can save it and see it on any device. If you are under 18, a parent or guardian must agree first."}
            </p>
            {saveEnabled && (
              <div className={s.btnRow}>
                <Link href={withReturnTo("/signup", RESULT_PATH)} className={`${s.btn} ${s.btnMain}`}>
                  Sign up free to save this result
                </Link>
                <Link href={withReturnTo("/login", RESULT_PATH)} className={`${s.btn} ${s.btnQuiet}`}>
                  I have an account
                </Link>
              </div>
            )}
          </div>
        )}

        <p className={s.small}>
          {DISCLAIMER}
        </p>
      </section>
      <Report
        r={r}
        level={data.level}
        levelText={levelLabel(data.level)}
        summary={summaryText(r)}
        sample={sample}
        available={available}
        nursingPath={nursingPath}
        siteUrl={siteUrl}
        disclaimer={DISCLAIMER}
      />
    </>
  );
}
