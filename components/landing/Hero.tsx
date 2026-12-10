import Link from "next/link";
import { IconSearch } from "@tabler/icons-react";
import s from "./landing.module.css";
import AdmissionPass from "./AdmissionPass";
import Logo from "@/components/brand/Logo";
import { SHOW_ABROAD, SHOW_COLLEGES, SHOW_UPDATES } from "@/lib/features";

// Hand-drawn underline under an accent word (drawDelay: start of its draw animation, when it differs
// from the timing in landing.module.css)
export function Underline({ drawDelay }: { drawDelay?: string } = {}) {
  return (
    <svg className={s.ul} viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M3 8 Q 60 1 110 6 T 197 5" {...(drawDelay ? { style: { animationDelay: drawDelay } } : {})} />
    </svg>
  );
}

export function Accent({ children, coral = false }: { children: React.ReactNode; coral?: boolean }) {
  return (
    <span className={`${s.ser} ${coral ? s.serCoral : ""}`}>
      {children}
      <Underline />
    </span>
  );
}

// Line 1 accent: "college." -> "course." -> "scholarship." -> "internship." -> "college.", once.
// All words share one grid cell, so the width of the longest word is reserved (no layout jump).
// Screen readers only hear the static "college."; the rotating words are hidden from them.
// Without motion (or before/after the run) only "college." shows. Timing: landing.module.css.
const ROTATING = ["college.", "course.", "scholarship.", "internship.", "college."];

// While Colleges is on, only "college." -> "course." -> "college.": the site has no scholarship or
// internship sections of its own yet. Same CSS steps (0, 1, then the closing step 4), with the closing
// word brought forward to 3.5s (inline delays), so there is no gap where steps 2 and 3 would be.
function LiveRotatingAccent() {
  return (
    <span className={s.ser}>
      <span className="sr-only">college.</span>
      <span className={s.rotWords} aria-hidden="true">
        <span className={s.rotWord} data-step={0}>
          college.
          <Underline />
        </span>
        <span className={s.rotWord} data-step={1}>
          course.
          <Underline />
        </span>
        <span className={s.rotWord} data-step={4} style={{ animationDelay: "3.5s" }}>
          college.
          <Underline drawDelay="3.65s" />
        </span>
      </span>
    </span>
  );
}

function RotatingAccent() {
  if (SHOW_COLLEGES) return <LiveRotatingAccent />;
  return (
    <span className={s.ser}>
      <span className="sr-only">college.</span>
      <span className={s.rotWords} aria-hidden="true">
        {ROTATING.map((w, i) => (
          <span key={i} className={s.rotWord} data-step={i}>
            {w}
            <Underline />
          </span>
        ))}
      </span>
    </span>
  );
}

// Slim site search under the hero buttons (searches posts: tests, notes, solutions; colleges, courses and
// exams too while Colleges is on). Also used on the student dashboard, under its welcome heading.
export function HeroSearch() {
  return (
    <form action="/search" method="get" role="search" className={`${s.search} ${s.enter}`}>
      <label htmlFor="home-search" className="sr-only">
        {SHOW_COLLEGES ? "Search colleges, exams and tests" : "Search tests and topics"}
      </label>
      <IconSearch aria-hidden="true" size={20} className="shrink-0 text-(--muted)" />
      {/* /search finds colleges, courses and exams too while Colleges is on */}
      <input
        id="home-search"
        name="q"
        type="text"
        placeholder={SHOW_COLLEGES ? "Search colleges, exams or tests" : "Search a test or topic"}
      />
      <button type="submit">Search</button>
    </form>
  );
}

// The hero's small tags while Colleges is on: only true things (Latest openings and Study abroad only
// while their switches are on)
const LIVE_TAGS = [
  "Checked colleges",
  ...(SHOW_UPDATES ? ["Latest openings"] : []),
  "Free to use",
  ...(SHOW_ABROAD ? ["Study abroad"] : []),
];

// finder: the real college finder while SHOW_COLLEGES is on (passed in by app/page.tsx); without it the
// hero shows the sample AdmissionPass exactly as before.
export default function Hero({ finder }: { finder?: React.ReactNode } = {}) {
  return (
    <div className={`${s.wrap} ${s.hero}`}>
      <span className={`${s.blob} ${s.blobA}`} aria-hidden="true" />
      <span className={`${s.blob} ${s.blobB}`} aria-hidden="true" />

      <div className={s.heroText}>
        <Logo variant="animated" className={s.heroLogo} />
        <h1 className={s.h1}>
          <span className={s.line}>
            Find your <RotatingAccent />
          </span>
          <span className={s.line}>
            Crack the <Accent coral>entrance.</Accent>
          </span>
          <span className={s.line}>
            Build your <Accent>career.</Accent>
          </span>
        </h1>
        {SHOW_COLLEGES ? (
          <p className={`${s.lead} ${s.enter}`}>
            {`Colleges with fees, eligibility and entrance exams checked on official pages, practice tests${SHOW_UPDATES ? " and the latest openings" : ""} after Class 12.`}
          </p>
        ) : (
          <p className={`${s.lead} ${s.enter}`}>
            Entrance exam prep for JEE and NEET, scholarships and internships after Class 12. A college finder
            for all of India is coming soon.
          </p>
        )}

        {/* With Colleges on, the buttons open the college list and the Exams hub (real content) instead of
            the /higher hub, whose sections are still "Coming soon" */}
        {SHOW_COLLEGES ? (
          <div className={`${s.cta} ${s.enter}`}>
            <Link href="/colleges" className={`${s.btn} ${s.pri}`}>
              Find a college
            </Link>
            <Link href="/exams" className={`${s.btn} ${s.out}`}>
              Explore entrance exams
            </Link>
          </div>
        ) : (
          <div className={`${s.cta} ${s.enter}`}>
            <Link href="/higher" className={`${s.btn} ${s.pri}`}>
              Explore after Class 12
            </Link>
            <Link href="/opportunities" className={`${s.btn} ${s.out}`}>
              Explore entrance prep
            </Link>
          </div>
        )}

        <HeroSearch />

        {/* With Colleges on, the tags name only sections that have real content (each switched one) */}
        {SHOW_COLLEGES ? (
          <ul className={`${s.stats}${LIVE_TAGS.length >= 4 ? ` ${s.statsFour}` : ""} ${s.enter}`}>
            {LIVE_TAGS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : (
          <ul className={`${s.stats}${SHOW_ABROAD ? ` ${s.statsFour}` : ""} ${s.enter}`}>
            <li>JEE · NEET prep</li>
            <li>Scholarships &amp; internships</li>
            <li>Free to use</li>
            {SHOW_ABROAD && <li>Study abroad</li>}
          </ul>
        )}
      </div>

      {finder ?? <AdmissionPass />}
    </div>
  );
}
