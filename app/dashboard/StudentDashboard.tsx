import Link from "next/link";
import type { ReactNode } from "react";
import {
  IconArrowRight,
  IconBook,
  IconBook2,
  IconCertificate,
  IconClipboardList,
  IconFileText,
  IconPackage,
  IconSchool,
  IconTargetArrow,
  IconTool,
} from "@tabler/icons-react";
import AdmissionPass from "@/components/landing/AdmissionPass";
import { Accent, HeroSearch } from "@/components/landing/Hero";
import RevealOnScroll from "@/components/landing/RevealOnScroll";
import s from "@/components/landing/landing.module.css";
import d from "./dashboard.module.css";
import { SHOW_SCHOOL } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";

// The student dashboard, in the homepage's style (components/landing): the same hero, journey cards,
// list rows, career block, buttons, fonts and animations (one-time rise and underline draw, scroll reveal,
// card lift), all off with reduced motion. Only what the homepage has no class for is in dashboard.module.css.

type RecentApplication = {
  id: string;
  status: string;
  appliedAt: Date;
  opportunity: {
    id: string;
    title: string;
    company: { companyName: string } | null;
  };
};

const STROKE = { fill: "none", stroke: "#115e59", strokeWidth: 2 } as const;

// Journey-card icons, drawn like the homepage's
const ICONS = {
  school: (
    <g {...STROKE} strokeLinejoin="round">
      <path d="M4 20V9l8-5 8 5v11" />
      <path d="M9 20v-6h6v6" />
    </g>
  ),
  higher: (
    <g {...STROKE} strokeLinejoin="round">
      <path d="M3 10 12 5l9 5-9 5z" />
      <path d="M7 12v4c3 2 7 2 10 0v-4" />
    </g>
  ),
  tests: (
    <g {...STROKE} strokeLinecap="round">
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </g>
  ),
  career: (
    <g {...STROKE} strokeLinecap="round">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
    </g>
  ),
};

const ALL_QUICK_LINKS: { href: string; label: string; desc: string; tint: string; icon: keyof typeof ICONS }[] = [
  { href: "/school", label: "School Education", desc: "Pick your board and class", tint: "var(--tint-teal)", icon: "school" },
  { href: "/higher", label: "Higher Education", desc: "Choose where you are in your studies", tint: "var(--tint-mint)", icon: "higher" },
  { href: "/opportunities", label: "Tests", desc: "Test series, chapter tests and DPPs", tint: "var(--tint-sand)", icon: "tests" },
  ...(SHOW_CAREER_TEST
    ? [{ href: "/career-test", label: "Career Test", desc: "Find the stream, courses and fields that fit you", tint: "var(--tint-peach)", icon: "career" as const }]
    : []),
];

const ALL_LINK_GROUPS = [
  {
    label: "Tests",
    tint: "var(--tint-sand)",
    links: [
      { href: "/opportunities", label: "Test Series", Icon: IconFileText },
      { href: "/search?division=CBSE_SAMPLE_PAPERS", label: "CBSE Sample Papers", Icon: IconCertificate },
      { href: "/opportunities?division=DPP", label: "DPP", Icon: IconClipboardList },
      { href: "/opportunities?division=BOARD_LEVEL_TEST", label: "Board Level Test", Icon: IconSchool },
      { href: "/opportunities?division=CHAPTER_WISE_TEST", label: "Chapter Wise Test", Icon: IconBook },
    ],
  },
  {
    label: "Study material",
    tint: "var(--tint-teal)",
    links: [
      { href: "/search?division=NCERT_SOLUTION", label: "NCERT Solution", Icon: IconBook2 },
      { href: "/search?division=STUDY_PACKAGE", label: "Study Package", Icon: IconPackage },
    ],
  },
  {
    label: "Career",
    tint: "var(--tint-coral)",
    links: [
      { href: "/search?division=SKILL_BUILDING", label: "Skill Building", Icon: IconTool },
      { href: "/search?division=CAREER_COUNSELING", label: "Career Counseling", Icon: IconTargetArrow },
    ],
  },
];

// School Education switched off (lib/features.ts): no School card, and no links to School material
// (NCERT solutions, CBSE sample papers, study packages, board-level tests). Empty groups are dropped.
const SCHOOL_LINK_HREFS = [
  "/school",
  "/search?division=NCERT_SOLUTION",
  "/search?division=CBSE_SAMPLE_PAPERS",
  "/search?division=STUDY_PACKAGE",
  "/opportunities?division=BOARD_LEVEL_TEST",
];
const quickLinks = SHOW_SCHOOL ? ALL_QUICK_LINKS : ALL_QUICK_LINKS.filter((l) => !SCHOOL_LINK_HREFS.includes(l.href));
const linkGroups = SHOW_SCHOOL
  ? ALL_LINK_GROUPS
  : ALL_LINK_GROUPS.map((g) => ({ ...g, links: g.links.filter((l) => !SCHOOL_LINK_HREFS.includes(l.href)) })).filter(
      (g) => g.links.length > 0,
    );

// The steps an application moves through, in order
const TRACK = [
  { status: "APPLIED", label: "Applied" },
  { status: "SHORTLISTED", label: "Shortlisted" },
  { status: "SELECTED", label: "Selected" },
];

function ApplicationTrack({ status }: { status: string }) {
  const reached = TRACK.findIndex((step) => step.status === status);

  // Rejected isn't a step on the way to Selected, so it gets no track
  if (reached === -1) {
    const label = status.charAt(0) + status.slice(1).toLowerCase();
    return <p className="text-sm font-semibold text-(--muted)">{label}</p>;
  }

  return (
    <div className="flex items-center gap-3">
      <div aria-hidden="true" className="flex w-28 shrink-0 items-center">
        {TRACK.map((step, i) => (
          <div key={step.status} className={`flex items-center ${i === 0 ? "" : "flex-1"}`}>
            {i > 0 && <span className={`h-0.5 flex-1 ${i <= reached ? "bg-(--teal)" : "bg-(--line)"}`} />}
            <span
              className={`h-3 w-3 rounded-full border-2 ${
                i <= reached ? "border-(--teal) bg-(--teal)" : "border-(--btn-line) bg-white"
              }`}
            />
          </div>
        ))}
      </div>
      <p className="text-sm font-semibold text-(--teal-dark)">{TRACK[reached].label}</p>
    </div>
  );
}

export default function StudentDashboard({
  fullName,
  applications,
  careerTest,
  myTests,
  finder,
}: {
  fullName?: string | null;
  applications: RecentApplication[];
  /** "My career test" card (only while the career test is switched on) */
  careerTest?: ReactNode;
  /** "My tests": the student's own saved test results (only while saving is on) */
  myTests?: ReactNode;
  /** The homepage's college finder (while Colleges is live); without it, the homepage's sample pass */
  finder?: ReactNode;
}) {
  const firstName = fullName?.trim().split(/\s+/)[0];

  return (
    <div className={`${s.landing} flex-1`}>
      {/* Welcome: the homepage hero, with the homepage's own search bar and college finder (Hero.tsx) */}
      <div className={`${s.wrap} ${s.hero}`}>
        <span className={`${s.blob} ${s.blobA}`} aria-hidden="true" />
        <span className={`${s.blob} ${s.blobB}`} aria-hidden="true" />

        <div className={s.heroText}>
          {/* The student's name in a small line above the headline, so a long name never crowds it */}
          <p className={`${d.hello} ${s.enter}`}>{firstName ? `Hi, ${firstName}` : "Hi there"}</p>
          <h1 className={s.h1}>
            <span className={s.line}>
              Welcome <Accent>back.</Accent>
            </span>
            <span className={s.line}>
              Practise <Accent coral>today.</Accent>
            </span>
            <span className={s.line}>
              Build your <Accent>career.</Accent>
            </span>
          </h1>
          <p className={`${s.lead} ${s.enter}`}>Practice tests, career tools, and more — all in one place.</p>
          <div className={`${s.cta} ${s.enter}`}>
            {SHOW_CAREER_TEST ? (
              <Link href="/career-test" className={`${s.btn} ${s.pri}`}>
                Take the career test
              </Link>
            ) : (
              <Link href="/opportunities" className={`${s.btn} ${s.pri}`}>
                Browse tests
              </Link>
            )}
            <Link href="/profile" className={`${s.btn} ${s.out}`}>
              Edit profile
            </Link>
          </div>
          <HeroSearch />
        </div>

        {finder ?? <AdmissionPass />}
      </div>

      {/* Quick links: the homepage's journey cards */}
      <section className={`${s.wrap} ${s.section}`} aria-labelledby="quick-links" style={{ marginTop: 0 }}>
        <h2 id="quick-links" className={s.h2}>
          Where to <span className={s.ser}>next?</span>
        </h2>
        <ul className={`${s.paths} m-0 list-none p-0`}>
          {quickLinks.map((l) => (
            <li key={l.href} className="flex">
              <Link href={l.href} className={`${s.sticker} ${s.path} w-full`}>
                <span className={s.ico} style={{ background: l.tint }} aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" focusable="false">
                    {ICONS[l.icon]}
                  </svg>
                </span>
                <h3 className={s.h3}>{l.label}</h3>
                <p>{l.desc}</p>
                <span className={s.go} aria-hidden="true">
                  Explore →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent applications and Practice and study: the homepage's "Recently added" layout */}
      <section className={`${s.wrap} ${s.section}`} aria-labelledby="recent-applications">
        <div className={s.recentGrid}>
          <div>
            <div className={s.recentHead}>
              <h2 id="recent-applications" className={s.h2}>
                Recent <span className={s.ser}>applications</span>
              </h2>
              <Link href="/my-applications" className={s.viewAll}>
                My Applications →
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className={`${s.sticker} ${d.empty}`}>
                <p>You haven&apos;t applied to anything yet.</p>
                <Link href="/opportunities" className={`${s.btn} ${s.pri}`}>
                  Browse opportunities
                </Link>
              </div>
            ) : (
              <ul className={`${s.sticker} ${s.recentList}`}>
                {applications.map((app) => (
                  <li key={app.id} className={d.appRow}>
                    <span className="min-w-0">
                      <Link href={`/opportunities/${app.opportunity.id}`}>{app.opportunity.title}</Link>
                      <small>
                        {app.opportunity.company?.companyName
                          ? `${app.opportunity.company.companyName}, applied `
                          : "Applied "}
                        {app.appliedAt.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Kolkata",
                        })}
                      </small>
                    </span>
                    <ApplicationTrack status={app.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside aria-labelledby="practice-and-study" className={`${s.sticker} ${d.panel}`}>
            <h2 id="practice-and-study">Practice and study</h2>
            {linkGroups.map((group) => (
              <div key={group.label} className={d.group}>
                <h3>{group.label}</h3>
                <ul>
                  {group.links.map(({ href, label, Icon }) => (
                    <li key={label}>
                      <Link href={href}>
                        <span aria-hidden="true" className={d.linkIco} style={{ background: group.tint }}>
                          <Icon size={18} stroke={2} color="#115e59" />
                        </span>
                        {label}
                        <IconArrowRight size={16} aria-hidden="true" className={s.arrow} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </aside>
        </div>
      </section>

      {careerTest}
      {myTests}
      <div className={d.end} aria-hidden="true" />
      <RevealOnScroll />
    </div>
  );
}
