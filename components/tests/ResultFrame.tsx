"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import HoldToDelete from "@/components/HoldToDelete";
import CompassLoading from "@/components/brand/CompassSpinner";
import type { Answers, TestDef } from "@/lib/tests/engine";
import { useTestProgress, writeProgress } from "@/lib/tests/progress";
import { deleteMyTestResults } from "@/lib/tests/actions";
import SaveBox from "./SaveBox";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

export type SavedResult = { answers: Answers; level: string | null; createdAt: string };
export type ResultData = { answers: Answers; level: string | null; from: "sample" | "device" | "saved" };

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

// The frame shared by the result pages of the /tests tests (personality, study habits): where the answers come from
// (the fixed sample answers with ?sample=1, a saved result opened from the dashboard, the answers on this device,
// else the latest saved result), "No result yet", the buttons (print, counsellor, retake), saving to the account
// and "Hold to delete" for the saved result. The test's own result is drawn by `children(data)`.
export default function ResultFrame({
  def,
  path,
  name,
  sample: isSample,
  emptyText,
  sampleAnswers,
  sampleLevel,
  counsellorReason,
  showCareerTest,
  saveEnabled,
  saved,
  preferSaved = false,
  retakeAfter,
  accountHasResult,
  disclaimer,
  children,
}: {
  def: TestDef;
  path: string;
  /** ?sample=1: the fixed sample answers, labelled SAMPLE, never saved */
  sample: boolean;
  /** e.g. "the personality test" */
  name: string;
  emptyText: string;
  sampleAnswers: () => Answers;
  sampleLevel: string;
  counsellorReason: string;
  showCareerTest: boolean;
  saveEnabled: boolean;
  saved: SavedResult | null;
  /** Show the saved result even when this device has one (opened from the dashboard) */
  preferSaved?: boolean;
  retakeAfter: string | null;
  accountHasResult: boolean | null;
  disclaimer: ReactNode;
  children: (data: ResultData) => ReactNode;
}) {
  const router = useRouter();
  const progress = useTestProgress(def);
  const [deleted, setDeleted] = useState(false);
  const local = progress && progress.finishedAt ? progress : null;
  const data = useMemo<ResultData | null>(() => {
    if (isSample) return { answers: sampleAnswers(), level: sampleLevel, from: "sample" };
    if (preferSaved && saved && !deleted) return { answers: saved.answers, level: saved.level, from: "saved" };
    if (local) return { answers: local.answers, level: local.level, from: "device" };
    if (saved && !deleted) return { answers: saved.answers, level: saved.level, from: "saved" };
    return null;
  }, [isSample, preferSaved, local, saved, deleted, sampleAnswers, sampleLevel]);

  if (!isSample && !(preferSaved && saved) && progress === undefined)
    return <CompassLoading label="Loading your result…" />;

  if (!data) {
    const inProgress = progress && !progress.finishedAt;
    return (
      <div className={s.narrow}>
        <div className={s.notice}>
          <h1>No result yet</h1>
          <p>
            {inProgress
              ? `You are on question ${progress.si + 1} of ${def.screens.length}. Finish the test to see your result.`
              : emptyText}
          </p>
          <div className={s.btnRow}>
            <Link href={inProgress ? `${path}/take` : path} className={`${s.btn} ${s.btnMain}`}>
              {inProgress ? "Continue the test" : `Go to ${name}`}
            </Link>
            <Link href={`${path}/result?sample=1`} className={`${s.btn} ${s.btnOut}`}>
              See a sample result
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function retake() {
    writeProgress(def, null);
    router.push(path);
  }

  async function removeSaved() {
    await deleteMyTestResults(def.slug);
    setDeleted(true);
    router.refresh();
  }

  return (
    <section className={`${s.wrap} ${s.result}`} aria-labelledby={`${def.slug}-result`}>
      {/* While printing: only this result, no site menu or footer */}
      <style>{"@media print { body header, body footer { display: none !important; } }"}</style>
      {isSample && (
        <p className={s.sample} role="note">
          SAMPLE: example answers, not yours. Never saved.
        </p>
      )}
      {data.from === "saved" && saved && <p className={s.eyebrow}>Your saved result from {fmtDate(saved.createdAt)}</p>}

      {children(data)}

      <div className={`${s.btnRow} ${s.actions} ${t.noPrint}`}>
        <button type="button" className={`${s.btn} ${s.btnMain}`} onClick={() => window.print()}>
          Print or save as PDF
        </button>
        {showCareerTest && (
          <Link href="/career-test" className={`${s.btn} ${s.btnOut}`}>
            Take the full career test
          </Link>
        )}
        <Link href={`/contact?reason=${counsellorReason}`} className={`${s.btn} ${s.btnOut}`}>
          Talk to a counsellor
        </Link>
        {isSample ? (
          <Link href={path} className={`${s.btn} ${s.btnQuiet}`}>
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
        {saveEnabled && !isSample && local && data.from === "device" && (
          <SaveBox def={def} progress={local} accountHasResult={accountHasResult} />
        )}
        {saveEnabled && !isSample && accountHasResult && !deleted && (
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

      <p className={s.small}>{disclaimer}</p>
    </section>
  );
}

