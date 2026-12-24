// The tests that can be saved to an account, by slug: their definition, class levels and scoring. The server uses it
// to check and score answers before saving; nothing the browser sends besides the answers is trusted.
// Pure: safe on server and client.
import type { Answers, TestDef } from "./engine";
import { STREAM_DEF, STREAM_LEVELS } from "./stream-selector/content";
import { scoreStream } from "./stream-selector/score";
import { PERSONALITY_DEF, PERSONALITY_LEVELS } from "./personality/content";
import { scorePersonality } from "./personality/score";
import { STUDY_DEF, STUDY_LEVELS } from "./study-habits/content";
import { scoreStudy } from "./study-habits/score";
import { CLASS_BANDS, CLASS_TEST_MAX_AGE, CLASS_TEST_MIN_AGE } from "./class-tests/shared";
import { CLASS_PERSONALITY_DATA, CLASS_PERSONALITY_DEFS } from "./class-personality/content";
import { scoreClassPersonality } from "./class-personality/score";

export type SavableTest = {
  def: TestDef;
  levels: string[];
  score: (a: Answers) => unknown;
  /** A class test (Class 5–10): ages 9–16, a parent's consent always needed (lib/tests/parent-consent.ts) */
  classTest?: { minAge: number; maxAge: number };
};

export const SAVABLE: Record<string, SavableTest> = {
  [STREAM_DEF.slug]: { def: STREAM_DEF, levels: STREAM_LEVELS.map(([k]) => k), score: scoreStream },
  [PERSONALITY_DEF.slug]: { def: PERSONALITY_DEF, levels: PERSONALITY_LEVELS.map(([k]) => k), score: scorePersonality },
  [STUDY_DEF.slug]: { def: STUDY_DEF, levels: STUDY_LEVELS.map(([k]) => k), score: scoreStudy },
  // Personality (self-discovery) for Class 5–6, 7–8 and 9–10; the level is the class group
  ...Object.fromEntries(
    CLASS_BANDS.map((band) => [
      CLASS_PERSONALITY_DEFS[band].slug,
      {
        def: CLASS_PERSONALITY_DEFS[band],
        levels: [band],
        score: (a: Answers) => scoreClassPersonality(CLASS_PERSONALITY_DATA[band], a),
        classTest: { minAge: CLASS_TEST_MIN_AGE, maxAge: CLASS_TEST_MAX_AGE },
      } satisfies SavableTest,
    ]),
  ),
};
