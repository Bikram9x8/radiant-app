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

export type SavableTest = { def: TestDef; levels: string[]; score: (a: Answers) => unknown };

export const SAVABLE: Record<string, SavableTest> = {
  [STREAM_DEF.slug]: { def: STREAM_DEF, levels: STREAM_LEVELS.map(([k]) => k), score: scoreStream },
  [PERSONALITY_DEF.slug]: { def: PERSONALITY_DEF, levels: PERSONALITY_LEVELS.map(([k]) => k), score: scorePersonality },
  [STUDY_DEF.slug]: { def: STUDY_DEF, levels: STUDY_LEVELS.map(([k]) => k), score: scoreStudy },
};
