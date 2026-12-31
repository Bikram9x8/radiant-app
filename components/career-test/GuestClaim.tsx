"use client";

import Link from "next/link";
import { useGuestProgress, useOwner, writeProgress } from "@/lib/career-test/progress";
import { TOTAL_QUESTIONS } from "@/lib/career-test/items";
import s from "./career.module.css";

// For a student who has just logged in on a device that holds a test taken without logging in. It becomes theirs
// only when they say so: on a shared computer it may be someone else's, and a result can be saved to the account.
export default function GuestClaim({ className = "" }: { className?: string }) {
  const owner = useOwner();
  const guest = useGuestProgress();
  if (!owner || !guest) return null;
  const done = !!guest.finishedAt;
  return (
    <div className={`${s.resume} ${className}`} role="group" aria-labelledby="ct-claim">
      <span id="ct-claim">
        {done
          ? "A career test was finished on this device before you logged in. Is it yours?"
          : `A career test was started on this device before you logged in (question ${guest.qi + 1} of ${TOTAL_QUESTIONS}). Is it yours?`}
      </span>
      <Link
        href={done ? "/career-test/result" : "/career-test/take"}
        className={`${s.btn} ${s.btnMain}`}
        onClick={() => writeProgress({ ...guest, owner })}
      >
        {done ? "Yes, show my result" : "Yes, continue it"}
      </Link>
      <button type="button" className={`${s.btn} ${s.btnQuiet}`} onClick={() => writeProgress(null)}>
        No, remove it
      </button>
    </div>
  );
}
