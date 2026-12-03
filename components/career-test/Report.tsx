import { AREAS, AREA_ORDER, TYPES, type LevelKey } from "@/lib/career-test/data";
import { ABOUT_TEST, NEXT_STEPS, TIPS, TYPE_ABOUT } from "@/lib/career-test/report";
import { directionLinks, type computeResult } from "@/lib/career-test/score";
import type { Available } from "./Result";
import s from "./report.module.css";

// The full report for "Download full report (PDF)": hidden on screen, the only thing printed (the browser's
// print dialog saves it as a PDF). Site header and footer are hidden while printing.
export default function Report({
  r,
  level,
  levelText,
  summary,
  sample,
  available,
  siteUrl,
  disclaimer,
  credit,
}: {
  r: ReturnType<typeof computeResult>;
  level: LevelKey;
  levelText: string;
  summary: string;
  sample: boolean;
  available: Available;
  siteUrl: string;
  disclaimer: string;
  credit: string;
}) {
  const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <article className={s.report} aria-hidden="true">
      {/* While printing, only this report: no site menu or footer */}
      <style>{"@media print { body header, body footer { display: none !important; } }"}</style>

      <div className={s.head}>
        <p className={s.brand}>Radiant Educations · Career test report</p>
        <p className={s.meta}>
          {sample ? "SAMPLE REPORT (example answers) · " : ""}
          {levelText} · {date}
        </p>
      </div>

      <section className={s.sec}>
        <h1 className={s.h1}>
          Your interest code: <em>{r.code}</em>
        </h1>
        <p>{summary}</p>
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>1. Your interests</h2>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">Type</th>
              <th scope="col">Score</th>
              <th scope="col">What it means</th>
            </tr>
          </thead>
          <tbody>
            {r.order.map((k, i) => (
              <tr key={k}>
                <th scope="row">
                  {i < 2 ? <strong>{TYPES[k].n}</strong> : TYPES[k].n}
                  <small>{TYPES[k].d}</small>
                </th>
                <td className={s.score}>
                  {r.interests[k]}/20
                  <span className={s.bar}>
                    <span style={{ width: `${(r.interests[k] / 20) * 100}%`, background: TYPES[k].c }} />
                  </span>
                </td>
                <td>{TYPE_ABOUT[k]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>2. Your strengths</h2>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">Area</th>
              <th scope="col">Score</th>
              <th scope="col">Tip</th>
            </tr>
          </thead>
          <tbody>
            {AREA_ORDER.map((a) => (
              <tr key={a}>
                <th scope="row">
                  {AREAS[a].n}
                  <small>{r.aptitudeLevels[a]}</small>
                </th>
                <td className={s.score}>{r.aptitude[a]}/5</td>
                <td>{TIPS[a][r.aptitudeLevels[a]]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>3. Directions to explore</h2>
        <div className={s.dirs}>
          {r.directions.map((d) => {
            const links = directionLinks(d, available);
            return (
              <div key={d.type} className={s.dir} style={{ borderTopColor: d.color }}>
                <p className={s.dirType}>{d.label}</p>
                <h3>{d.head}</h3>
                <ul>
                  {d.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                {d.exams && <p>Exams: {d.exams}</p>}
                {links.map((l) => (
                  <p key={l.href} className={s.link}>
                    {l.label}: {siteUrl}
                    {l.href}
                  </p>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>4. Next steps</h2>
        <ol className={s.steps}>
          {NEXT_STEPS[level].map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <p className={s.link}>Free counselling call: {siteUrl}/contact?reason=career-test</p>
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>5. About this test</h2>
        {ABOUT_TEST.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p>
          <strong>{disclaimer}</strong>
        </p>
        <p className={s.credit}>{credit}</p>
      </section>
    </article>
  );
}
