// The shape of a class personality test's data (data/tests/class-tests/personality-class-*.json). Pure types.

/** Friendly & Outgoing (E), Kind & Caring (A), Organised & Hard-working (C), Calm & Steady (S), Curious & Creative (O) */
export type AreaKey = "E" | "A" | "C" | "S" | "O";

export type ClassPersonalityData = {
  /** Answer labels, 1 to 5 (stored 0–4) */
  scale: string[];
  /** Area names, in the order shown */
  traits: Record<AreaKey, string>;
  items: { n: number; text: string; trait: AreaKey; key: "+" | "-" }[];
  /** Per area: [Shows a lot, Balanced, Shows less] */
  results: Record<AreaKey, [string, string, string]>;
};
