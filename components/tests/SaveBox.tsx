"use client";

import { useEffect, useRef, useState } from "react";
import { saveTestAttempt, type TestSaveResult } from "@/lib/tests/actions";
import { writeProgress, type TestProgress } from "@/lib/tests/progress";
import type { TestDef } from "@/lib/tests/engine";
import s from "@/components/career-test/career.module.css";

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

type State = { kind: "idle" } | { kind: "saving" } | { kind: "done"; result: TestSaveResult };

// Saving a finished /tests result to the student's account (only while saving is switched on; the page renders
// nothing otherwise). It tries once, automatically. 18 or older: saved. Under 18: saved too when a parent's consent
// is already on file (given once, for any test or with a career test result); if not, the server answers "consent"
// and a parent agrees here (tick + phone), once for every test. If saving fails, the result stays on the page.
export default function SaveBox({
  def,
  progress,
  accountHasResult = null,
}: {
  def: TestDef;
  progress: TestProgress;
  /** Whether the account holds a saved result of this test (null = unknown) */
  accountHasResult?: boolean | null;
}) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [agree, setAgree] = useState(false);
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const started = useRef(false);

  async function save(extra?: { parentConsent: boolean; parentPhone: string }) {
    setState({ kind: "saving" });
    let result: TestSaveResult;
    try {
      result = await saveTestAttempt({ test: def.slug, answers: progress.answers, level: progress.level, age: progress.age, ...extra });
    } catch {
      result = { ok: false, reason: "error" };
    }
    if (result.ok) writeProgress(def, { ...progress, savedAt: result.savedAt });
    setState({ kind: "done", result });
  }

  // Try once, as soon as the result is shown (the ref stops a second call)
  useEffect(() => {
    if (progress.savedAt || started.current) return;
    started.current = true;
    void save();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for this finished test
  }, []);

  if (progress.savedAt && accountHasResult === false)
    return (
      <p className={s.status}>This result was removed from your account. It is still on this device, and you can print it.</p>
    );

  if (progress.savedAt) return <p className={s.status}>Saved to your account on {fmt(progress.savedAt)}.</p>;

  if (state.kind === "saving" || state.kind === "idle")
    return (
      <p className={s.status} aria-live="polite">
        Saving your result to your account…
      </p>
    );

  const r = state.result;
  if (r.ok) return null;
  if (r.reason === "disabled") return null;
  if (r.reason === "too-soon")
    return (
      <p className={s.status} role="status">
        Your last result of this test is already saved. You can save a new one after {fmt(r.retakeAfter)}.
      </p>
    );
  if (r.reason !== "consent")
    return (
      <p className={s.status} role="status">
        We couldn&rsquo;t save your result to your account just now. Your result is still here.{" "}
        <button type="button" className={`${s.btn} ${s.btnQuiet}`} style={{ minHeight: 44, marginLeft: 6 }} onClick={() => void save()}>
          Try again
        </button>
      </p>
    );

  // Under 18 and no parent's consent on file yet: asked once, then reused by every test
  return (
    <form
      className={`${s.card} ${s.consent}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!agree) return setFormError("A parent or guardian needs to tick the box first.");
        if (!/^(\+91|0)?[6-9]\d{9}$/.test(phone.replace(/[\s()-]/g, ""))) return setFormError("Enter a 10-digit mobile number.");
        setFormError("");
        setSubmitted(true);
        void save({ parentConsent: true, parentPhone: phone });
      }}
      aria-labelledby="ts-consent"
    >
      <h2 id="ts-consent" className={s.boxTitle}>
        Save this result to your account?
      </h2>
      <p className={s.muted} style={{ margin: "0 0 14px" }}>
        You are under 18, so a parent or guardian must agree before we save your results. They agree once, and it
        counts for every test on UrNextMove. You can see and print this result either way, and you can delete it at any time.
      </p>
      <label className={s.check}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>
          I am the student&rsquo;s parent or guardian and I agree to save the student&rsquo;s test results to their account.
        </span>
      </label>
      <label className={s.fieldLabel} htmlFor="ts-phone" style={{ marginTop: 14 }}>
        Parent&rsquo;s mobile number
      </label>
      <input
        id="ts-phone"
        className={s.select}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        aria-invalid={!!formError || submitted || undefined}
        aria-describedby={formError || submitted ? "ts-consent-err" : undefined}
      />
      {(formError || submitted) && (
        <p className={s.error} id="ts-consent-err" role="alert">
          {formError || "Please tick the box and enter a valid mobile number."}
        </p>
      )}
      <div style={{ marginTop: 16 }}>
        <button type="submit" className={`${s.btn} ${s.btnMain}`}>
          Save my result
        </button>
      </div>
    </form>
  );
}
