"use client";

import { useState } from "react";
import type { CollegeSources, ListCollege } from "@/lib/colleges/list-view";
import SourceList from "./SourceList";
import s from "./colleges.module.css";

// "Sources" on a college in the list: closed by default, and its links are loaded the first time it is opened.
// feeCourse: the course whose fee the card shows, so the fee's source is the one for that fee.
export default function SourcesBox({ college, feeCourse }: { college: ListCollege; feeCourse: string | null }) {
  const [data, setData] = useState<CollegeSources | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");

  async function load() {
    setStatus("loading");
    try {
      const res = await fetch(`/api/colleges/${encodeURIComponent(college.slug)}/sources`);
      if (!res.ok) throw new Error(String(res.status));
      setData(await res.json());
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  const items = data && [...data.items, { label: "Fee", src: (feeCourse && data.fees[feeCourse]) || null }];

  return (
    <details
      className={s.srcBox}
      onToggle={(e) => {
        if (e.currentTarget.open && !data && status !== "loading") load();
      }}
    >
      <summary>
        Sources<span className="sr-only"> for {college.name}</span>
      </summary>
      <div aria-live="polite" aria-busy={status === "loading"}>
        {status === "loading" && (
          <>
            <p className="sr-only">Loading…</p>
            <ul className={`${s.sources} ${s.rcSources} ${s.srcSkel}`} aria-hidden="true">
              {Array.from({ length: Math.max(1, college.sourceLines) }, (_, i) => (
                <li key={i}>
                  <span className="skel" />
                </li>
              ))}
            </ul>
          </>
        )}
        {status === "failed" && (
          <p className={s.srcNote}>
            The sources did not load.{" "}
            <button type="button" className={s.srcRetry} onClick={load}>
              Try again
            </button>
          </p>
        )}
        {data && items && (
          items.some((x) => x.src) ? (
            <SourceList className={s.rcSources} college={{ ...college, officialWebsite: data.officialWebsite }} items={items} />
          ) : (
            <p className={s.srcNote}>No sources listed yet.</p>
          )
        )}
      </div>
    </details>
  );
}
