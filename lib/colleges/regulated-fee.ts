// B.Sc. Nursing fees that need more words than "Fee per year": whose rate it is, which seats it is for, whether it is
// provisional. Nothing extra is stored: a fee is one of these when its source is the document named here.
//  - Punjab: tuition set by the Punjab Government, printed in the BFUHS PPMET-2026 prospectus (page 40)
//  - Haryana: tuition set by the Haryana Government, in its Gazette of 11 Sept 2026, No. 16/04/2024-6HBIV, Annexure V
//    (government colleges) and VI (private colleges). UHSR's notices of 16 and 26 Sept 2026 call it "provisional".
//  - MM Mullana: its fee sheet gives a different fee for each year, so the amount is labelled in the sheet's own words
import type { CollegeView, CourseView } from "./types";

export const PUNJAB_FEE_URL = "https://admission.bfuhsonline.ac.in/nursing26online/Prospectus.pdf";
export const HARYANA_FEE_URL = "https://uhsrcetadmissions.in/Images/Notifications/2.PDF";
export const MM_MULLANA_FEE_URL = "https://web.mm-edu.in/uploads/pdf_mullana/L1_67789_161932.pdf?8585=";

export type StateRate = {
  state: string;
  /** Short label beside the amount (the fee year already says "provisional") */
  tag: string;
  /** The full note, on every page that shows such a fee in a table */
  note: string;
  /** What is charged on top (college page) */
  extra: string;
  sourceName: string;
  /** Where in the source the fee is printed */
  page: (type: string | null) => string;
  /** The B.Sc. Nursing page's sentences; amounts = "₹51,000 a year at government colleges and …" */
  about: (amounts: string) => string;
};

const STATE_RATES: Record<string, StateRate> = {
  [PUNJAB_FEE_URL]: {
    state: "Punjab",
    tag: "Punjab Government rate",
    note: "Tuition per year, Punjab Government rate for session 2025, for seats filled through BFUHS counselling (PPMET). Provisional: may change for 2026. NRI fees differ; the prospectus does not give a separate management-quota fee.",
    extra: "University registration, hostel and transport are charged separately.",
    sourceName: "BFUHS PPMET-2026 prospectus (PDF)",
    page: () => "page 40",
    about: (amounts) =>
      `Punjab Government tuition is ${amounts}, for seats filled through BFUHS counselling (PPMET). This is the session 2025 rate and is provisional: the BFUHS PPMET-2026 prospectus says the 2026 notification is still to come. NRI fees differ; the prospectus does not give a separate management-quota fee.`,
  },
  [HARYANA_FEE_URL]: {
    state: "Haryana",
    tag: "Haryana Government rate",
    note: "Tuition per year, Haryana Government rate for session 2026-27, for government and private colleges affiliated to Pt. B.D. Sharma UHS Rohtak. Provisional: may change. At private colleges it includes development charges and rises 5% a year; 50% of their seats are State Quota and 50% Management Category. NRI fees differ; the Gazette does not give a separate management-quota fee.",
    extra: "Other college funds, university charges and hostel are charged separately.",
    sourceName: "Haryana Government Gazette, 11 Sept 2026 (PDF)",
    page: (type) => (type?.trim().toLowerCase() === "government" ? "page 2458" : "page 2460"),
    about: (amounts) =>
      `Haryana Government tuition is ${amounts}, for colleges affiliated to Pt. B.D. Sharma UHS Rohtak. This is the session 2026-27 rate and is provisional. NRI fees differ; the Gazette does not give a separate management-quota fee.`,
  },
};

type FeeFields = Pick<CourseView, "feePerYearInr" | "src">;

/** The state government rate this fee is, or null when the college publishes the fee itself */
export const stateRate = (k: FeeFields): StateRate | null =>
  (k.feePerYearInr && k.src.fee && STATE_RATES[k.src.fee.url]) || null;

/** The state rates shown by these colleges, each once, in the order above */
export const stateRatesOf = (colleges: Pick<CollegeView, "courses">[]): StateRate[] =>
  Object.values(STATE_RATES).filter((r) => colleges.some((c) => c.courses.some((k) => stateRate(k) === r)));

/** The name of a state rate's source document */
export const rateSourceName = (url: string): string | null => STATE_RATES[url]?.sourceName ?? null;

const isMmMullana = (k: FeeFields) => !!k.feePerYearInr && k.src.fee?.url === MM_MULLANA_FEE_URL;

/** How the stored yearly amount is labelled */
export function yearFeeLabel(k: FeeFields): string {
  if (isMmMullana(k)) return "Fee for 1st Year";
  return stateRate(k) ? "Tuition per year" : "Fee per year";
}

/** The same, after an amount in the finders: "₹45,000 per year" */
export const yearFeeUnit = (k: FeeFields): string => (isMmMullana(k) ? "for 1st Year" : "per year");

/** What the college's own fee document says about the amount, word for word */
export const ownFeeNote = (k: FeeFields): string | null =>
  isMmMullana(k)
    ? "“Tuition fee increases @ 7% per annum.” “Hostel and Transport charges shall be extra as per MM(DU) norms notified from time to time.”"
    : null;
