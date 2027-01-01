// The small shapes the two college finders (homepage ticket and /colleges) send to the browser: only what they
// filter on and show. Everything else, source links included, stays on the server. Pure functions.
import { courseGroups } from "./courses";
import { examsInUse } from "./exams";
import { courseFee, type ShownFee } from "./finder";
import type { CollegeView, SourceRef } from "./types";

export type FinderCourse = {
  courseId: string;
  entranceExams: string[];
  fee: ShownFee | null;
};

/** One college in the homepage finder */
export type FinderCollege = {
  slug: string;
  name: string;
  shortName: string | null;
  city: string | null;
  state: string | null;
  type: string | null;
  courses: FinderCourse[];
};

/** One college in the /colleges list */
export type ListCollege = Omit<FinderCollege, "courses"> & {
  approvedBy: string[];
  naacGrade: string | null;
  courses: (FinderCourse & { stream: string | null; level: string | null })[];
};

const basics = (c: CollegeView) => ({ slug: c.slug, name: c.name, shortName: c.shortName, city: c.city, state: c.state, type: c.type });

function toFinderCollege(c: CollegeView): FinderCollege {
  return {
    ...basics(c),
    courses: c.courses.map((k) => ({ courseId: k.courseId, entranceExams: k.entranceExams, fee: courseFee(k)?.shown ?? null })),
  };
}

/** Everything the homepage finder needs (the homepage and the student dashboard show it) */
export const finderProps = (colleges: CollegeView[]) => ({
  colleges: colleges.map(toFinderCollege),
  courses: courseGroups(colleges),
  exams: examsInUse(colleges),
});

export function toListCollege(c: CollegeView): ListCollege {
  return {
    ...basics(c),
    approvedBy: c.approvedBy,
    naacGrade: c.naacGrade,
    courses: c.courses.map((k) => ({
      courseId: k.courseId,
      stream: k.stream,
      level: k.level,
      entranceExams: k.entranceExams,
      fee: courseFee(k)?.shown ?? null,
    })),
  };
}

/** What /api/colleges/<slug>/sources answers when "Sources" is opened on a college in the list */
export type CollegeSources = {
  officialWebsite: string | null;
  items: { label: string; src: SourceRef | null }[];
  /** The fee's source for each course, by course_id (the list names the one whose fee it shows) */
  fees: Record<string, SourceRef>;
};
