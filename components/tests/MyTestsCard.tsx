import Link from "next/link";
import { hubTests } from "@/lib/tests/catalog";
import { SHOW_CLASS_TESTS } from "@/lib/tests/switches";
import { CLASS_BANDS } from "@/lib/tests/class-tests/shared";
import { classPersonalityPath, classPersonalitySlug, classPersonalityTitle } from "@/lib/tests/class-personality/content";
import { myTestAttempts, testsSavingOn, type MyAttempt } from "@/lib/tests/server";
import { lastAttempt, savingOn as careerSavingOn } from "@/lib/career-test/server";
import DeleteAttempt from "./DeleteAttempt";
import s from "@/components/landing/landing.module.css";
import c from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

// "My tests" on the student dashboard: the logged-in student's OWN saved results (the /tests tests, plus the latest
// career test result if one exists), each with its date, a link to view it and "Delete" (with a confirm step).
// Rendered only for students, and only while saving is on for the /tests tests or the career test. Nothing here is
// shown to other users or admins.
const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

type Row = { id: string; kind: "test" | "career"; name: string; date: string; href: string | null };

export default async function MyTestsCard({ userId }: { userId: string }) {
  // The hub's tests, plus the class personality tests (linked only while the class tests are open)
  const tests = [
    ...hubTests(),
    ...CLASS_BANDS.map((b) => ({
      slug: classPersonalitySlug(b),
      title: classPersonalityTitle(b),
      href: SHOW_CLASS_TESTS ? classPersonalityPath(b) : null,
    })),
  ];
  let attempts: MyAttempt[] = [];
  let career = null;
  try {
    attempts = await myTestAttempts(userId);
    career = careerSavingOn() ? await lastAttempt(userId) : null;
  } catch {
    // the dashboard must never fail because of the tests
  }
  const rows: Row[] = attempts.map((a) => {
    const test = tests.find((x) => x.slug === a.testSlug);
    return {
      id: a.id,
      kind: "test",
      name: test?.title ?? a.testSlug,
      date: a.createdAt,
      // Linked only while the test's page is live
      href: test?.href ? `${test.href}/result?attempt=${encodeURIComponent(a.id)}` : null,
    };
  });
  if (career) rows.push({ id: career.id, kind: "career", name: "Career test", date: career.createdAt, href: "/career-test/result?saved=1" });
  rows.sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className={s.wrap}>
      <section className={c.card} aria-labelledby="my-tests" style={{ margin: "0 0 32px" }}>
        <h2 id="my-tests" className={s.h2}>
          My <span className={s.ser}>tests</span>
        </h2>
        {rows.length ? (
          <>
            <ul className={t.myTests}>
              {rows.map((r) => (
                <li key={`${r.kind}-${r.id}`}>
                  <div>
                    <b>{r.name}</b>
                    <span>Saved {fmt(r.date)}</span>
                  </div>
                  <div className={t.rowBtns}>
                    {r.href && (
                      <Link href={r.href} className={`${s.btn} ${s.pri}`}>
                        View result
                      </Link>
                    )}
                    <DeleteAttempt id={r.id} kind={r.kind} name={`${r.name}, ${fmt(r.date)}`} />
                  </div>
                </li>
              ))}
            </ul>
            <p style={{ margin: "12px 0 0", fontSize: 14 }}>Only you can see your results. Deleting one removes it for good.</p>
          </>
        ) : (
          <p className={s.lead} style={{ margin: "10px 0 0" }}>
            You have no saved test results yet.{" "}
            <Link href="/tests" style={{ color: "var(--teal-dark)", fontWeight: 700, textDecoration: "underline" }}>
              See the free tests
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}

/** Whether the card has anything to show: saving is on for the /tests tests or for the career test */
export const myTestsOn = () => testsSavingOn() || careerSavingOn();
