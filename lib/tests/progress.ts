"use client";

// A test in progress, kept in this browser's localStorage while the student answers (one key per test and item-set
// version), so a refresh or a lost connection never loses answers. Nothing here is sent anywhere: saving is a
// separate step. As in the career test, each stored test belongs to the account that started it (`owner`): on a
// shared computer the next person to log in sees nothing of it.
import { useMemo, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import type { Answers, TestDef } from "./engine";

export type TestProgress = {
  v: 1;
  test: string;
  version: number;
  /** Account id of the student who started this test */
  owner: string;
  /** Class level chosen on the intro page */
  level: string;
  /** Age given on the intro page (decides whether a parent must agree before a result is saved) */
  age: number;
  answers: Answers;
  /** Current screen, 0-based */
  si: number;
  startedAt: string;
  finishedAt: string | null;
  /** When the result was saved to the account, or null */
  savedAt: string | null;
};

const EVENT = "radiant-test-change";
const LOADING = "__loading__";
const keyOf = (def: TestDef) => `radiant-test-${def.slug}-v${def.version}`;

export function newProgress(def: TestDef, level: string, age: number, owner: string): TestProgress {
  return {
    v: 1,
    test: def.slug,
    version: def.version,
    owner,
    level,
    age,
    answers: {},
    si: 0,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    savedAt: null,
  };
}

function parse(def: TestDef, raw: string | null): TestProgress | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as TestProgress;
    const ok =
      p?.v === 1 &&
      p.test === def.slug &&
      p.version === def.version &&
      typeof p.owner === "string" &&
      p.owner !== "" &&
      typeof p.level === "string" &&
      Number.isInteger(p.age) &&
      !!p.answers &&
      typeof p.answers === "object" &&
      Number.isInteger(p.si) &&
      p.si >= 0 &&
      p.si < def.screens.length;
    return ok ? p : null;
  } catch {
    return null;
  }
}

// Fallback per key when localStorage cannot be written (private mode etc.): the test still works for this page view
const memory = new Map<string, string | null>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeProgress(def: TestDef, p: TestProgress | null) {
  const key = keyOf(def);
  const raw = p ? JSON.stringify(p) : null;
  memory.set(key, raw);
  try {
    if (raw) window.localStorage.setItem(key, raw);
    else window.localStorage.removeItem(key);
  } catch {
    // keep the in-memory copy
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The logged-in student's account id: `undefined` while the session is loading, null when logged out */
export function useOwner(): string | null | undefined {
  const { data, status } = useSession();
  if (status === "loading") return undefined;
  return data?.user?.id || null;
}

/**
 * The stored progress of this test for the logged-in student: `undefined` while the page or the session is still
 * loading, then the progress or null. Progress started by another account counts as none.
 */
export function useTestProgress(def: TestDef): TestProgress | null | undefined {
  const owner = useOwner();
  const key = keyOf(def);
  const raw = useSyncExternalStore(
    (onChange) => {
      const onStorage = (e: StorageEvent) => e.key === key && onChange();
      window.addEventListener(EVENT, onChange);
      window.addEventListener("storage", onStorage);
      return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener("storage", onStorage);
      };
    },
    () => read(key) ?? memory.get(key) ?? null,
    () => LOADING,
  );
  return useMemo(() => {
    if (raw === LOADING || owner === undefined) return undefined;
    const p = parse(def, raw);
    return p && owner && p.owner === owner ? p : null;
  }, [raw, owner, def]);
}
