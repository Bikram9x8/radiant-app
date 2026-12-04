// Career test interest items for graduates and final-year college students (draft, batch 3). Our own wording,
// written for 20–25 year olds in India: at most 12 words each, real work tasks they can picture (office, field, lab,
// startup, NGO, government job, freelancing). Nothing imports this file yet, so the live test is unchanged.
// Same shape as QA in data.ts ([activity, RIASEC type]), so scoreInterests() works on it without changes:
// 30 items, 5 per type, in the same repeating order R, I, A, S, E, C.
// Pure data: safe on server and client.
import type { TypeKey } from "./data";

/** Part A for graduates: 30 interest items as [activity, type] */
export const QA_GRAD: [string, TypeKey][] = [
  ["Install and test machines at a factory or plant", "R"],
  ["Analyse survey data to find out what customers really want", "I"],
  ["Create the logo and brand identity for a new startup", "A"],
  ["Train new staff in their first week at your office", "S"],
  ["Pitch your startup idea to investors for funding", "E"],
  ["Prepare GST returns and balance sheets for a small firm", "C"],

  ["Survey land and mark plots on a construction site", "R"],
  ["Run tests on soil or water samples in a lab", "I"],
  ["Plan posts and captions for a brand's social media page", "A"],
  ["Counsel students about stress before their final exams", "S"],
  ["Negotiate a deal with a supplier to cut costs", "E"],
  ["Audit invoices and bills to catch errors in payments", "C"],

  ["Inspect electrical lines and repair faults in the field", "R"],
  ["Study research papers to test a new idea", "I"],
  ["Direct a documentary film about life in a small town", "A"],
  ["Run health and hygiene sessions in villages for an NGO", "S"],
  ["Grow sales for a shop or brand in your city", "E"],
  ["Maintain stock registers and purchase files for an office", "C"],

  ["Operate cranes or heavy equipment on a project site", "R"],
  ["Test which factors really drive a company's sales", "I"],
  ["Plan the layout and interiors of a café or home", "A"],
  ["Guide job seekers on CVs and interview preparation", "S"],
  ["Launch a new product and plan its marketing campaign", "E"],
  ["Check that a government file follows every rule and step", "C"],

  ["Assemble and test circuit boards or hardware prototypes", "R"],
  ["Investigate why a software system keeps crashing", "I"],
  ["Produce jingles and background music for ads as a freelancer", "A"],
  ["Work alongside a rural self-help group to raise women's incomes", "S"],
  ["Win new clients for a small agency you run", "E"],
  ["Schedule meetings and take minutes for a busy office", "C"],
];
