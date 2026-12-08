// The tests that can be saved to an account, by slug: their definition, class levels and scoring. The server uses it
// to check and score answers before saving; nothing the browser sends besides the answers is trusted.
// Pure: safe on server and client.
import type { Answers, TestDef } from "./engine";
import { STREAM_DEF, STREAM_LEVELS } from "./stream-selector/content";
import { scoreStream } from "./stream-selector/score";

export type SavableTest = { def: TestDef; levels: string[]; score: (a: Answers) => unknown };

export const SAVABLE: Record<string, SavableTest> = {
  [STREAM_DEF.slug]: { def: STREAM_DEF, levels: STREAM_LEVELS.map(([k]) => k), score: scoreStream },
};
