"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteMyCareerAttempt, deleteMyTestAttempt } from "@/lib/tests/actions";
import s from "@/components/landing/landing.module.css";
import t from "./tests.module.css";

// "Delete" for one saved result on the dashboard, with a confirm step. The server deletes it only if it belongs to
// the logged-in student.
export default function DeleteAttempt({ id, kind, name }: { id: string; kind: "test" | "career"; name: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await (kind === "career" ? deleteMyCareerAttempt(id) : deleteMyTestAttempt(id));
    } finally {
      setBusy(false);
      setAsking(false);
      router.refresh();
    }
  }

  if (!asking)
    return (
      <button type="button" className={`${s.btn} ${s.out}`} onClick={() => setAsking(true)} aria-label={`Delete ${name}`}>
        Delete
      </button>
    );
  return (
    <span className={t.rowBtns} role="group" aria-label={`Delete ${name}?`}>
      <span style={{ fontSize: 14 }}>Delete for good?</span>
      <button type="button" className={`${s.btn} ${s.pri}`} disabled={busy} onClick={() => void remove()}>
        {busy ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" className={`${s.btn} ${s.out}`} disabled={busy} onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  );
}
