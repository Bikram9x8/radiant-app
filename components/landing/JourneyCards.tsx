import Link from "next/link";
import s from "./landing.module.css";
import { SHOW_ABROAD, SHOW_COLLEGES, SHOW_UPDATES } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";

const HE = "/courses/higher-education/after-12th";
const STROKE = { fill: "none", stroke: "#115e59", strokeWidth: 2 } as const;

const ICONS = {
  college: (
    <g {...STROKE} strokeLinejoin="round">
      <path d="M3 10 12 5l9 5-9 5z" />
      <path d="M7 12v4c3 2 7 2 10 0v-4" />
    </g>
  ),
  exam: (
    <g {...STROKE} strokeLinecap="round">
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </g>
  ),
  scholarship: (
    <g {...STROKE} strokeLinejoin="round">
      <circle cx="12" cy="9" r="5" />
      <path d="M9 13l-2 8 5-3 5 3-2-8" />
    </g>
  ),
  internship: (
    <g {...STROKE} strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5h6v2" />
    </g>
  ),
  job: (
    <g {...STROKE} strokeLinecap="round">
      <path d="M4 18 10 12l4 4 6-8" />
      <path d="M15 8h5v5" />
    </g>
  ),
  test: (
    <g {...STROKE} strokeLinecap="round">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
    </g>
  ),
  abroad: (
    <g {...STROKE} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <path d="M4 12h16M12 4c2.6 2.4 2.6 13.6 0 16M12 4c-2.6 2.4-2.6 13.6 0 16" />
    </g>
  ),
};

// Added after the others when Study Abroad is switched on
const ABROAD_PATH = {
  title: "Study abroad",
  text: "Country guides, IELTS and scholarships abroad",
  tint: "var(--tint-mint)",
  icon: "abroad",
  href: "/abroad",
} as const;

// href: null = not built yet, shown with "Coming soon" and no link
const PATHS: { title: string; text: string; tint: string; icon: keyof typeof ICONS; href: string | null }[] = [
  { title: "Colleges & courses", text: "Courses and options after Class 12. College search is coming soon.", tint: "var(--tint-teal)", icon: "college", href: "/higher" },
  { title: "Entrance exams", text: "JEE and NEET practice tests, chapter by chapter.", tint: "var(--tint-mint)", icon: "exam", href: "/opportunities" },
  { title: "Scholarships", text: "Central and state schemes, with steps to apply.", tint: "var(--tint-sand)", icon: "scholarship", href: `${HE}/scholarships` },
  { title: "Internships", text: "Openings across India for college students.", tint: "var(--tint-aqua)", icon: "internship", href: `${HE}/internships` },
  { title: "Jobs & careers", text: "Career paths after each degree, and first jobs.", tint: "var(--tint-coral)", icon: "job", href: `${HE}/jobs-careers` },
  { title: "Free career test", text: "Find the career and course that fits you.", tint: "var(--tint-peach)", icon: "test", href: null },
];

// With SHOW_COLLEGES on, every card opens a page with real content, or says "Coming soon" without a link:
// - Colleges & courses: the college list (instead of saying search is coming soon)
// - Entrance exams: the Exams hub
// - Scholarships: scholarships abroad (while Study abroad is on); the scholarship pages are still empty
// - Internships: internships in Latest updates (while it is on); the internship pages are still empty
// - Jobs & careers: still empty, so "Coming soon" with no link
// With SHOW_COLLEGES off the cards stay exactly as they were.
const LIVE_PATHS: typeof PATHS = [
  { ...PATHS[0], text: "College pages with courses, fees, eligibility and entrance exams from official sources.", href: "/colleges" },
  { ...PATHS[1], text: "Which colleges accept each exam, exam dates and practice tests.", href: "/exams" },
  SHOW_ABROAD
    ? { ...PATHS[2], text: "Scholarships to study abroad, each with its official page.", href: "/abroad/scholarships" }
    : { ...PATHS[2], href: null },
  SHOW_UPDATES
    ? { ...PATHS[3], text: "Research internships and openings, each checked on its official page.", href: "/updates?type=Internship" }
    : { ...PATHS[3], href: null },
  { ...PATHS[4], href: null },
  PATHS[5],
];

// The "Free career test" card opens /career-test while the career test is switched on ("Coming soon" while off)
const withCareerTest = (list: typeof PATHS): typeof PATHS =>
  SHOW_CAREER_TEST ? list.map((p) => (p.icon === "test" ? { ...p, href: "/career-test" } : p)) : list;

export default function JourneyCards({ abroad = false }: { abroad?: boolean }) {
  const base = withCareerTest(SHOW_COLLEGES ? LIVE_PATHS : PATHS);
  const paths = abroad ? [...base, ABROAD_PATH] : base;
  return (
    <section className={`${s.wrap} ${s.section}`} aria-labelledby="home-journey">
      <h2 id="home-journey" className={s.h2}>
        Everything after <span className={s.ser}>Class 12</span>
      </h2>
      <p className={s.lead}>Pick where you are in your journey.</p>

      <ul className={`${s.paths}${abroad ? ` ${s.pathsMany}` : ""} m-0 list-none p-0`}>
        {paths.map((p) => {
          const inner = (
            <>
              <span className={s.ico} style={{ background: p.tint }} aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" focusable="false">
                  {ICONS[p.icon]}
                </svg>
              </span>
              <h3 className={s.h3}>{p.title}</h3>
              <p>{p.text}</p>
              {p.href ? (
                <span className={s.go} aria-hidden="true">
                  Explore →
                </span>
              ) : (
                <span className={`${s.tag} ${s.soon} mt-auto self-start`}>Coming soon</span>
              )}
            </>
          );
          return (
            <li key={p.title} className="flex">
              {p.href ? (
                <Link href={p.href} className={`${s.sticker} ${s.path} w-full`}>
                  {inner}
                </Link>
              ) : (
                <div className={`${s.sticker} ${s.path} w-full`}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
