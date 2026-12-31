import Link from "next/link";
import type { UpdateView } from "@/lib/updates/format";
import UpdateCard from "./UpdateCard";
import u from "./updates.module.css";

// "Latest updates" on the homepage (only while SHOW_UPDATES is on; app/page.tsx loads this file only then).
// Only items that suit school and UG students (lib/updates/format.ts forSchoolOrUg); with none open, the
// homepage has no block at all. /updates lists everything.
export default function HomeUpdates({ items }: { items: UpdateView[] }) {
  if (items.length === 0) return null;
  return (
    <section className={u.home} aria-labelledby="home-updates">
      <div className={u.homeHead}>
        <h2 id="home-updates" className={u.homeTitle}>
          Latest <span className={u.ser}>updates</span>
        </h2>
        <Link className={u.all} href="/updates">
          See all updates →
        </Link>
      </div>
      <ul className={u.homeList}>
        {items.map((x) => (
          <li key={x.slug}>
            <UpdateCard item={x} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}
