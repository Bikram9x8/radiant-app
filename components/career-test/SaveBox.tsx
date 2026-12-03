"use client";

import { useEffect, useRef, useState } from "react";
import { saveCareerTestAttempt, type SaveResult } from "@/lib/career-test/actions";
import { writeProgress, type Progress } from "@/lib/career-test/progress";
import s from "./career.module.css";

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

type State = { kind: "idle" } | { kind: "saving" } | { kind: "done"; result: SaveResult };

// Saving the finished result to the student's account (only while saving is switched on; the page passes
// nothing otherwise). 18 or older: saved once, automatically. Under 18: a parent agrees first (checkbox +
// phone). If saving fails, the result stays on the page with a short note: nothing is lost.
export default function SaveBox({
  progress,
  accountHasResult = null,
}: {
  progress: Progress;
  /** Whether the account holds a saved result (null = unknown) */
  accountHasResult?: boolean | null;
}) {
  const minor = progress.age < 18;
  const [state, setState] = useState<State>({ kind: "idle" });
  const [agree, setAgree] = useState(false);
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const started = useRef(false);

  async function save(extra?: { parentConsent: boolean; parentPhone: string }) {
    setState({ kind: "saving" });
    let result: SaveResult;
    try {
      result = await saveCareerTestAttempt({ answers: progress.answers, level: progress.level, age: progress.age, ...extra });
    } catch {
      result = { ok: false, reason: "error" };
    }
    if (result.ok) writeProgress({ ...progress, savedAt: result.savedAt });
    setState({ kind: "done", result });
  }

  // Adults: save once, as soon as the result is shown (the ref stops a second call)
  useEffect(() => {
    if (minor || progress.savedAt || started.current) return;
    started.current = true;
    void save();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for this finished test
  }, []);

  if (progress.savedAt && accountHasResult === false) {
    // Saved earlier, then removed with "Delete my result": say so, and don't save it again on its own
    return (
      <p className={s.status}>
        This result was removed from your account. It is still on this device, and you can download the report.
      </p>
    );
  }

  if (progress.savedAt) {
    return <p className={s.status}>Saved to your account on {fmt(progress.savedAt)}. You can see it on your dashboard.</p>;
  }

  if (state.kind === "saving") return <p className={s.status} aria-live="polite">Saving your result to your account…</p>;

  if (state.kind === "done" && !state.result.ok) {
    const r = state.result;
    if (r.reason === "too-soon")
      return (
        <p className={s.status} role="status">
          Your last result is already saved. You can save a new one after {fmt(r.retakeAfter)}.
        </p>
      );
    if (r.reason === "disabled") return null;
    if (r.reason !== "consent")
      return (
        <p className={s.status} role="status">
          We couldn&rsquo;t save your result to your account just now. Your result is still here, and you can download the
          report.{" "}
          <button type="button" className={`${s.btn} ${s.btnQuiet}`} style={{ minHeight: 44, marginLeft: 6 }} onClick={() => void save()}>
            Try again
          </button>
        </p>
      );
  }

  if (!minor) return null;

  // Under 18: parent's consent before saving (the result is shown either way)
  return (
    <form
      className={`${s.card} ${s.consent}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!agree) return setFormError("A parent or guardian needs to tick the box first.");
        if (!/^(\+91|0)?[6-9]\d{9}$/.test(phone.replace(/[\s()-]/g, ""))) return setFormError("Enter a 10-digit mobile number.");
        setFormError("");
        void save({ parentConsent: true, parentPhone: phone });
      }}
      aria-labelledby="ct-consent"
    >
      <h2 id="ct-consent" className={s.boxTitle}>
        Save this result to your account?
      </h2>
      <p className={s.muted} style={{ margin: "0 0 14px" }}>
        You are under 18, so a parent or guardian must agree before we save your result. You can see and download it
        either way. You can delete it from your dashboard at any time.
      </p>
      <label className={s.check}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I am the student&rsquo;s parent or guardian and I agree to save this result to the student&rsquo;s account.</span>
      </label>
      <label className={s.fieldLabel} htmlFor="ct-phone" style={{ marginTop: 14 }}>
        Parent&rsquo;s mobile number
      </label>
      <input
        id="ct-phone"
        className={s.select}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        aria-invalid={!!formError || undefined}
        aria-describedby={formError ? "ct-consent-err" : undefined}
      />
      {(formError || (state.kind === "done" && !state.result.ok && state.result.reason === "consent")) && (
        <p className={s.error} id="ct-consent-err" role="alert">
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
