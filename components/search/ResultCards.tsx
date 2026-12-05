import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowRight, IconClipboardText, IconFileText, IconSchool, IconSpeakerphone } from "@tabler/icons-react";
import g from "./search.module.css";
import { badgeTone } from "@/lib/colleges/card";
import type { CollegeHit, ExamHit, UpdateHit } from "@/lib/search";
import { deadlineLabel } from "@/lib/updates/format";

// Result cards for /search (server components, no client code). The whole card is the link; hover lifts it
// and turns its border teal, keyboard focus gets a clear outline, and with reduced motion nothing moves
// (search.module.css). Colleges get a monogram badge in our theme (never a real logo); exams and updates
// get a matching icon badge.

const escapeRe = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The text with every search word marked in teal. Plain React text nodes: nothing is parsed as HTML. */
export function Highlight({ text, q }: { text: string; q: string }) {
  const words = [...new Set(q.toLowerCase().split(/\s+/).filter(Boolean))];
  if (words.length === 0) return <>{text}</>;
  // Longer words first, so "chandigarh" wins over "chan"; a capturing group keeps the matches in split()
  const re = new RegExp(`(${words.sort((a, b) => b.length - a.length).map(escapeRe).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className={g.hit}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Small icon badge for a result type (also used beside the group headings) */
export function TypeIcon({ type, size = "row" }: { type: "college" | "exam" | "update" | "post"; size?: "row" | "head" }) {
  const Icon = { college: IconSchool, exam: IconClipboardText, update: IconSpeakerphone, post: IconFileText }[type];
  return (
    <span className={`${g.icon} ${g[`icon_${type}`]} ${size === "head" ? g.iconHead : ""}`} aria-hidden="true">
      <Icon size={size === "head" ? 16 : 22} stroke={2} />
    </span>
  );
}

function Card({ href, badge, children }: { href: string; badge: ReactNode; children: ReactNode }) {
  return (
    <Link href={href} className={g.row}>
      {badge}
      <span className={g.body}>{children}</span>
      <IconArrowRight size={20} aria-hidden="true" className={g.arrow} />
    </Link>
  );
}

export function CollegeCard({ c, q }: { c: CollegeHit; q: string }) {
  const tone = badgeTone(c.slug);
  return (
    <Card
      href={`/colleges/${c.slug}`}
      badge={
        <span
          className={g.badge}
          data-len={Math.min(c.monogram.length, 5)}
          style={{ background: tone.bg, color: tone.fg }}
          aria-hidden="true"
        >
          {c.monogram}
        </span>
      }
    >
      <span className={g.name}>
        <Highlight text={c.name} q={q} />
      </span>
      {c.place && <span className={g.sub}>{c.place}</span>}
      {c.chips.length > 0 && (
        <span className={g.chips}>
          {c.chips.map((chip) => (
            <span key={chip} className={g.chip}>
              {chip}
            </span>
          ))}
        </span>
      )}
      {c.courses.length > 0 && (
        <span className={g.courses}>
          Courses: <Highlight text={c.courses.join(" · ")} q={q} />
        </span>
      )}
    </Card>
  );
}

export function ExamCard({ e, q }: { e: ExamHit; q: string }) {
  return (
    <Card href={`/colleges/exam/${e.slug}`} badge={<TypeIcon type="exam" />}>
      <span className={g.name}>
        <Highlight text={e.name} q={q} />
      </span>
      <span className={g.sub}>
        {e.colleges} checked {e.colleges === 1 ? "college accepts" : "colleges accept"} it
      </span>
    </Card>
  );
}

export function UpdateCard({ u, q }: { u: UpdateHit; q: string }) {
  return (
    <Card href={`/updates?type=${encodeURIComponent(u.type)}`} badge={<TypeIcon type="update" />}>
      <span className={g.kicker}>
        {u.type} · {deadlineLabel(u.deadline)}
      </span>
      <span className={g.name}>
        <Highlight text={u.title} q={q} />
      </span>
      <span className={g.sub}>{u.organisation}</span>
    </Card>
  );
}
