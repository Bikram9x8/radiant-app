"use client";

import { useId, useState } from "react";
import { CollegeCard } from "@/components/search/ResultCards";
import type { NursingHit } from "@/lib/colleges/nursing";
import g from "@/components/search/search.module.css";
import n from "./nursing.module.css";

const ANY = "";
const NOT_STATED = "Not stated";
const options = (values: (string | null)[]) => [...new Set(values.map((v) => v ?? NOT_STATED))].sort();

// The B.Sc. Nursing colleges as /search college cards, filtered in the browser by state, type, district and
// "Girls only". The full list is rendered on the server first (so it is in the page HTML); the filters only
// hide cards. A college without a stored type is listed under "Not stated", never guessed. The state filter
// shows only when the colleges are in more than one state, and a picked state narrows the district list.
export default function NursingList({ hits }: { hits: NursingHit[] }) {
  const id = useId();
  const [state, setState] = useState(ANY);
  const [type, setType] = useState(ANY);
  const [district, setDistrict] = useState(ANY);
  const [girls, setGirls] = useState(false);

  const inState = (h: NursingHit) => !state || (h.state ?? NOT_STATED) === state;
  const states = options(hits.map((h) => h.state));
  const types = options(hits.map((h) => h.type));
  const districts = options(hits.filter(inState).map((h) => h.district));
  const shown = hits.filter(
    (h) =>
      inState(h) &&
      (!type || (h.type ?? NOT_STATED) === type) &&
      (!district || (h.district ?? NOT_STATED) === district) &&
      (!girls || h.girls),
  );
  const filtered = !!(state || type || district || girls);

  return (
    <div>
      <form className={n.filters} onSubmit={(e) => e.preventDefault()} aria-label="Filter the colleges">
        {states.length > 1 && (
          <div className={n.field}>
            <label htmlFor={`${id}-state`}>State</label>
            <select
              id={`${id}-state`}
              value={state}
              onChange={(e) => {
                const next = e.target.value;
                setState(next);
                // A district from another state would match nothing: clear it
                if (district && !hits.some((h) => (!next || (h.state ?? NOT_STATED) === next) && (h.district ?? NOT_STATED) === district))
                  setDistrict(ANY);
              }}
            >
              <option value={ANY}>All states</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        )}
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
              setState(ANY);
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
        <p className={n.empty}>No college matches these filters. Try another state, district or type.</p>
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
