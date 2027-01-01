// What the /colleges list shows, kept in its URL: search, filters, order, how many are shown and the colleges
// picked to compare. So Back, a reload and a shared link all give the same list. Pure functions.
import { parseCompare } from "./compare";
import { QUERY_MAX, type Sort } from "./finder";

export const FILTER_KEYS = ["state", "type", "stream", "level", "course", "exam"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type Filters = Record<FilterKey, string>;
export const NO_FILTERS: Filters = { state: "", type: "", stream: "", level: "", course: "", exam: "" };

/** Colleges shown at first, and added by each "Show more" */
export const PAGE = 20;

export type ListState = { filters: Filters; q: string; sort: Sort; limit: number; compare: string[] };

/** Reads the list's state from the URL. Values that no college has (valid says so) are ignored. */
export function readList(
  params: { get(name: string): string | null },
  valid: { filter: (key: FilterKey, value: string) => boolean; college: (slug: string) => boolean },
): ListState {
  const filters = { ...NO_FILTERS };
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value && valid.filter(key, value)) filters[key] = value;
  }
  const show = Number(params.get("show"));
  return {
    filters,
    q: (params.get("q") ?? "").trim().slice(0, QUERY_MAX),
    sort: params.get("sort") === "fee" ? "fee" : "name",
    limit: Number.isInteger(show) && show > PAGE && show % PAGE === 0 ? show : PAGE,
    compare: parseCompare(params.get("compare") ?? "").filter(valid.college),
  };
}

/** The same URL query with the list's state written in; defaults are left out, other parameters are kept */
export function writeList(search: string, s: ListState): string {
  const params = new URLSearchParams(search);
  const put = (name: string, value: string) => (value ? params.set(name, value) : params.delete(name));
  for (const key of FILTER_KEYS) put(key, s.filters[key]);
  put("q", s.q.trim());
  put("sort", s.sort === "name" ? "" : s.sort);
  put("show", s.limit > PAGE ? String(s.limit) : "");
  put("compare", s.compare.join(","));
  const out = params.toString();
  return out ? `?${out}` : "";
}
