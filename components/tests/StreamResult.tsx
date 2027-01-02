"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import HoldToDelete from "@/components/HoldToDelete";
import CompassLoading from "@/components/brand/CompassSpinner";
import {
  DISCLAIMER,
  P2_LINES,
  STREAM_DEF,
  STREAM_LEVELS,
  STREAM_PATH,
  STREAMS,
} from "@/lib/tests/stream-selector/content";
import { likedText, openings, sampleAnswers, scoreStream, type Available } from "@/lib/tests/stream-selector/score";
import { useTestProgress, writeProgress } from "@/lib/tests/progress";
import { deleteMyTestResults } from "@/lib/tests/actions";
import type { Answers } from "@/lib/tests/engine";
import SaveBox from "./SaveBox";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

export type SavedStream = { answers: Answers; level: string | null; createdAt: string };

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const levelLabel = (level: string | null) => STREAM_LEVELS.find(([k]) => k === level)?.[1] ?? null;

// The stream selector result: the four streams ranked by fit, each with its label, the activities the student liked,
// reality notes and "What this stream opens" (links only to pages that exist), the practical answers echoed back,
// the next steps and the disclaimer. Worked out in the browser from the answers on this device, the fixed sample
// answers (?sample=1) or the saved result. "Print / save as PDF" prints this page without the site menu and footer.
export default function StreamResult({
  sample,
  available,
  nursingPath,
  showCareerTest,
  saveEnabled = false,
  saved = null,
  preferSaved = false,
  retakeAfter = null,
  accountHasResult = null,
}: {
  sample: boolean;
  available: Available;
  nursingPath: string;
  showCareerTest: boolean;
  /** Saving to the account is switched on (TESTS_SAVE) */
  saveEnabled?: boolean;
  /** The student's latest saved result, shown when this device has none */
  saved?: SavedStream | null;
  /** Show the saved result even when this device has one (opened from the dashboard) */
  preferSaved?: boolean;
  /** While a saved result is less than 30 days old: when a new one can be saved */
  retakeAfter?: string | null;
  /** Whether the account holds a saved result (null = unknown) */
  accountHasResult?: boolean | null;
}) {
  const router = useRouter();
  const progress = useTestProgress(STREAM_DEF);
  const [deleted, setDeleted] = useState(false);

  const local = progress && progress.finishedAt ? progress : null;
  const data = useMemo<{ answers: Answers; level: string | null; from: "sample" | "device" | "saved" } | null>(() => {
    if (sample) return { answers: sampleAnswers(), level: "10", from: "sample" };
    if (preferSaved && saved && !deleted) return { answers: saved.answers, level: saved.level, from: "saved" };
    if (local) return { answers: local.answers, level: local.level, from: "device" };
    if (saved && !deleted) return { answers: saved.answers, level: saved.level, from: "saved" };
    return null;
  }, [sample, preferSaved, local, saved, deleted]);
  const r = useMemo(() => (data ? scoreStream(data.answers) : null), [data]);

  if (!sample && !(preferSaved && saved) && progress === undefined) return <CompassLoading label="Loading your result…" />;

  if (!r || !data) {
    const inProgress = progress && !progress.finishedAt;
    return (
      <div className={s.narrow}>
        <div className={s.notice}>
          <h1>No result yet</h1>
          <p>
            {inProgress
              ? `You are on question ${progress.si + 1} of ${STREAM_DEF.screens.length}. Finish the test to see your result.`
              : "Take the stream selector to see the four streams ranked by how well they fit you."}
          </p>
          <div className={s.btnRow}>
            <Link href={inProgress ? `${STREAM_PATH}/take` : STREAM_PATH} className={`${s.btn} ${s.btnMain}`}>
              {inProgress ? "Continue the test" : "Go to the stream selector"}
            </Link>
            <Link href={`${STREAM_PATH}/result?sample=1`} className={`${s.btn} ${s.btnOut}`}>
              See a sample result
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function retake() {
    writeProgress(STREAM_DEF, null);
    router.push(STREAM_PATH);
  }

  async function removeSaved() {
    await deleteMyTestResults(STREAM_DEF.slug);
    setDeleted(true);
    router.refresh();
  }

  const best = r.ranked[0];
  const level = levelLabel(data.level);

  return (
    <section className={`${s.wrap} ${s.result}`} aria-labelledby="ss-result">
      {/* While printing: only this result, no site menu or footer */}
      <style>{"@media print { body header, body footer { display: none !important; } }"}</style>
      {sample && (
        <p className={s.sample} role="note">
          SAMPLE: example answers, not yours. Never saved.
        </p>
      )}
      {data.from === "saved" && saved && <p className={s.eyebrow}>Your saved result from {fmtDate(saved.createdAt)}</p>}
      <p className={`${s.eyebrow} ${s.r1}`}>Your stream selector result{level ? ` · ${level}` : ""}</p>
      <h1 id="ss-result" className={`${s.h1} ${s.r2}`}>
        Your best fit: <span className={s.acc}>{STREAMS[best.key].name}</span>
      </h1>
      <p className={`${s.lead} ${s.r3}`} style={{ maxWidth: 720 }}>
        The four Class 11 streams, ranked by how well they fit your answers about subjects and activities. No stream is
        closed to you: this is a guide, not a rule.
      </p>
      {r.spreadNote && <p className={`${t.note} ${t.spread}`}>{r.spreadNote}</p>}

      <ol className={t.streams}>
        {r.ranked.map((x, i) => {
          const st = STREAMS[x.key];
          const liked = likedText(x.liked);
          const opens = openings(x.key, available, nursingPath);
          return (
            <li key={x.key} className={`${s.card} ${t.stream}`} style={{ "--accent": st.color } as React.CSSProperties}>
              <p className={t.rank}>#{i + 1}</p>
              <h2 className={s.boxTitle} style={{ margin: 0 }}>
                {st.name}
              </h2>
              <p className={t.subjects}>{st.subjects}</p>
              <p className={t.fit}>
                <b>{x.fit}%</b>
                <span style={{ color: st.color }}>{x.label}</span>
              </p>
              <div className={t.fitTrack} aria-hidden="true">
                <div className={t.fitFill} style={{ width: `${x.fit}%` }} />
              </div>
              {liked && <p>{liked}</p>}
              {x.notes.map((n) => (
                <p key={n} className={t.note}>
                  {n}
                </p>
              ))}
              <p className={t.opensTitle}>What this stream opens</p>
              <ul className={t.opens}>
                {opens.map((o) => (
                  <li key={o.text}>
                    {o.text}
                    {o.href && (
                      <>
                        {" · "}
                        <Link href={o.href}>{o.linkLabel} →</Link>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <p className={t.echo}>
        {r.mattersIndex === P2_LINES.length - 1 ? (
          <>You said you are <b>not sure yet</b> what matters most — </>
        ) : (
          <>
            You said <b>{r.matters.toLowerCase()}</b> matters most —{" "}
          </>
        )}
        {P2_LINES[r.mattersIndex]}
      </p>
      <p className={s.muted} style={{ marginTop: 8 }}>
        Ready to take Maths in Class 11 and 12: <b>{r.maths}</b>.
      </p>

      <div className={`${s.btnRow} ${s.actions} ${t.noPrint}`}>
        <button type="button" className={`${s.btn} ${s.btnMain}`} onClick={() => window.print()}>
          Print or save as PDF
        </button>
        {showCareerTest && (
          <Link href="/career-test" className={`${s.btn} ${s.btnOut}`}>
            Take the full career test
          </Link>
        )}
        <Link href="/contact?reason=stream-selector" className={`${s.btn} ${s.btnOut}`}>
          Talk to a counsellor
        </Link>
        {sample ? (
          <Link href={STREAM_PATH} className={`${s.btn} ${s.btnQuiet}`}>
            Take the test yourself
          </Link>
        ) : retakeAfter && data.from !== "device" ? (
          <span className={s.status} style={{ alignSelf: "center", margin: 0 }}>
            You can save a new result after {fmtDate(retakeAfter)}.
          </span>
        ) : (
          <button type="button" className={`${s.btn} ${s.btnQuiet}`} onClick={retake}>
            Retake
          </button>
        )}
      </div>

      {/* Saving to the account: only a test just finished on this device, and only while saving is on */}
      <div className={t.noPrint}>
        {saveEnabled && !sample && local && data.from === "device" && <SaveBox def={STREAM_DEF} progress={local} accountHasResult={accountHasResult} />}
        {saveEnabled && !sample && accountHasResult && !deleted && (
          <p className={s.status}>
            Only you can see your saved result.{" "}
            <HoldToDelete
              name="your saved result"
              onDelete={removeSaved}
              className={`${s.btn} ${s.btnQuiet}`}
              confirmClassName={`${s.btn} ${s.btnMain}`}
            />
          </p>
        )}
      </div>

      <p className={s.small}>{DISCLAIMER}</p>
    </section>
  );
}
