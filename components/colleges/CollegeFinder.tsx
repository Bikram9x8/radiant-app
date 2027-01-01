"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { IconAdjustmentsHorizontal, IconSearch, IconX } from "@tabler/icons-react";
import { COMPARE_MAX, COMPARE_MIN, comparePath } from "@/lib/colleges/compare";
import type { ListCollege } from "@/lib/colleges/list-view";
import { COURSES_SOON, place } from "@/lib/colleges/format";
import { examSlug } from "@/lib/colleges/exams";
import { lowestFee, matchesName, QUERY_MAX, sortRows } from "@/lib/colleges/finder";
import { NO_FILTERS, PAGE, readList, writeList, type FilterKey, type ListState } from "@/lib/colleges/list-url";
import { PUNJAB_FEE_TAG } from "@/lib/colleges/regulated-fee";
import SourcesBox from "./SourcesBox";
import s from "./colleges.module.css";

const ANY = "";
const FILTERS: { key: FilterKey; label: string; all: string }[] = [
  { key: "state", label: "State", all: "All states" },
  { key: "type", label: "College type", all: "All types" },
  { key: "stream", label: "Stream", all: "All streams" },
  { key: "level", label: "Level", all: "All levels" },
  { key: "course", label: "Course", all: "All courses" },
  { key: "exam", label: "Entrance exam", all: "Any exam" },
];
type Opt = { value: string; label: string };
export type ListOptions = Record<FilterKey, Opt[]>;

// Everything the list shows (search, filters, order, how many, colleges to compare) is kept in the URL, so Back,
// a reload or a shared link shows the same list (lib/colleges/list-url.ts).
// Filters work on the verified data already on the page (no request per change).
// Stream, level, course and entrance exam match when one course of the college has all the chosen ones.
export default function CollegeFinder({ colleges, options: opts }: { colleges: ListCollege[]; options: ListOptions }) {
  const params = useSearchParams();
  const read = () =>
    readList(params, {
      filter: (key, value) => opts[key].some((o) => o.value === value),
      college: (slug) => colleges.some((c) => c.slug === slug),
    });
  const [list, setList] = useState<ListState>(read);
  const { filters: f, q, sort, limit, compare: picked } = list;
  const sheetRef = useRef<HTMLDialogElement>(null);

  // The URL changed without us (e.g. "Colleges" in the menu): show what it says. Our own changes reach the URL a
  // moment later (writing), and must not undo what was typed meanwhile. Done while rendering, like Navbar's menu.
  const urlNow = params.toString();
  const [seen, setSeen] = useState(urlNow);
  const [writing, setWriting] = useState(false);
  if (urlNow !== seen) {
    setSeen(urlNow);
    if (!writing) setList(read());
    else if (new URLSearchParams(writeList(urlNow, list)).toString() === urlNow) setWriting(false);
  }

  const update = (change: Partial<ListState>) => {
    const next = { ...list, ...change };
    setList(next);
    const query = writeList(window.location.search, next);
    if (query === window.location.search) return;
    setWriting(true);
    window.history.replaceState(null, "", window.location.pathname + query);
  };

  const togglePick = (slug: string) =>
    update({ compare: picked.includes(slug) ? picked.filter((x) => x !== slug) : [...picked, slug].slice(0, COMPARE_MAX) });
  const pickedNames = picked.map((slug) => {
    const c = colleges.find((x) => x.slug === slug);
    return c ? (c.shortName ?? c.name) : null;
  });

  const courseFilters = f.stream || f.level || f.course || f.exam;
  const rows = sortRows(
    colleges
      .filter((c) => (!f.state || c.state === f.state) && (!f.type || c.type === f.type) && (!q.trim() || matchesName(c, q)))
      .map((college) => ({
        college,
        // With a stream, level, course or exam chosen: only the courses that have all of them
        courses: courseFilters
          ? college.courses.filter(
              (k) =>
                (!f.stream || k.stream === f.stream) &&
                (!f.level || k.level === f.level) &&
                (!f.course || k.courseId === f.course) &&
                (!f.exam || k.entranceExams.some((e) => examSlug(e) === f.exam)),
            )
          : college.courses,
      }))
      .filter((r) => !courseFilters || r.courses.length > 0)
      .map((r) => ({ ...r, fee: lowestFee(r.courses) })),
    sort,
  );
  const visible = rows.slice(0, limit);
  const active = FILTERS.filter((x) => f[x.key]);
  const countText = `${rows.length} ${rows.length === 1 ? "college" : "colleges"}`;

  // Any new search, filter or order starts again from the first 20
  const change = (key: FilterKey, value: string) => update({ filters: { ...f, [key]: value }, limit: PAGE });
  const clearFilters = () => update({ filters: NO_FILTERS, limit: PAGE });
  const clearAll = () => update({ filters: NO_FILTERS, q: "", limit: PAGE });

  // Keyboard and screen-reader users carry on at the first newly shown college
  const showMore = () => {
    const next = rows[limit]?.college.slug;
    update({ limit: limit + PAGE });
    requestAnimationFrame(() => document.getElementById(`c-${next}`)?.focus({ preventScroll: true }));
  };

  // The same six selects, in the side panel (desktop) and in the bottom sheet (phones): idp keeps the ids apart
  const selects = (idp: string) =>
    FILTERS.map(({ key, label, all }) => (
      <div key={key} className={s.fl}>
        <label htmlFor={`${idp}-${key}`}>{label}</label>
        <select id={`${idp}-${key}`} value={f[key]} onChange={(e) => change(key, e.target.value)}>
          <option value={ANY}>{all}</option>
          {opts[key].map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    ));

  return (
    <div className={`${s.wrap} ${s.fgrid}`}>
      <aside className={`${s.card} ${s.filters}`} aria-label="Filters">
        <h2 className={s.filtersTitle}>Filters</h2>
        {selects("f")}
        <button type="button" className={`${s.btn} ${s.btnOut} ${s.clear}`} onClick={clearFilters} disabled={active.length === 0}>
          Clear filters
        </button>
      </aside>

      <div className={s.listCol}>
        <div className={s.tools}>
          <form role="search" className={s.nameSearch} onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="college-q" className="sr-only">
              Search colleges by name or city
            </label>
            <IconSearch size={20} aria-hidden="true" />
            <input
              id="college-q"
              type="search"
              value={q}
              maxLength={QUERY_MAX}
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Search by name or city"
              onChange={(e) => update({ q: e.target.value, limit: PAGE })}
            />
          </form>
          <button type="button" className={`${s.btn} ${s.btnOut} ${s.filterBtn}`} aria-haspopup="dialog" onClick={() => sheetRef.current?.showModal()}>
            <IconAdjustmentsHorizontal size={20} aria-hidden="true" />
            Filters{active.length > 0 && ` (${active.length})`}
          </button>
          <div className={s.sort}>
            <label htmlFor="college-sort">Sort</label>
            <select
              id="college-sort"
              value={sort}
              onChange={(e) => update({ sort: e.target.value === "fee" ? "fee" : "name", limit: PAGE })}
            >
              <option value="name">Name (A–Z)</option>
              <option value="fee">Fee (low to high)</option>
            </select>
          </div>
        </div>

        {active.length > 0 && (
          <ul className={s.activeRow} aria-label="Active filters">
            {active.map(({ key, label }) => {
              const value = opts[key].find((o) => o.value === f[key])?.label ?? f[key];
              return (
                <li key={key}>
                  <button type="button" className={s.activeChip} onClick={() => change(key, ANY)}>
                    <span className="sr-only">
                      Remove filter {label}:{" "}
                    </span>
                    {value}
                    <IconX size={16} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <p className={s.count} aria-live="polite">
          {countText}
        </p>
        {sort === "fee" && rows.length > 0 && (
          <p className={s.sortNote}>
            Ordered by about what one year costs: a semester fee counts twice and a full-course fee is divided by the
            years. Fees are shown as published: by the college, or for Punjab nursing colleges the Punjab Government
            rate.
          </p>
        )}
        {rows.length === 0 ? (
          <div className={`${s.card} ${s.empty}`}>
            <h2>No colleges match</h2>
            <p>Try another name, state or stream.</p>
            <button type="button" className={`${s.btn} ${s.btnPri}`} onClick={clearAll}>
              Clear search and filters
            </button>
          </div>
        ) : (
          <ul className={s.results}>
            {visible.map(({ college: c, fee }) => {
              const meta = [place(c), c.type].filter(Boolean);
              const exams = [...new Set(c.courses.flatMap((k) => k.entranceExams))];
              return (
                <li key={c.slug} className={`${s.card} ${s.rc}`}>
                  <div className={s.rcMain}>
                    <h2 className={s.rcTitle}>
                      <Link id={`c-${c.slug}`} href={`/colleges/${c.slug}`}>
                        {c.name}
                      </Link>
                    </h2>
                    {meta.length > 0 && <p className={s.meta}>{meta.join(" · ")}</p>}
                    <div className={s.tags}>
                      {c.approvedBy.map((a) => (
                        <span key={a} className={`${s.chip} ${s.chipG}`}>
                          {a} approved
                        </span>
                      ))}
                      {c.naacGrade && <span className={`${s.chip} ${s.chipC}`}>NAAC {c.naacGrade}</span>}
                      {exams.map((e) => (
                        <span key={e} className={s.chip}>
                          {e}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className={s.rcSide}>
                    {/* A fee only when an official page publishes one, exactly as published */}
                    {fee ? (
                      <p className={s.rcFee}>
                        <small>from</small> <b>{fee.amount}</b> {fee.unit}
                        {fee.year && <small>, {fee.year}</small>}
                        {fee.punjabRate && <small>, {PUNJAB_FEE_TAG}</small>}
                      </p>
                    ) : (
                      <p className={s.rcNoFee}>Fee: see college</p>
                    )}
                    <p className={s.rcCount}>
                      {c.courses.length === 0 ? COURSES_SOON : `${c.courses.length} ${c.courses.length === 1 ? "course" : "courses"} checked`}
                    </p>
                  </div>
                  <div className={s.act}>
                    <Link className={`${s.btn} ${s.btnDark}`} href={`/colleges/${c.slug}`}>
                      View college<span className="sr-only">: {c.name}</span>
                    </Link>
                    <label className={s.pick}>
                      <input
                        type="checkbox"
                        checked={picked.includes(c.slug)}
                        disabled={!picked.includes(c.slug) && picked.length >= COMPARE_MAX}
                        onChange={() => togglePick(c.slug)}
                      />
                      Compare<span className="sr-only"> {c.name}</span>
                    </label>
                    <SourcesBox college={c} feeCourse={fee?.course.courseId ?? null} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {rows.length > visible.length && (
          <div className={s.moreRow}>
            <p>
              Showing {visible.length} of {rows.length}
            </p>
            <button type="button" className={`${s.btn} ${s.btnOut}`} onClick={showMore}>
              Show more
            </button>
          </div>
        )}
      </div>

      {/* Phones: the filters in a sheet from the bottom. A native modal dialog: Escape closes it, focus stays
          inside and goes back to the Filters button. A tap outside (on the dialog itself) closes it too. */}
      <dialog
        ref={sheetRef}
        className={s.sheet}
        aria-labelledby="sheet-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={s.sheetIn}>
          <div className={s.sheetHead}>
            <h2 id="sheet-title" className={s.filtersTitle}>
              Filters
            </h2>
            <button type="button" className={s.sheetX} aria-label="Close filters" onClick={() => sheetRef.current?.close()}>
              <IconX size={22} aria-hidden="true" />
            </button>
          </div>
          <div className={s.sheetFields}>{selects("s")}</div>
          <div className={s.sheetFoot}>
            <button type="button" className={`${s.btn} ${s.btnOut}`} onClick={clearFilters} disabled={active.length === 0}>
              Clear
            </button>
            <button type="button" className={`${s.btn} ${s.btnDark}`} onClick={() => sheetRef.current?.close()}>
              Show {countText}
            </button>
          </div>
        </div>
      </dialog>

      {picked.length > 0 && (
        <div className={s.cmpBar} role="region" aria-label="Compare">
          <p aria-live="polite">
            <b>
              Compare {picked.length}/{COMPARE_MAX}
            </b>
            <span>{pickedNames.filter(Boolean).join(", ")}</span>
          </p>
          <div className={s.cmpBarAct}>
            <button type="button" className={`${s.btn} ${s.btnOutDark}`} onClick={() => update({ compare: [] })}>
              Clear
            </button>
            {picked.length >= COMPARE_MIN ? (
              <Link className={`${s.btn} ${s.btnPri}`} href={comparePath(picked)}>
                Compare now
              </Link>
            ) : (
              <span className={s.cmpHint}>Pick {COMPARE_MIN - picked.length} more</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
