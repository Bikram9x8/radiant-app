// Career test interest items for Class 9–10 (draft, batch 2). Our own wording, written for 14–16 year olds:
// simpler words than Class 11–12, at most 10 words each, only things a student can picture doing at school, at
// home, in hobbies or in the neighbourhood. Nothing imports this file yet, so the live test is unchanged.
// Same shape as QA in data.ts ([activity, RIASEC type]), so scoreInterests() works on it without changes:
// 30 items, 5 per type, in the same repeating order R, I, A, S, E, C.
// Pure data: safe on server and client.
import type { TypeKey } from "./data";

/** Part A for Class 9–10: 30 interest items as [activity, type] */
export const QA_9_10: [string, TypeKey][] = [
  ["Fix a broken toy or a loose chair at home", "R"],
  ["Find out how seeds grow by testing them", "I"],
  ["Make greeting cards or rangoli designs for festivals", "A"],
  ["Help a classmate who missed lessons catch up", "S"],
  ["Sell homemade snacks at a school mela", "E"],
  ["Keep your notebooks and school bag neatly sorted", "C"],

  ["Make something useful out of wood or cardboard", "R"],
  ["Solve puzzles like sudoku or brain teasers", "I"],
  ["Act in a school play or skit", "A"],
  ["Welcome a new student and show them around school", "S"],
  ["Be the captain of your house on sports day", "E"],
  ["Write down every rupee you spend from pocket money", "C"],

  ["Plant and water saplings in a garden", "R"],
  ["Watch the night sky and learn the names of stars", "I"],
  ["Take photos of nature on a phone", "A"],
  ["Show a grandparent how to use a mobile phone", "S"],
  ["Get friends to join a club you started", "E"],
  ["Go over homework line by line before handing in", "C"],

  ["Use tools like a screwdriver or hammer at home", "R"],
  ["Ask why things happen and look up the answers", "I"],
  ["Make up songs, raps or dance steps", "A"],
  ["Help a little cousin learn to read", "S"],
  ["Organise a cricket match in your colony", "E"],
  ["Count and check the money collected for a class trip", "C"],

  ["Help set up the stage for a school function", "R"],
  ["Find out how a TV or a fridge works", "I"],
  ["Decorate the class notice board", "A"],
  ["Carry shopping bags for an old neighbour", "S"],
  ["Speak to teachers on behalf of all your classmates", "E"],
  ["Keep the class attendance register up to date", "C"],
];
