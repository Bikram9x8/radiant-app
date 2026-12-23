"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteMyCareerAttempt, deleteMyTestAttempt } from "@/lib/tests/actions";
import { deleteMyClassTestAttempt } from "@/lib/tests/class-tests/actions";
import s from "@/components/landing/landing.module.css";
import t from "./tests.module.css";

// "Delete" for one saved result on the dashboard (and for a class aptitude or reasoning result on its class page,
// kind "class" with its class group), with a confirm step. The server deletes it only if it belongs to the logged-in
// student.
export default function DeleteAttempt({
  id,
  kind,
  name,
  band,
}: {
  id: string;
  kind: "test" | "career" | "class";
  name: string;
  band?: string;
}) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await (kind === "career"
        ? deleteMyCareerAttempt(id)
        : kind === "class"
          ? deleteMyClassTestAttempt({ id, band })
          : deleteMyTestAttempt(id));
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
