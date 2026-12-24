// Personality (self-discovery): Class 5–6. Copied VERBATIM from
// data/tests/class-tests/personality-class-5-6.json (chat assistant, 21 Dec 2026): scale labels, area names, the 30
// statements with their area and key, and the result line per area (in the order Shows a lot, Balanced, Shows less).
// A new wording needs a new VERSION in ./content.ts so saved answers keep their meaning. Pure data.
import type { ClassPersonalityData } from "./types";

export const ITEMS_5_6: ClassPersonalityData = {
  "scale": [
    "Not like me at all",
    "A little like me",
    "Sometimes like me",
    "Mostly like me",
    "Very much like me"
  ],
  "traits": {
    "E": "Friendly & Outgoing",
    "A": "Kind & Caring",
    "C": "Organised & Hard-working",
    "S": "Calm & Steady",
    "O": "Curious & Creative"
  },
  "items": [
    {
      "n": 1,
      "text": "I like to talk to new children in my class.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 2,
      "text": "I share my things with my friends.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 3,
      "text": "I finish my homework on time.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 4,
      "text": "I worry a lot before a test.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 5,
      "text": "I like to ask 'why?' about things.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 6,
      "text": "I like to stay quiet when I am in a group.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 7,
      "text": "I tease other children.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 8,
      "text": "I forget to bring things to school.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 9,
      "text": "I stay calm when something goes wrong.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 10,
      "text": "I find new ideas boring.",
      "trait": "O",
      "key": "-"
    },
    {
      "n": 11,
      "text": "I enjoy playing games with a big group.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 12,
      "text": "I try to help when a friend is sad.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 13,
      "text": "I keep my school bag neat.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 14,
      "text": "I get upset easily.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 15,
      "text": "I enjoy drawing, making or building new things.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 16,
      "text": "I feel shy when I meet new people.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 17,
      "text": "I do not like to wait for my turn.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 18,
      "text": "I leave my work half done.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 19,
      "text": "I feel happy on most days.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 20,
      "text": "I like to do things only the way I already know.",
      "trait": "O",
      "key": "-"
    },
    {
      "n": 21,
      "text": "I like to answer questions in front of the class.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 22,
      "text": "I say sorry when I make a mistake.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 23,
      "text": "I try again when something is hard.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 24,
      "text": "I get very angry or cry when I lose a game.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 25,
      "text": "I like learning about new places and animals.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 26,
      "text": "I prefer to play on my own.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 27,
      "text": "I want my own way even if others are unhappy.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 28,
      "text": "I lose my things often.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 29,
      "text": "I can wait patiently.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 30,
      "text": "I do not like puzzles or riddles.",
      "trait": "O",
      "key": "-"
    }
  ],
  "results": {
    "E": [
      "You enjoy being with people and get energy from groups, talking and activities.",
      "You enjoy both company and quiet time and can switch between them.",
      "You are thoughtful and like calm, quiet time; you may prefer a few close friends."
    ],
    "A": [
      "You are warm, caring and helpful, and people feel comfortable around you.",
      "You are caring and can also stand up for yourself when needed.",
      "You are direct and speak your mind; remember to listen to others' feelings too."
    ],
    "C": [
      "You are organised and finish what you start: a big strength for studies.",
      "You get things done; a simple plan or checklist can help even more.",
      "You like to go with the flow; small habits like a daily checklist can help you a lot."
    ],
    "S": [
      "You usually stay calm and steady, even when things go wrong.",
      "You stay calm most of the time and feel worried now and then, like most people.",
      "You feel things strongly; talking to someone you trust and simple breathing breaks can help."
    ],
    "O": [
      "You are curious and creative and love new ideas and activities.",
      "You like some new things and also enjoy what is familiar.",
      "You like the practical and familiar; trying one small new thing at a time can be fun."
    ]
  }
};
