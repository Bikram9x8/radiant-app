"use client";

import { useId, useState } from "react";
import { CollegeCard } from "@/components/search/ResultCards";
import type { NursingHit } from "@/lib/colleges/nursing";
import g from "@/components/search/search.module.css";
import n from "./nursing.module.css";

const ANY = "";
const NOT_STATED = "Not stated";
const options = (values: (string | null)[]) => [...new Set(values.map((v) => v ?? NOT_STATED))].sort();

// The B.Sc. Nursing colleges as /search college cards, filtered in the browser by type, district and
// "Girls only". The full list is rendered on the server first (so it is in the page HTML); the filters only
// hide cards. A college without a stored type is listed under "Not stated", never guessed.
export default function NursingList({ hits }: { hits: NursingHit[] }) {
  const id = useId();
  const [type, setType] = useState(ANY);
  const [district, setDistrict] = useState(ANY);
  const [girls, setGirls] = useState(false);

  const types = options(hits.map((h) => h.type));
  const districts = options(hits.map((h) => h.district));
  const shown = hits.filter(
    (h) =>
      (!type || (h.type ?? NOT_STATED) === type) && (!district || (h.district ?? NOT_STATED) === district) && (!girls || h.girls),
  );
  const filtered = !!(type || district || girls);

  return (
    <div>
      <form className={n.filters} onSubmit={(e) => e.preventDefault()} aria-label="Filter the colleges">
        <div className={n.field}>
          <label htmlFor={`${id}-type`}>Type</label>
          <select id={`${id}-type`} value={type} onChange={(e) => setType(e.target.value)}>
            <option value={ANY}>Government and private</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className={n.field}>
          <label htmlFor={`${id}-district`}>District</label>
          <select id={`${id}-district`} value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value={ANY}>Any district</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <label className={n.check}>
          <input type="checkbox" checked={girls} onChange={(e) => setGirls(e.target.checked)} />
          Girls only
        </label>
        {filtered && (
          <button
            type="button"
            className={n.reset}
            onClick={() => {
              setType(ANY);
              setDistrict(ANY);
              setGirls(false);
            }}
          >
            Clear filters
          </button>
        )}
      </form>

      <p className={n.count} aria-live="polite">
        {filtered ? `${shown.length} of ${hits.length} colleges` : `${hits.length} colleges`}
      </p>

      {shown.length === 0 ? (
        <p className={n.empty}>No college matches these filters. Try another district or type.</p>
      ) : (
        <ul className={g.rows}>
          {shown.map((h) => (
            <li key={h.slug}>
              <CollegeCard c={h} q="" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
