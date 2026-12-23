"use client";

import { useCallback } from "react";
import { CLASS_BAND_LABEL, type ClassBand } from "@/lib/tests/class-tests/shared";
import {
  AREA_COLOR,
  CLASS_PERSONALITY_DATA,
  CLASS_PERSONALITY_DEFS,
  DISCLAIMER,
  classPersonalityPath,
} from "@/lib/tests/class-personality/content";
import { classSampleAnswers, scoreClassPersonality } from "@/lib/tests/class-personality/score";
import ResultFrame, { type SavedResult } from "./ResultFrame";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

// The class personality (self-discovery) result: five bars (6–30, fixed bands Shows a lot / Balanced / Shows less),
// the founder's result line for each area and band, "no area is good or bad", and the disclaimer. No overall score,
// no type, no career advice. Saving, print, retake and "Delete my saved result" come from ResultFrame.
export default function ClassPersonalityResult({
  band,
  ...props
}: {
  band: ClassBand;
  sample: boolean;
  saveEnabled: boolean;
  saved: SavedResult | null;
  preferSaved?: boolean;
  retakeAfter: string | null;
  accountHasResult: boolean | null;
}) {
  const data = CLASS_PERSONALITY_DATA[band];
  const def = CLASS_PERSONALITY_DEFS[band];
  const label = CLASS_BAND_LABEL[band];
  const sampleAnswers = useCallback(() => classSampleAnswers(data), [data]);
  return (
    <ResultFrame
      {...props}
      def={def}
      path={classPersonalityPath(band)}
      name="the personality activity"
      emptyText="Answer the 30 statements to see five sides of how you usually are."
      sampleAnswers={sampleAnswers}
      sampleLevel={band}
      counsellorReason="personality"
      showCareerTest={false}
      disclaimer={DISCLAIMER}
    >
      {(r) => {
        const result = scoreClassPersonality(data, r.answers);
        return (
          <>
            <p className={`${s.eyebrow} ${s.r1}`}>Your personality (self-discovery) result · {label}</p>
            <h1 id={`${def.slug}-result`} className={`${s.h1} ${s.r2}`}>
              Five sides of <span className={s.acc}>you</span>
            </h1>
            <p className={`${s.lead} ${s.r3}`} style={{ maxWidth: 720 }}>
              Each area runs from 6 to 30. The bands are fixed (6–14 Shows less, 15–23 Balanced, 24–30 Shows a lot). No
              area is good or bad.
            </p>
            <ul className={t.bars}>
              {result.areas.map((a) => (
                <li key={a.key} className={`${s.card} ${t.bar}`} style={{ "--accent": AREA_COLOR[a.key] } as React.CSSProperties}>
                  <div className={t.barHead}>
                    <h2>{a.name}</h2>
                    <p className={t.barScore}>
                      <b>{a.score}</b> / 30<span>{a.band}</span>
                    </p>
                  </div>
                  <div className={t.fitTrack} role="img" aria-label={`${a.name}: ${a.score} out of 30, ${a.band}`}>
                    <div className={t.fitFill} style={{ width: `${((a.score - 6) / 24) * 100}%`, minWidth: 10 }} />
                  </div>
                  <p>{a.text}</p>
                </li>
              ))}
            </ul>
          </>
        );
      }}
    </ResultFrame>
  );
}
