"use client";

// The career test in progress, kept in this browser's localStorage while the student answers, so a refresh
// or a lost connection never loses answers. Nothing here is sent anywhere (saving is a separate step).
// Each stored test belongs to the account that started it (`owner`): on a shared computer, the next person
// to log in sees nothing of it, and starting their own test replaces it.
import { useMemo, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { QB, type LevelKey } from "./data";
import { TOTAL_QUESTIONS } from "./items";
import type { Answers } from "./score";

const KEY = "radiant-career-test-v1";
const EVENT = "radiant-career-test-change";

export type Progress = {
  v: 1;
  /** Account id of the student who started this test */
  owner: string;
  level: LevelKey;
  /** Age given on the intro page (decides whether a parent must agree before a result is saved) */
  age: number;
  answers: Answers;
  /** Current question, 0–49 */
  qi: number;
  /** On-screen option order per Part B question (original indexes); fixed for this attempt */
  shuffle: number[][];
  startedAt: string;
  finishedAt: string | null;
  /** When the result was saved to the account (Phase 4), or null */
  savedAt: string | null;
};

function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newProgress(level: LevelKey, age: number, owner: string): Progress {
  return {
    v: 1,
    owner,
    level,
    age,
    answers: Array(TOTAL_QUESTIONS).fill(null),
    qi: 0,
    shuffle: QB.map((q) => shuffled(q[2].length)),
    startedAt: new Date().toISOString(),
    finishedAt: null,
    savedAt: null,
  };
}

function parse(raw: string | null): Progress | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Progress;
    const ok =
      p?.v === 1 &&
      typeof p.owner === "string" &&
      p.owner !== "" &&
      ["9-10", "11-12", "grad"].includes(p.level) &&
      Array.isArray(p.answers) &&
      p.answers.length === TOTAL_QUESTIONS &&
      Array.isArray(p.shuffle) &&
      p.shuffle.length === QB.length &&
      Number.isInteger(p.qi) &&
      p.qi >= 0 &&
      p.qi < TOTAL_QUESTIONS;
    return ok ? p : null;
  } catch {
    return null;
  }
}

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null; // storage blocked (private mode etc.): the test still works for this page view
  }
}

let memory: string | null = null; // fallback when localStorage cannot be written

export function writeProgress(p: Progress | null) {
  const raw = p ? JSON.stringify(p) : null;
  memory = raw;
  try {
    if (raw) window.localStorage.setItem(KEY, raw);
    else window.localStorage.removeItem(KEY);
  } catch {
    // keep the in-memory copy
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const LOADING = "__loading__";

/** The logged-in student's account id: `undefined` while the session is loading, null when logged out */
export function useOwner(): string | null | undefined {
  const { data, status } = useSession();
  if (status === "loading") return undefined;
  return data?.user?.id || null;
}

/**
 * The stored progress of the logged-in student: `undefined` while the page or the session is still loading
 * (server render and hydration), then the progress or null. Progress started by another account (or stored
 * before tests had an owner) counts as none. The raw string is the snapshot, so React only re-renders on a
 * real change.
 */
export function useProgress(): Progress | null | undefined {
  const owner = useOwner();
  const raw = useSyncExternalStore(
    subscribe,
    () => read() ?? memory,
    () => LOADING,
  );
  // Parsed once per stored value, so the object stays the same between renders
  return useMemo(() => {
    if (raw === LOADING || owner === undefined) return undefined;
    const p = parse(raw);
    return p && owner && p.owner === owner ? p : null;
  }, [raw, owner]);
}
