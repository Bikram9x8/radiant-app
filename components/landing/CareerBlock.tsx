import Link from "next/link";
import s from "./landing.module.css";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";

const TYPES = [
  ["Builder", "Engineering, design"],
  ["Thinker", "Science, data"],
  ["Creator", "Media, arts"],
  ["Helper", "Medicine, teaching"],
  ["Leader", "Business, law"],
  ["Organiser", "Finance, admin"],
];

// While the career test is switched off: no button, a "Coming soon" tag instead (unchanged).
// While it is on: the real numbers and a button to /career-test.
export default function CareerBlock() {
  return (
    <div className={s.wrap}>
      <section className={`${s.sticker} ${s.career}`} aria-labelledby="home-career">
        <div>
          <h2 id="home-career" className={s.h2}>
            Which career <span className={s.ser}>suits you?</span>
          </h2>
          {/* Two separate conditionals (no fragment), so the switched-off page is exactly as before */}
          {SHOW_CAREER_TEST ? (
            <p className={s.lead}>
              Answer 30 questions about what you enjoy and 20 short puzzles, and find your interest type, your
              strengths and the courses and exams that match. Free, in about 15 minutes.
            </p>
          ) : (
            <p className={s.lead}>
              Answer 30 quick questions and find your career type, the courses that match it and the colleges that
              offer them. Free, in 10 minutes.
            </p>
          )}
          {SHOW_CAREER_TEST ? (
            <p className={s.careerSoon}>
              <Link href="/career-test" className={`${s.btn} ${s.pri}`}>
                Take the free career test
              </Link>
            </p>
          ) : (
            <p className={s.careerSoon}>
              <span className={`${s.tag} ${s.soon}`}>Coming soon</span>
              The free career test is on its way.
            </p>
          )}
        </div>
        <ul className={s.types} aria-label="Career types">
          {TYPES.map(([name, fields]) => (
            <li key={name}>
              {name}
              <small>{fields}</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
