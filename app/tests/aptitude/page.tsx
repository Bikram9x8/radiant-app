import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/site";
import { SHOW_APTITUDE } from "@/lib/tests/switches";
import { publishedAptitudeTests } from "@/lib/tests/aptitude";
import s from "@/components/career-test/career.module.css";
import t from "@/components/tests/tests.module.css";

export const metadata: Metadata = pageMeta({
  path: "/tests/aptitude",
  title: "Free aptitude practice: numerical, logical, verbal and spatial | Radiant Educations",
  description:
    "Four free 10-minute aptitude practice sets with a worked solution for every question. Practice only: no IQ, no percentile.",
});

// Re-checked every 5 minutes, so a set published in Admin shows up without a deploy
export const revalidate = 300;

const COLORS = ["#2563A8", "#0E766D", "#9D3A6E", "#B45309"];

// The published aptitude sets (behind NEXT_PUBLIC_SHOW_APTITUDE; 404 while it is off or while no set is published).
// Each set is an ordinary practice test at /tests/<id>: anyone can take it, a student's attempts are saved, and
// retakes are unlimited.
export default async function AptitudePage() {
  if (!SHOW_APTITUDE) notFound();
  const sets = await publishedAptitudeTests();
  if (sets.length === 0) notFound();
  return (
    <div className={`${s.page} flex-1`}>
      <section className={`${s.wrap} ${t.hubHead}`}>
        <nav aria-label="Breadcrumb" style={{ marginBottom: 14, fontSize: 14 }}>
          <Link href="/tests" style={{ color: "var(--teal-dark)", fontWeight: 700 }}>
            Tests
          </Link>{" "}
          / <span aria-current="page">Aptitude practice</span>
        </nav>
        <p className={s.pill}>Free · {sets.length} sets · 10 minutes each</p>
        <h1 className={s.h1}>
          Aptitude <span className={s.acc}>practice</span>
        </h1>
        <p className={s.lead} style={{ maxWidth: 680 }}>
          Short timed sets in numbers, logic, words and shapes. After you submit, you see the correct answer and a worked
          solution for every question. Practice only: no IQ, no percentile. Retake a set as often as you like.
        </p>

        <ul className={t.cards}>
          {sets.map((x, i) => (
            <li key={x.id} className={`${s.card} ${s.cardLift} ${t.test}`} style={{ "--accent": COLORS[i % COLORS.length] } as React.CSSProperties}>
              <h2>{x.title.replace(/^Aptitude practice:\s*/, "")}</h2>
              <ul className={t.meta} aria-label="About this set">
                <li>
                  {x.questions} question{x.questions === 1 ? "" : "s"}
                </li>
                <li>{x.timeLimitMin ? `${x.timeLimitMin} minutes` : "No time limit"}</li>
              </ul>
              <div className={t.cardFoot}>
                <Link href={`/tests/${x.id}`} className={`${s.btn} ${s.btnMain}`}>
                  Start this set
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className={s.small} style={{ marginTop: 22 }}>
          Score bands per set: 8–10 Strong · 5–7 Average · 0–4 Needs practice.
        </p>
      </section>
    </div>
  );
}
