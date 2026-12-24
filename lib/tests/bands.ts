// Score bands for practice tests (aptitude practice, the class tests). Pure: safe on server and client.

/** A score band: the lowest score of the band, out of `outOf` questions, and its label */
export type Band = { min: number; label: string };

/**
 * The band for a score. Bands are set for `outOf` questions (aptitude practice: 10, e.g. 8–10 Strong; class tests:
 * 30, e.g. 24–30 Strong). A test of exactly that size uses the score as it is; other totals are scaled first.
 */
export function bandFor(bands: Band[], score: number, total: number, outOf = 10): string {
  const scaled = total === outOf ? score : Math.round((score / total) * outOf);
  return (bands.find((b) => scaled >= b.min) ?? bands[bands.length - 1]).label;
}
