import Link from "next/link";
import { TYPES, type TypeKey } from "@/lib/career-test/data";
import { deleteMyCareerTestResults } from "@/lib/career-test/actions";
import { lastAttempt, savingOn } from "@/lib/career-test/server";

// "My career test" on the student dashboard (only while the career test is switched on). Shows the last saved
// result, a link to view and download it, the retake date and "Delete my result". While saving is off, or if
// nothing is saved, it links to the test. Only class names the dashboard already uses (a new Tailwind class
// would change the site-wide stylesheet).
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";
const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function DashboardCard({ userId }: { userId: string }) {
  let last = null;
  try {
    last = savingOn() ? await lastAttempt(userId) : null;
  } catch {
    last = null; // the dashboard must never fail because of the career test
  }
  const names = last
    ? last.code
        .split("")
        .filter((k): k is TypeKey => k in TYPES)
        .map((k) => TYPES[k].n)
        .join(" – ")
    : "";
  const canRetake = last ? new Date(last.retakeAfter) <= new Date() : true;

  return (
    <section aria-labelledby="my-career-test" className="card p-5 sm:p-6 mt-4 sm:mt-6">
      <h2 id="my-career-test" className="font-display text-2xl leading-none font-extrabold uppercase text-(--ink)">
        My career test
      </h2>
      {last ? (
        <div className="mt-4">
          <p className="font-semibold text-(--ink)">Your interest code: {names}</p>
          <p className="mt-1 text-sm text-(--muted)">
            Saved {fmt(last.createdAt)}.{" "}
            {canRetake ? "You can retake the test now." : `You can retake the test after ${fmt(last.retakeAfter)}.`}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href="/career-test/result?saved=1"
              className={`inline-flex min-h-[44px] items-center rounded-full bg-(--teal) px-5 text-sm font-bold text-white hover:bg-(--teal-dark) ${focusRing}`}
            >
              View and download
            </Link>
            {canRetake && (
              <Link
                href="/career-test"
                className={`inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-(--btn-line) bg-white px-5 text-sm font-bold text-(--ink) hover:border-(--ink) ${focusRing}`}
              >
                Retake the test
              </Link>
            )}
            <form action={deleteMyCareerTestResults}>
              <button
                type="submit"
                className={`inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-(--btn-line) bg-white px-5 text-sm font-bold text-(--ink) hover:border-(--ink) ${focusRing}`}
              >
                Delete my result
              </button>
            </form>
          </div>
          <p className="mt-3 text-sm text-(--muted)">Only you can see your result. Deleting it removes it for good.</p>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-(--muted)">
            50 questions, about 15 minutes. Find the stream, courses and fields that fit you.
          </p>
          <Link
            href="/career-test"
            className={`mt-4 inline-flex min-h-[44px] items-center rounded-full bg-(--teal) px-5 text-sm font-bold text-white hover:bg-(--teal-dark) ${focusRing}`}
          >
            Take the free career test
          </Link>
        </div>
      )}
    </section>
  );
}
