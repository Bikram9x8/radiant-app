// Feature switches. NEXT_PUBLIC_* values are read at build time and work on both server and client;
// changing one means setting it in the hosting environment and redeploying.

// School Education (CBSE, ICSE, Vocational and School posts). OFF unless explicitly "true":
// while off, School pages and posts redirect (307) to /higher and are hidden from menus,
// search and lists. Nothing is deleted; set NEXT_PUBLIC_SHOW_SCHOOL=true to bring it all back.
export const SHOW_SCHOOL = process.env.NEXT_PUBLIC_SHOW_SCHOOL === "true";

// Study Abroad (/abroad: countries, exams, scholarships). OFF unless explicitly "true":
// while off, every /abroad route returns 404 and there is no menu or footer link.
// Turn it on only when the facts in lib/abroad/* are verified (each with an official source and date).
export const SHOW_ABROAD = process.env.NEXT_PUBLIC_SHOW_ABROAD === "true";

// Colleges (/colleges: college list and college pages, from the College and Course tables).
// OFF unless explicitly "true": while off, every /colleges route returns 404 and the menu and footer
// "Colleges" links keep pointing to /higher. Only VERIFIED colleges and courses are ever shown.
export const SHOW_COLLEGES = process.env.NEXT_PUBLIC_SHOW_COLLEGES === "true";

// Latest updates (/updates and the homepage panel: internships, PhD/MS positions, workshops, fellowships,
// scholarships, exam dates, from the Update table). OFF unless explicitly "true": while off, /updates
// returns 404 and the homepage has no panel. Only VERIFIED items whose deadline has not passed are shown.
// Never set it in env files; turn it on in the hosting environment and redeploy.
export const SHOW_UPDATES = process.env.NEXT_PUBLIC_SHOW_UPDATES === "true";

// "Continue with Google" on the login and sign-up forms. OFF unless explicitly "true". Turn it on only after
// GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set in the hosting environment (lib/auth.ts adds the Google
// provider only when both are there), then redeploy. Google accounts are always students.
export const SHOW_GOOGLE_SIGNIN = process.env.NEXT_PUBLIC_SHOW_GOOGLE_SIGNIN === "true";
