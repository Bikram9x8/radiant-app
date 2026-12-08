// Switches for the tests on the /tests hub. Kept here, not in lib/features.ts, so that while they are off the
// browser bundles shared by every page (the menu imports lib/features.ts) stay byte-identical.

// The stream selector (/tests/stream-selector: intro, the questions and the result). OFF unless explicitly
// "true": while off, its routes return 404 and the hub shows it as "Coming soon". Login is required while it is
// on (middleware.ts).
export const SHOW_STREAM_SELECTOR = process.env.NEXT_PUBLIC_SHOW_STREAM_SELECTOR === "true";

// Saving results of the /tests tests to the database (TestAttempt, ParentConsent). Server only, OFF unless
// explicitly "true". Keep it off until the add_test_attempts migration has been applied: with it off, results are
// shown but never saved, and nothing reads or writes those tables.
export const TESTS_SAVE = process.env.TESTS_SAVE === "true";
