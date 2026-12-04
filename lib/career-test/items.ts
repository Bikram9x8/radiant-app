// Part A interest items per class group: our own wording, one list of 30 for each group. All three lists use
// the same repeating type order (R, I, A, S, E, C), 5 items per type, so scoring works the same way for every
// group. Part B (aptitude, QB in data.ts) is the same for all groups.
// Pure data: safe on server and client.
import { QB, type LevelKey, type TypeKey } from "./data";
import { QA_9_10 } from "./items-9-10";
import { QA_11_12 } from "./items-11-12";
import { QA_GRAD } from "./items-grad";

export const INTEREST_ITEMS: Record<LevelKey, [string, TypeKey][]> = {
  "9-10": QA_9_10,
  "11-12": QA_11_12,
  grad: QA_GRAD,
};

/** Number of Part A questions (30 for every group) */
export const PART_A = 30;

/** 30 interest items + 20 aptitude questions */
export const TOTAL_QUESTIONS = PART_A + QB.length;

/** The Part A items for a class group */
export function interestItems(level: LevelKey): [string, TypeKey][] {
  return INTEREST_ITEMS[level];
}
