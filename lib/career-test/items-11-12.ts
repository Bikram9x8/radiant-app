// Career test interest items for Class 11–12 (draft, batch 1). Our own wording: these replace the O*NET items in
// data.ts (QA) for this group once approved. Nothing imports this file yet, so the live test is unchanged.
// Same shape as QA in data.ts ([activity, RIASEC type]), so scoreInterests() works on it without changes:
// 30 items, 5 per type, in the same repeating order R, I, A, S, E, C.
// Pure data: safe on server and client.
import type { TypeKey } from "./data";

/** Part A for Class 11–12: 30 interest items as [activity, type] */
export const QA_11_12: [string, TypeKey][] = [
  ["Find out why a scooter will not start and fix it", "R"],
  ["Do experiments in the chemistry or biology lab", "I"],
  ["Draw, paint or sketch in your free time", "A"],
  ["Teach younger children in your area as a volunteer", "S"],
  ["Run a small online shop with friends", "E"],
  ["Manage the budget and accounts for a school or college fest", "C"],

  ["Build a working model or robot for a science fair", "R"],
  ["Work through a tough maths or physics problem for fun", "I"],
  ["Write stories, poems or a blog", "A"],
  ["Listen to and calm down a friend who is upset", "S"],
  ["Lead a team as class monitor or event captain", "E"],
  ["Arrange files and lists so anyone can find things fast", "C"],

  ["Grow vegetables or look after crops on a farm", "R"],
  ["Write computer code to solve a puzzle or a real problem", "I"],
  ["Shoot and edit a short video or reel", "A"],
  ["Help patients and their families at a hospital or health camp", "S"],
  ["Convince people to buy something you are selling", "E"],
  ["Enter data in a spreadsheet and check it for mistakes", "C"],

  ["Repair a bicycle or put together a piece of furniture", "R"],
  ["Find out why a disease spreads in some places and not others", "I"],
  ["Sing, play an instrument or perform a dance on stage", "A"],
  ["Spend time with the elderly at an old-age home", "S"],
  ["Stand for election to the student council", "E"],
  ["Make a neat exam timetable for yourself or your class", "C"],

  ["Fix wiring or set up a solar panel on a roof", "R"],
  ["Read about how the human body or the brain works", "I"],
  ["Design clothes, posters or the look of a website", "A"],
  ["Collect books and clothes for children who need them", "S"],
  ["Plan how to make a profit from a school fair stall", "E"],
  ["Fill in bank or admission forms carefully with no mistakes", "C"],
];
