import Link from "next/link";
import s from "./landing.module.css";
import type { CollegeView } from "@/lib/colleges/types";
import { courseGroups } from "@/lib/colleges/courses";
import { NURSING_COURSE_ID, NURSING_PATH } from "@/lib/colleges/nursing";

const MAX = 6;

// Popular courses, under the college cards: only courses that checked colleges offer, those with the most
// colleges first. Each chip opens a real page: the B.Sc. Nursing page, or the college list for that course.
export default function CourseChips({ colleges }: { colleges: CollegeView[] }) {
  const courses = courseGroups(colleges)
    .map((g) => ({ ...g, count: colleges.filter((c) => c.courses.some((k) => k.courseId === g.id)).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, MAX);
  if (courses.length === 0) return null;
  return (
    <>
      <h3 className={`${s.h3} ${s.chipsTitle}`} id="home-courses">
        Popular courses
      </h3>
      <ul className={s.chips} aria-labelledby="home-courses">
        {courses.map((c) => (
          <li key={c.id}>
            <Link className={s.chip} href={c.id === NURSING_COURSE_ID ? NURSING_PATH : `/colleges?course=${c.id}`}>
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
