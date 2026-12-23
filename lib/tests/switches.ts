// Switches for the tests on the /tests hub. Kept here, not in lib/features.ts, so that while they are off the
// browser bundles shared by every page (the menu imports lib/features.ts) stay byte-identical.

// The stream selector (/tests/stream-selector: intro, the questions and the result). OFF unless explicitly
// "true": while off, its routes return 404 and the hub shows it as "Coming soon". Login is required while it is
// on (middleware.ts).
export const SHOW_STREAM_SELECTOR = process.env.NEXT_PUBLIC_SHOW_STREAM_SELECTOR === "true";

// The personality test (/tests/personality) and the study habits test (/tests/study-habits). Same rules as the
// stream selector: OFF unless explicitly "true"; while off, their routes return 404 and the hub says "Coming soon".
export const SHOW_PERSONALITY = process.env.NEXT_PUBLIC_SHOW_PERSONALITY === "true";
export const SHOW_STUDY_HABITS = process.env.NEXT_PUBLIC_SHOW_STUDY_HABITS === "true";

// Aptitude practice (the hub card and /tests/aptitude, the list of the published aptitude sets). OFF unless
// explicitly "true": while off, the card says "Coming soon" and /tests/aptitude returns 404. Even while on, only
// PUBLISHED aptitude tests are listed; with none published the card still says "Coming soon". The tests themselves
// are ordinary practice tests at /tests/<id> (published = public, like every practice test).
export const SHOW_APTITUDE = process.env.NEXT_PUBLIC_SHOW_APTITUDE === "true";

// The class-wise tests for Class 5–6, 7–8 and 9–10 (the hub's class picker, /tests/class/*, and the class aptitude
// and reasoning practice tests at /tests/<id>). PAID: OFF unless explicitly "true", and it must stay off until the
// payment check exists (founder, 23 Dec 2026): never set it in env files or on Vercel before then. While off, the
// picker is not shown, /tests/class/* returns 404, and the class MCQ tests can't be opened, started or submitted
// even if one is published by mistake (lib/tests/class-tests/server.ts).
export const SHOW_CLASS_TESTS = process.env.NEXT_PUBLIC_SHOW_CLASS_TESTS === "true";

// Saving results of the /tests tests to the database (TestAttempt, ParentConsent). Server only, OFF unless
// explicitly "true". Keep it off until the add_test_attempts migration has been applied: with it off, results are
// shown but never saved, and nothing reads or writes those tables.
export const TESTS_SAVE = process.env.TESTS_SAVE === "true";
