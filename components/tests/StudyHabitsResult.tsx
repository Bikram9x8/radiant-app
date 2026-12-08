"use client";

import Link from "next/link";
import {
  AREA_COLORS,
  DISCLAIMER,
  MIX,
  PREFS_TITLE,
  SAFETY_TEXT,
  STUDY_DEF,
  STUDY_LEVELS,
  STUDY_PATH,
  prefLine,
} from "@/lib/tests/study-habits/content";
import { sampleAnswers, scoreStudy } from "@/lib/tests/study-habits/score";
import ResultFrame, { type SavedResult } from "./ResultFrame";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

const levelLabel = (level: string | null) => STUDY_LEVELS.find(([k]) => k === level)?.[1] ?? null;

// The study habits result: the overall study habits score, five habit bars (% with band and one practical tip for
// the student's band), the three preference bars ("You like a mix" or the top preference, always with the advice to
// mix methods), the gentle safety box with the counselling button, and the disclaimer.
export default function StudyHabitsResult(props: {
  sample: boolean;
  showCareerTest: boolean;
  saveEnabled: boolean;
  saved: SavedResult | null;
  preferSaved?: boolean;
  retakeAfter: string | null;
  accountHasResult: boolean | null;
}) {
  return (
    <ResultFrame
      {...props}
      def={STUDY_DEF}
      path={STUDY_PATH}
      name="the study habits test"
      emptyText="Take the study habits test to see how you study, with one practical tip for each habit."
      sampleAnswers={sampleAnswers}
      sampleLevel="9-10"
      counsellorReason="study-habits"
      disclaimer={DISCLAIMER}
    >
      {(data) => {
        const r = scoreStudy(data.answers);
        const level = levelLabel(data.level);
        return (
          <>
            <p className={`${s.eyebrow} ${s.r1}`}>Your study habits result{level ? ` · ${level}` : ""}</p>
            <h1 id={`${STUDY_DEF.slug}-result`} className={`${s.h1} ${s.r2}`}>
              How you study, <span className={s.acc}>and how to study smarter</span>
            </h1>
            <p className={`${t.headline} ${s.r3}`}>
              <b>{r.overall}%</b>
              <span>Study habits score: the average of your five habit areas.</span>
            </p>

            {r.safety && (
              <div className={t.safety} role="note">
                <p>{SAFETY_TEXT}</p>
                <Link href="/contact?reason=study-habits" className={`${s.btn} ${s.btnMain} ${t.noPrint}`}>
                  Talk to a counsellor
                </Link>
              </div>
            )}

            <ul className={t.bars}>
              {r.areas.map((x) => (
                <li key={x.key} className={`${s.card} ${t.bar}`} style={{ "--accent": AREA_COLORS[x.key] } as React.CSSProperties}>
                  <div className={t.barHead}>
                    <h2>{x.key}</h2>
                    <p className={t.barScore}>
                      <b>{x.pct}%</b>
                      <span>{x.band}</span>
                    </p>
                  </div>
                  <div className={t.fitTrack} role="img" aria-label={`${x.key}: ${x.pct}%, ${x.band}`}>
                    <div className={t.fitFill} style={{ width: `${x.pct}%`, minWidth: x.pct ? undefined : 4 }} />
                  </div>
                  <p className={t.tip}>
                    <b>Tip:</b>
                    {x.tip}
                  </p>
                </li>
              ))}
            </ul>

            <div className={s.card} style={{ marginTop: 22 }}>
              <h2 className={s.boxTitle}>{PREFS_TITLE}</h2>
              <ul className={t.prefs}>
                {r.prefs.map((p) => (
                  <li key={p.key}>
                    <span>{p.key}</span>
                    <span className={t.fitTrack} role="img" aria-label={`${p.key}: ${p.score} out of 8`}>
                      <span className={t.fitFill} style={{ display: "block", width: `${(p.score / 8) * 100}%` }} />
                    </span>
                    <span>{p.score}/8</span>
                  </li>
                ))}
              </ul>
              <p style={{ margin: 0 }}>
                {r.topPref ? (
                  prefLine(r.topPref)
                ) : (
                  <>
                    <b>{MIX}.</b> Mixing methods works best: research shows that combining pictures, words and practice
                    works better than sticking to one style.
                  </>
                )}
              </p>
            </div>
          </>
        );
      }}
    </ResultFrame>
  );
}
