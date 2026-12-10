// Extra text for the printed career test report (Download full report). Plain, encouraging wording for
// students; nothing here is a score or a label of ability. Pure data.
import type { AreaKey, LevelKey, TypeKey } from "./data";
import type { AptitudeLevel } from "./score";

/** What each interest type usually enjoys */
export const TYPE_ABOUT: Record<TypeKey, string> = {
  R: "You like practical, hands-on work: building, repairing, using tools and machines, or working outdoors.",
  I: "You like finding out how things work: asking questions, experimenting, analysing and solving problems.",
  A: "You like creating: writing, design, music, art, film and other work with room for your own ideas.",
  S: "You like working with people: helping, teaching, caring for others and making a difference to them.",
  E: "You like leading and persuading: starting things, selling ideas, organising people and taking decisions.",
  C: "You like order and detail: working with records, numbers and systems, and getting things exactly right.",
};

/** A practice tip per aptitude area and level */
export const TIPS: Record<AreaKey, Record<AptitudeLevel, string>> = {
  N: {
    Strong: "Keep it sharp with timed practice sets; exams such as JEE, CUET and CAT reward quick, accurate arithmetic.",
    Average: "Practise 10 questions a week on percentages, ratios, averages and speed, and check every mistake.",
    "Needs practice": "Start with the basics (percentages, ratios, averages). Fifteen minutes a day builds speed quickly.",
  },
  L: {
    Strong: "Try puzzles, coding problems and reasoning sections of past entrance papers to stretch yourself.",
    Average: "Practise series, codes, directions and statements; draw a quick diagram before you answer.",
    "Needs practice": "Read each statement slowly and write down what you know for sure before choosing an answer.",
  },
  V: {
    Strong: "Read widely (newspapers, essays, fiction) and try writing short pieces; debating helps too.",
    Average: "Learn five new words a week with example sentences, and read one longer article every day.",
    "Needs practice": "Read something you enjoy for 15 minutes a day and look up words you don't know.",
  },
  S: {
    Strong: "Try geometry problems, 3D puzzles, sketching or model-making; design and engineering use this skill.",
    Average: "Practise mirror images, rotations and paper-folding questions; drawing the shape helps.",
    "Needs practice": "Use real objects: fold paper, turn a cube in your hand, then picture it with your eyes closed.",
  },
};

/** Next steps per class level */
export const NEXT_STEPS: Record<LevelKey, string[]> = {
  "9-10": [
    "Talk about your result with your parents and teachers before you choose a stream.",
    "Try a club, project or short course in your top interest area this year.",
    "Look up the courses listed under each direction to see what they involve.",
    "Book a free counselling call with UrNextMove if you want help choosing your stream.",
  ],
  "11-12": [
    "Shortlist two or three courses from your directions and check their eligibility.",
    "Note the entrance exams for those courses and their application dates.",
    "Look at colleges that offer the courses or accept the exams on UrNextMove.",
    "Book a free counselling call with UrNextMove to plan your applications.",
  ],
  grad: [
    "Shortlist the fields that interest you most and the roles or degrees in them.",
    "Look for internships, projects or short courses to try a field before you commit.",
    "Check entrance exams for postgraduate options (for example CAT for an MBA).",
    "Book a free counselling call with UrNextMove to talk through your options.",
  ],
};

export const ABOUT_TEST = [
  "Part A has 30 activities written for your class group (Class 9–10, Class 11–12 or graduates). You said how much you would like each one; each of the six interest types (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) gets 0 to 20 points. Your interest code is your two highest types.",
  "Part B has 20 short reasoning questions, five each in numbers, logic, words and shapes. Each area gets 0 to 5: 4–5 Strong, 2–3 Average, 0–1 Needs practice. It is not an IQ test and gives no IQ score.",
  "Directions come from your top three interest types and your class. They are starting points to explore.",
];
