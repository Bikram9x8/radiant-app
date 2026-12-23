// Personality (self-discovery) for Class 5–6, 7–8 and 9–10: 30 statements each (5 areas × 6, 3 forward and 3
// reverse keyed), on the shared /tests engine. Statements, scale, area names and result lines are in ./items-*.ts,
// copied VERBATIM from data/tests/class-tests. The instructions and the disclaimer below are copied word for word from
// personality-class-*.md (the same in all three files). Original statements, not IPIP; never called an IQ test.
// Pure data: safe on server and client.
import type { Screen, TestDef } from "../engine";
import { CLASS_BAND_LABEL, CLASS_BANDS, classPath, type ClassBand } from "../class-tests/shared";
import type { AreaKey, ClassPersonalityData } from "./types";
import { ITEMS_5_6 } from "./items-5-6";
import { ITEMS_7_8 } from "./items-7-8";
import { ITEMS_9_10 } from "./items-9-10";

export const VERSION = 1;

export const CLASS_PERSONALITY_DATA: Record<ClassBand, ClassPersonalityData> = {
  "5-6": ITEMS_5_6,
  "7-8": ITEMS_7_8,
  "9-10": ITEMS_9_10,
};

export const classPersonalitySlug = (band: ClassBand) => `personality-class-${band}`;
export const classPersonalityPath = (band: ClassBand) => `${classPath(band)}/personality`;
export const classPersonalityTitle = (band: ClassBand) => `Personality (self-discovery): ${CLASS_BAND_LABEL[band]}`;

/** Item id of item n (1-based, as in the JSON): "q1" … "q30" */
export const itemId = (n: number) => `q${n}`;

export const INSTRUCTIONS =
  "Read each sentence and choose how much it is like you. There are no right or wrong answers. Answer how you usually are, not how you wish to be.";

export const DISCLAIMER =
  "This is a self-discovery activity, not a diagnosis or a test of ability. Personalities grow and change, especially at your age. Talk about your results with a parent, teacher or counsellor.";

/** Area colours on the result bars (the same colours as the IPIP test's factors) */
export const AREA_COLOR: Record<AreaKey, string> = {
  E: "#B45309",
  A: "#0E766D",
  C: "#2563A8",
  S: "#475569",
  O: "#9D3A6E",
};

function makeDef(band: ClassBand): TestDef {
  const data = CLASS_PERSONALITY_DATA[band];
  const screens: Screen[] = data.items.map((it) => ({ kind: "scale", id: itemId(it.n), part: 0, text: it.text, scale: data.scale }));
  return {
    slug: classPersonalitySlug(band),
    version: VERSION,
    title: classPersonalityTitle(band),
    parts: [{ title: "How you usually are", prompt: "How much is this like you?" }],
    screens,
  };
}

export const CLASS_PERSONALITY_DEFS: Record<ClassBand, TestDef> = Object.fromEntries(
  CLASS_BANDS.map((b) => [b, makeDef(b)]),
) as Record<ClassBand, TestDef>;
