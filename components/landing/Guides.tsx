import Link from "next/link";
import { allPosts } from "@/lib/blog";
import { formatDate } from "@/lib/abroad/format";
import { SHOW_ABROAD } from "@/lib/features";
import s from "./landing.module.css";

const MAX = 3;

// Guides: the newest blog articles, with one small card each for Study abroad and its scholarships while Study
// abroad is on. Only pages that exist; with nothing to show there is no section.
export default function Guides() {
  const cards = [
    ...allPosts()
      .slice(0, SHOW_ABROAD ? 1 : MAX)
      .map((p) => ({
        href: `/blog/${p.slug}`,
        kind: p.category,
        tint: "var(--tint-sand)",
        title: p.title,
        text: `Updated ${formatDate(p.updated)} · ${p.readingMinutes} min read`,
        go: "Read the guide →",
      })),
    ...(SHOW_ABROAD
      ? [
          { href: "/abroad", kind: "Abroad", tint: "var(--tint-mint)", title: "Study abroad", text: "Country guides with visa money, costs and work rules.", go: "See countries →" },
          // Not "Scholarships": Indian scholarships have no page yet
          { href: "/abroad/scholarships", kind: "Scholarships", tint: "var(--tint-peach)", title: "Scholarships abroad", text: "Scholarships to study abroad, each with its official page.", go: "See scholarships →" },
        ]
      : []),
  ];
  if (cards.length === 0) return null;
  return (
    <section className={`${s.wrap} ${s.section}`} aria-labelledby="home-guides">
      <h2 id="home-guides" className={s.h2}>
        Guides for <span className={s.ser}>students</span>
      </h2>
      <ul className={`${s.guides} m-0 list-none p-0`}>
        {cards.map((c) => (
          <li key={c.href} className="flex">
            <Link href={c.href} className={`${s.sticker} ${s.path} w-full`}>
              <span className={s.kind} style={{ background: c.tint }}>
                {c.kind}
              </span>
              <h3 className={s.h3}>{c.title}</h3>
              <p>{c.text}</p>
              <span className={s.go} aria-hidden="true">
                {c.go}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
