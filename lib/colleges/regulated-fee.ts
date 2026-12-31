// Punjab B.Sc. Nursing tuition set by the Punjab Government and printed in the BFUHS PPMET-2026 prospectus
// (page 40). The college does not publish it, so wherever such a fee shows, the page must say whose rate it is
// and that it is provisional. A fee is one of these when its source is that prospectus: nothing extra is stored.
import type { CourseView } from "./types";

export const PUNJAB_FEE_URL = "https://admission.bfuhsonline.ac.in/nursing26online/Prospectus.pdf";

/** Short label beside the amount (the fee year already says "provisional") */
export const PUNJAB_FEE_TAG = "Punjab Government rate";

/** The full note, on every page that shows such a fee in a table */
export const PUNJAB_FEE_NOTE =
  "Tuition per year, Punjab Government rate for session 2025, for seats filled through BFUHS counselling (PPMET). Provisional: may change for 2026. NRI fees differ; the prospectus does not give a separate management-quota fee.";

export const isPunjabRate = (k: Pick<CourseView, "feePerYearInr" | "src">) =>
  !!k.feePerYearInr && k.src.fee?.url === PUNJAB_FEE_URL;
