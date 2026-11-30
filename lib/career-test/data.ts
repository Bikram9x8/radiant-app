// Career test content, copied VERBATIM from the approved prototype (data/career-test/prototype.dc.html,
// <script> block): TYPES, QA, QB, AREAS, DIR, LEVELS, LIK. Only TypeScript types were added.
// Part A (QA) is the O*NET Mini Interest Profiler, word for word, in its original order:
// "Part A includes information from the O*NET Career Exploration Tools by the U.S. Department of Labor,
// Employment and Training Administration (USDOL/ETA)." Do not reword these items.
// Pure data: safe on server and client.

/** The six RIASEC interest types */
export type TypeKey = "R" | "I" | "A" | "S" | "E" | "C";
/** The four aptitude areas: Numerical, Logical, Verbal, Spatial */
export type AreaKey = "N" | "L" | "V" | "S";
/** Class level chosen on the intro page */
export type LevelKey = "9-10" | "11-12" | "grad";

export const TYPES: Record<TypeKey, { n: string; d: string; c: string }> = {
  R: { n: "Realistic", d: "hands-on doer", c: "#B8461A" },
  I: { n: "Investigative", d: "thinker and problem-solver", c: "#2563A8" },
  A: { n: "Artistic", d: "creator", c: "#9D3A6E" },
  S: { n: "Social", d: "helper and teacher", c: "#0E766D" },
  E: { n: "Enterprising", d: "leader and persuader", c: "#B45309" },
  C: { n: "Conventional", d: "organiser", c: "#475569" },
};

/** Part A: 30 interest items as [activity, type], in the O*NET order */
export const QA: [string, TypeKey][] = [
  ["Build kitchen cabinets", "R"],
  ["Develop a new medicine", "I"],
  ["Write books or plays", "A"],
  ["Help people with personal or emotional problems", "S"],
  ["Manage a department within a large company", "E"],
  ["Install software across computers on a large network", "C"],
  ["Repair household appliances", "R"],
  ["Study ways to reduce water pollution", "I"],
  ["Compose or arrange music", "A"],
  ["Give career guidance to people", "S"],
  ["Start your own business", "E"],
  ["Operate a calculator", "C"],
  ["Assemble electronic parts", "R"],
  ["Conduct chemical experiments", "I"],
  ["Create special effects for movies", "A"],
  ["Perform rehabilitation therapy", "S"],
  ["Negotiate business contracts", "E"],
  ["Keep shipping and receiving records", "C"],
  ["Drive a truck to deliver packages to offices and homes", "R"],
  ["Examine blood samples using a microscope", "I"],
  ["Paint sets for plays", "A"],
  ["Do volunteer work at a non-profit organization", "S"],
  ["Market a new line of clothing", "E"],
  ["Inventory supplies using a hand-held computer", "C"],
  ["Test the quality of parts before shipment", "R"],
  ["Develop a way to better predict the weather", "I"],
  ["Write scripts for movies or television shows", "A"],
  ["Teach a high-school class", "S"],
  ["Sell merchandise at a department store", "E"],
  ["Stamp, sort, and distribute mail for an organization", "C"],
];

/** Part B: 20 aptitude questions as [area, question, options (A–D), index of the correct option] */
export const QB: [AreaKey, string, [string, string, string, string], number][] = [
  ["N", "A shirt costs ₹800 after a 20% discount. What was its original price?", ["₹960", "₹1,000", "₹1,040", "₹1,100"], 1],
  ["N", "What comes next: 3, 6, 12, 24, ?", ["30", "36", "48", "52"], 2],
  ["N", "What is the average of 12, 15, 18, 21 and 24?", ["16", "18", "19", "20"], 1],
  ["N", "A train covers 180 km in 3 hours. At the same speed, how long will it take to cover 300 km?", ["4 hours", "4.5 hours", "5 hours", "6 hours"], 2],
  ["N", "Boys and girls in a class are in the ratio 3 : 2. If there are 40 students, how many are girls?", ["12", "16", "20", "24"], 1],
  ["L", "All doctors are graduates. Rahul is a doctor. Which statement must be true?", ["Rahul is a graduate", "All graduates are doctors", "Rahul is not a graduate", "Cannot be decided"], 0],
  ["L", "If CAT is written as DBU, how is DOG written?", ["EPH", "EOH", "DPH", "FQI"], 0],
  ["L", "Which word is the odd one out: Apple, Mango, Potato, Banana?", ["Apple", "Mango", "Potato", "Banana"], 2],
  ["L", "Ravi walks 4 km north, then 3 km east. How far is he from where he started?", ["5 km", "6 km", "7 km", "1 km"], 0],
  ["L", "A is taller than B, and C is shorter than B. Who is the shortest?", ["A", "B", "C", "Cannot be decided"], 2],
  ["V", "Which word means the same as “abundant”?", ["Scarce", "Plentiful", "Tiny", "Silent"], 1],
  ["V", "Which word means the opposite of “ancient”?", ["Old", "Historic", "Modern", "Ruined"], 2],
  ["V", "Doctor is to hospital as teacher is to …", ["Book", "School", "Student", "Lesson"], 1],
  ["V", "Which spelling is correct?", ["Neccessary", "Necessary", "Necesary", "Neccesary"], 1],
  ["V", "Fill in the blank: “She has been studying ___ two hours.”", ["since", "for", "from", "by"], 1],
  ["S", "A cube painted red on every face is cut into 27 equal small cubes. How many small cubes have no paint at all?", ["0", "1", "6", "8"], 1],
  ["S", "What is the angle between the hour and minute hands of a clock at 3:00?", ["60°", "90°", "120°", "180°"], 1],
  ["S", "Which capital letter looks the same in a mirror held beside it?", ["F", "A", "R", "J"], 1],
  ["S", "You face north, turn 90° clockwise, then turn 180°. Which way do you face now?", ["North", "East", "South", "West"], 3],
  ["S", "A square has both its diagonals drawn. How many triangles can you count in it?", ["4", "6", "8", "10"], 2],
];

export const AREAS: Record<AreaKey, { n: string; c: string }> = {
  N: { n: "Numerical", c: "#0E766D" },
  L: { n: "Logical", c: "#2563A8" },
  V: { n: "Verbal", c: "#F97350" },
  S: { n: "Spatial", c: "#B8461A" },
};

/** Career directions per type: s = stream (Class 9–10), later = courses, ex = exams, g = fields (graduates) */
export const DIR: Record<TypeKey, { s: string; later: string[]; ex: string; g: string[] }> = {
  R: { s: "Non-medical (PCM)", later: ["B.Tech: mechanical, civil, electrical", "Polytechnic diploma", "NDA (defence)"], ex: "JEE Main · NDA", g: ["Engineering roles", "M.Tech", "Defence services"] },
  I: { s: "Medical (PCB) or Non-medical (PCM)", later: ["MBBS, B.Sc Nursing, B.Pharm", "B.Sc in sciences", "B.Tech CSE or BCA"], ex: "NEET · JEE Main · CUET", g: ["Research and M.Sc", "Data and lab roles", "Healthcare"] },
  A: { s: "Humanities, or any stream with arts electives", later: ["B.Des (design)", "BFA or B.A. Journalism", "Animation and media"], ex: "NID · NIFT · UCEED · CUET", g: ["Design and media", "Content and writing", "M.A. or MFA"] },
  S: { s: "Medical (PCB) or Humanities", later: ["B.Sc Nursing", "BPT (physiotherapy)", "B.A. Psychology"], ex: "Nursing entrance exams · NEET · CUET", g: ["Nursing and healthcare", "Teaching (B.Ed)", "Counselling or MSW"] },
  E: { s: "Commerce, or any stream", later: ["BBA", "BA LLB (law)", "B.Com"], ex: "IPMAT · CLAT · CUET", g: ["Sales and management", "Your own business", "MBA (CAT)"] },
  C: { s: "Commerce or Non-medical", later: ["B.Com with CA or CS", "BCA", "Banking and finance"], ex: "CA Foundation · CUET", g: ["Accounts and banking", "IT support and data", "M.Com"] },
};

export const LEVELS: [LevelKey, string][] = [
  ["9-10", "Class 9–10"],
  ["11-12", "Class 11–12"],
  ["grad", "Graduate"],
];

/** The answer scale for Part A: index = points (0–4) */
export const LIK = ["Strongly dislike", "Dislike", "Unsure", "Like", "Strongly like"];

/** Interest types in tie-break order (R, I, A, S, E, C) */
export const TYPE_ORDER: TypeKey[] = ["R", "I", "A", "S", "E", "C"];
/** Aptitude areas in display order */
export const AREA_ORDER: AreaKey[] = ["N", "L", "V", "S"];
/** 30 interest items + 20 aptitude questions */
export const TOTAL_QUESTIONS = QA.length + QB.length;
