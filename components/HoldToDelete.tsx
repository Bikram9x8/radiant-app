"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/components/brand/usePrefersReducedMotion";
import h from "./hold.module.css";

const HOLD_MS = 1500;
/** Shorter than this is a tap, not a try at holding */
const TAP_MS = 250;

// Deletes only after the button has been held for 1.5 seconds (mouse, finger, Enter or Space); letting go earlier
// cancels. A short tap, which is all many screen readers and switches can send, asks "Yes, delete" instead.
// onDelete is the caller's own delete; nothing here decides what is deleted.
export default function HoldToDelete({
  name,
  onDelete,
  className,
  confirmClassName = className,
}: {
  /** What is deleted, for screen readers: "your saved result" */
  name: string;
  onDelete: () => Promise<void>;
  className: string;
  /** The "Yes, delete" button */
  confirmClassName?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState<"idle" | "holding" | "asking" | "busy">("idle");
  const [left, setLeft] = useState(HOLD_MS);
  const [note, setNote] = useState("");
  const started = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => () => clearInterval(timer.current), []);

  async function remove() {
    setStep("busy");
    setNote("");
    try {
      await onDelete();
    } catch {
      setNote("It could not be deleted. Please try again.");
    }
    setStep("idle");
  }

  function stop() {
    clearInterval(timer.current);
    started.current = null;
  }

  function start() {
    if (started.current !== null || step === "busy") return;
    const t0 = performance.now();
    started.current = t0;
    setNote("");
    setLeft(HOLD_MS);
    setStep("holding");
    timer.current = setInterval(() => {
      const rest = HOLD_MS - (performance.now() - t0);
      if (rest > 0) return setLeft(rest);
      stop();
      void remove();
    }, 50);
  }

  // Let go: a tap asks, anything longer cancels
  function release() {
    if (started.current === null) return;
    const held = performance.now() - started.current;
    stop();
    setStep(held < TAP_MS ? "asking" : "idle");
    if (held >= TAP_MS) setNote("Not deleted. Hold a little longer to delete.");
  }

  function cancel() {
    if (started.current === null) return;
    stop();
    setStep("idle");
  }

  if (step === "asking")
    return (
      <span className={h.ask} role="group" aria-label={`Delete ${name}?`}>
        <span>Delete for good?</span>
        <button type="button" className={confirmClassName} onClick={() => void remove()}>
          Yes, delete
        </button>
        <button
          type="button"
          className={className}
          // The safe one, so a second quick Enter does not delete
          autoFocus
          onClick={() => {
            setStep("idle");
            requestAnimationFrame(() => button.current?.focus());
          }}
        >
          Cancel
        </button>
      </span>
    );

  const holding = step === "holding";
  const isKey = (e: React.KeyboardEvent) => e.key === "Enter" || e.key === " ";
  return (
    <span className={h.wrap}>
      <button
        ref={button}
        type="button"
        className={`${className} ${h.hold}`}
        aria-label={`Hold to delete ${name}`}
        disabled={step === "busy"}
        onPointerDown={(e) => {
          if (e.button === 0) start();
        }}
        onPointerUp={release}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (!isKey(e)) return cancel();
          e.preventDefault();
          if (!e.repeat) start();
        }}
        onKeyUp={(e) => {
          if (!isKey(e)) return;
          e.preventDefault();
          release();
        }}
        onBlur={cancel}
        // A click with no press before it (detail 0) comes from assistive tech
        onClick={(e) => {
          if (e.detail === 0 && step === "idle") setStep("asking");
        }}
      >
        {holding && !reduced && <span className={h.fill} style={{ animationDuration: `${HOLD_MS}ms` }} aria-hidden="true" />}
        <span className={h.text}>
          {step === "busy" ? "Deleting…" : holding ? (reduced ? `Keep holding: ${(Math.ceil(left / 500) / 2).toFixed(1)}s` : "Keep holding…") : "Hold to delete"}
        </span>
      </button>
      <span className={h.note} role="status">
        {note}
      </span>
    </span>
  );
}
