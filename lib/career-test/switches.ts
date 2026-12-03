// Career test switches. Kept here, not in lib/features.ts, so that while they are off the browser bundles
// shared by every page (the menu imports lib/features.ts) stay byte-identical.

// The career test (/career-test: intro, the 50 questions and the result). OFF unless explicitly "true":
// while off, every /career-test route returns 404, the homepage keeps its "Coming soon" career-test card
// and section, and nothing is added to the sitemap. Login is required while it is on (middleware.ts).
export const SHOW_CAREER_TEST = process.env.NEXT_PUBLIC_SHOW_CAREER_TEST === "true";

// Saving career test results to the database (CareerTestAttempt). Server only, OFF unless explicitly "true".
// Keep it off until the add_career_test migration has been applied: with it off, results are shown but
// never saved, and nothing reads or writes the CareerTestAttempt table.
export const CAREER_TEST_SAVE = process.env.CAREER_TEST_SAVE === "true";
