// "Which class are you in?" on the student sign-up form and the /welcome step after Google sign-in.
// Stored in StudentProfile.classLevel; older accounts have none (null). The values match the career
// test's groups: Class 9-10, Class 11-12 and after Class 12.
export const CLASS_LEVELS = [
  { value: "CLASS_9_10", label: "Class 9–10" },
  { value: "CLASS_11_12", label: "Class 11–12" },
  { value: "CLASS_12_PASSED", label: "Passed Class 12" },
  { value: "IN_COLLEGE", label: "In college" },
] as const;

export type ClassLevel = (typeof CLASS_LEVELS)[number]["value"];

export function isClassLevel(value: unknown): value is ClassLevel {
  return typeof value === "string" && CLASS_LEVELS.some((c) => c.value === value);
}
