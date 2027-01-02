"use client";

import { useRouter } from "next/navigation";
import { deleteMyCareerAttempt, deleteMyTestAttempt } from "@/lib/tests/actions";
import { deleteMyClassTestAttempt } from "@/lib/tests/class-tests/actions";
import HoldToDelete from "@/components/HoldToDelete";
import s from "@/components/landing/landing.module.css";

// "Hold to delete" for one saved result on the dashboard (and for a class aptitude or reasoning result on its class page,
// kind "class" with its class group). The server deletes it only if it belongs to the logged-in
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

  async function remove() {
    try {
      await (kind === "career"
        ? deleteMyCareerAttempt(id)
        : kind === "class"
          ? deleteMyClassTestAttempt({ id, band })
          : deleteMyTestAttempt(id));
    } finally {
      router.refresh();
    }
  }

  return <HoldToDelete name={name} onDelete={remove} className={`${s.btn} ${s.out}`} confirmClassName={`${s.btn} ${s.pri}`} />;
}
