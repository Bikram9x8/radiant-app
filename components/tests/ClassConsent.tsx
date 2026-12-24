"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { giveParentConsent } from "@/lib/tests/class-tests/actions";
import type { ClassBand } from "@/lib/tests/class-tests/shared";
import s from "@/components/career-test/career.module.css";

// A parent's consent on a class page, before the aptitude and reasoning tests can start (their results are saved to
// the student's account). Asked once; it counts for every test on UrNextMove. Today: tick + parent's mobile number.
// A later task adds a parent OTP behind the same server action (lib/tests/parent-consent.ts).
export default function ClassConsent({ band }: { band: ClassBand }) {
  const router = useRouter();
  const [agree, setAgree] = useState(false);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!agree) return setError("A parent or guardian needs to tick the box first.");
    if (!/^(\+91|0)?[6-9]\d{9}$/.test(phone.replace(/[\s()-]/g, ""))) return setError("Enter a 10-digit mobile number.");
    setError("");
    setBusy(true);
    try {
      const r = await giveParentConsent({ band, agree: true, phone });
      if (r.ok) return router.refresh();
      setError(
        r.reason === "pending"
          ? "Thank you. The consent will count once the parent confirms it."
          : r.reason === "login"
            ? "Please log in again."
            : r.reason === "invalid"
              ? "Please tick the box and enter a valid mobile number."
              : "We couldn't save this just now. Please try again.",
      );
    } catch {
      setError("We couldn't save this just now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={`${s.card} ${s.consent}`} onSubmit={(e) => void submit(e)} aria-labelledby="class-consent">
      <h2 id="class-consent" className={s.boxTitle}>
        A parent or guardian agrees first
      </h2>
      <p className={s.muted} style={{ margin: "0 0 14px" }}>
        These tests save the student&rsquo;s results to their account, so a parent or guardian must agree before the
        aptitude and reasoning tests can start. They agree once, and it counts for every test on UrNextMove. Results are
        private to the student and can be deleted at any time.
      </p>
      <label className={s.check}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>
          I am the student&rsquo;s parent or guardian and I agree to save the student&rsquo;s test results to their account.
        </span>
      </label>
      <label className={s.fieldLabel} htmlFor="class-consent-phone" style={{ marginTop: 14 }}>
        Parent&rsquo;s mobile number
      </label>
      <input
        id="class-consent-phone"
        className={s.select}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? "class-consent-err" : undefined}
      />
      {error && (
        <p className={s.error} id="class-consent-err" role="alert">
          {error}
        </p>
      )}
      <div style={{ marginTop: 16 }}>
        <button type="submit" className={`${s.btn} ${s.btnMain}`} disabled={busy}>
          {busy ? "Saving…" : "I agree"}
        </button>
      </div>
    </form>
  );
}
