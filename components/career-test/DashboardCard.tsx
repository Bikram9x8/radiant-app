import Link from "next/link";
import { TYPES, TYPE_ORDER, type TypeKey } from "@/lib/career-test/data";
import { deleteMyCareerTestResults } from "@/lib/career-test/actions";
import { lastAttempt, savingOn } from "@/lib/career-test/server";
import HoldToDelete from "@/components/HoldToDelete";
import s from "@/components/landing/landing.module.css";
import d from "@/app/dashboard/dashboard.module.css";

// "My career test" on the student dashboard (only while the career test is switched on), in the homepage's
// career-block style. Shows the last saved result (its two types highlighted in the six-type grid), a link to
// view and download it, the retake date and "Hold to delete". While saving is off, or if nothing is saved,
// it links to the test.
const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function DashboardCard({ userId }: { userId: string }) {
  let last = null;
  try {
    last = savingOn() ? await lastAttempt(userId) : null;
  } catch {
    last = null; // the dashboard must never fail because of the career test
  }
  const mine = last ? last.code.split("").filter((k): k is TypeKey => k in TYPES) : [];
  const names = mine.map((k) => TYPES[k].n).join(" – ");
  const canRetake = last ? new Date(last.retakeAfter) <= new Date() : true;

  return (
    <div className={s.wrap}>
      <section className={`${s.sticker} ${s.career}`} aria-labelledby="my-career-test">
        <div>
          <h2 id="my-career-test" className={s.h2}>
            My career <span className={s.ser}>test</span>
          </h2>
          {last ? (
            <>
              <p className={d.careerCode}>Your interest code: {names}</p>
              <p className={d.careerNote}>
                Saved {fmt(last.createdAt)}.{" "}
                {canRetake ? "You can retake the test now." : `You can retake the test after ${fmt(last.retakeAfter)}.`}
              </p>
              <div className={d.careerBtns}>
                <Link href="/career-test/result?saved=1" className={`${s.btn} ${s.pri}`}>
                  View and download
                </Link>
                {canRetake && (
                  <Link href="/career-test" className={`${s.btn} ${s.out}`}>
                    Retake the test
                  </Link>
                )}
                <HoldToDelete
                  name="your career test result"
                  onDelete={deleteMyCareerTestResults}
                  className={`${s.btn} ${s.out}`}
                  confirmClassName={`${s.btn} ${s.pri}`}
                />
              </div>
              <p className={d.careerNote}>Only you can see your result. Deleting it removes it for good.</p>
            </>
          ) : (
            <>
              <p className={s.lead}>
                50 questions, about 15 minutes. Find the stream, courses and fields that fit you.
              </p>
              <p className={s.careerSoon}>
                <Link href="/career-test" className={`${s.btn} ${s.pri}`}>
                  Take the free career test
                </Link>
              </p>
            </>
          )}
        </div>
        <ul className={`${s.types} ${d.typesFit}`} aria-label={last ? `Interest types, yours highlighted: ${names}` : "Interest types"}>
          {TYPE_ORDER.map((k) => (
            <li key={k} className={mine.includes(k) ? d.mine : undefined}>
              {TYPES[k].n}
              <small>{TYPES[k].d}</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
