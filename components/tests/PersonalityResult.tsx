"use client";

import Link from "next/link";
import {
  CAREER_TIPS,
  CREDIT,
  DISCLAIMER,
  FACTORS,
  ONE_INPUT,
  PERSONALITY_DEF,
  PERSONALITY_LEVELS,
  PERSONALITY_PATH,
  RESULT_TEXT,
  SAFETY_LINE,
} from "@/lib/tests/personality/content";
import { sampleAnswers, scorePersonality } from "@/lib/tests/personality/score";
import ResultFrame, { type SavedResult } from "./ResultFrame";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

const levelLabel = (level: string | null) => PERSONALITY_LEVELS.find(([k]) => k === level)?.[1] ?? null;

// The personality result: five bars (10–50, fixed bands), one line per factor for its band, the gentle line with the
// counselling button when Emotional Stability is Lower, "How this can help you choose" for each Higher factor, the
// "one input" line, the IPIP credit and the disclaimer. No overall score, no type.
export default function PersonalityResult(props: {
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
      def={PERSONALITY_DEF}
      path={PERSONALITY_PATH}
      name="the personality test"
      emptyText="Take the personality test to see five sides of your personality."
      sampleAnswers={sampleAnswers}
      sampleLevel="11-12"
      counsellorReason="personality"
      disclaimer={
        <>
          {DISCLAIMER}
          <span className={t.credit} style={{ display: "block" }}>
            {CREDIT}
          </span>
        </>
      }
    >
      {(data) => {
        const r = scorePersonality(data.answers);
        const level = levelLabel(data.level);
        const higher = r.factors.filter((f) => f.band === "Higher");
        const esLower = r.factors.some((f) => f.key === "S" && f.band === "Lower");
        return (
          <>
            <p className={`${s.eyebrow} ${s.r1}`}>Your personality result{level ? ` · ${level}` : ""}</p>
            <h1 id={`${PERSONALITY_DEF.slug}-result`} className={`${s.h1} ${s.r2}`}>
              Five sides of <span className={s.acc}>your personality</span>
            </h1>
            <p className={`${s.lead} ${s.r3}`} style={{ maxWidth: 720 }}>
              Each score runs from 10 to 50. The bands are fixed (10–23 Lower, 24–36 Middle, 37–50 Higher): there are no
              comparisons with other students yet. No band is better than another.
            </p>

            <ul className={t.bars}>
              {r.factors.map((f) => {
                const fc = FACTORS[f.key];
                return (
                  <li key={f.key} className={`${s.card} ${t.bar}`} style={{ "--accent": fc.color } as React.CSSProperties}>
                    <div className={t.barHead}>
                      <h2>
                        {fc.label}
                        <small>{fc.name}</small>
                      </h2>
                      <p className={t.barScore}>
                        <b>{f.score}</b> / 50<span>{f.band}</span>
                      </p>
                    </div>
                    <div
                      className={t.fitTrack}
                      role="img"
                      aria-label={`${fc.label}: ${f.score} out of 50, ${f.band}`}
                    >
                      <div className={t.fitFill} style={{ width: `${((f.score - 10) / 40) * 100}%`, minWidth: 10 }} />
                    </div>
                    <p>{RESULT_TEXT[f.key][f.band]}</p>
                  </li>
                );
              })}
            </ul>

            {esLower && (
              <div className={t.safety} role="note">
                <p>{SAFETY_LINE}.</p>
                <Link href="/contact?reason=personality" className={`${s.btn} ${s.btnMain} ${t.noPrint}`}>
                  Talk to a counsellor
                </Link>
              </div>
            )}

            {higher.length > 0 && (
              <div className={s.card} style={{ marginTop: 22 }}>
                <h2 className={s.boxTitle}>How this can help you choose</h2>
                <ul className={t.opens}>
                  {higher.map((f) => (
                    <li key={f.key}>
                      <b>{FACTORS[f.key].label}:</b> {CAREER_TIPS[f.key]}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className={t.echo}>{ONE_INPUT}</p>
          </>
        );
      }}
    </ResultFrame>
  );
}
