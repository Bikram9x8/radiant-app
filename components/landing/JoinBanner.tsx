"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import s from "./landing.module.css";

// The homepage is the same cached page for everyone, so whether the visitor is logged in is read here, in
// the browser. Logged out (and while the session loads): the signup call-to-action. Logged in: a link to
// their dashboard instead.
export default function JoinBanner() {
  const { status } = useSession();

  if (status === "authenticated") {
    return (
      <div className={s.wrap}>
        <section className={`${s.sticker} ${s.join}`} aria-labelledby="home-join">
          <h2 id="home-join" className={s.h2}>
            Keep tracking your <span className={s.ser}>prep.</span>
          </h2>
          <Link href="/dashboard" className={`${s.btn} ${s.dark}`}>
            Go to my dashboard
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className={s.wrap}>
      <section className={`${s.sticker} ${s.join}`} aria-labelledby="home-join">
        <h2 id="home-join" className={s.h2}>
          Join free and track your <span className={s.ser}>prep.</span>
        </h2>
        {/* Soft navigation to /signup opens the existing signup modal */}
        <Link href="/signup" className={`${s.btn} ${s.dark}`}>
          Create my free account
        </Link>
      </section>
    </div>
  );
}
