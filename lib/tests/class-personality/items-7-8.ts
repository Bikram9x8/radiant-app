// Personality (self-discovery): Class 7–8. Copied VERBATIM from
// data/tests/class-tests/personality-class-7-8.json (chat assistant, 21 Dec 2026): scale labels, area names, the 30
// statements with their area and key, and the result line per area (in the order Shows a lot, Balanced, Shows less).
// A new wording needs a new VERSION in ./content.ts so saved answers keep their meaning. Pure data.
import type { ClassPersonalityData } from "./types";

export const ITEMS_7_8: ClassPersonalityData = {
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
      "text": "I enjoy meeting new people.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 2,
      "text": "I care about how other people feel.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 3,
      "text": "I plan my study time.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 4,
      "text": "I get nervous easily.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 5,
      "text": "I enjoy learning new things, even outside the syllabus.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 6,
      "text": "I prefer to stay in the background.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 7,
      "text": "I find it hard to forgive people.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 8,
      "text": "I leave things until the last minute.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 9,
      "text": "I stay calm under pressure.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 10,
      "text": "I am not interested in art, music or creative activities.",
      "trait": "O",
      "key": "-"
    },
    {
      "n": 11,
      "text": "I like to take part in group activities and events.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 12,
      "text": "I like to help classmates who are stuck.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 13,
      "text": "I keep my promises.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 14,
      "text": "My mood changes a lot.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 15,
      "text": "I like to imagine new ideas and stories.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 16,
      "text": "I take time to open up to new people.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 17,
      "text": "I sometimes make fun of others.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 18,
      "text": "I get distracted easily when I study.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 19,
      "text": "I bounce back quickly after a bad day.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 20,
      "text": "I prefer to stick to what I already know.",
      "trait": "O",
      "key": "-"
    },
    {
      "n": 21,
      "text": "I find it easy to start a conversation.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 22,
      "text": "I try to see the other person's side in an argument.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 23,
      "text": "I check my work before handing it in.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 24,
      "text": "Small problems can upset me for a long time.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 25,
      "text": "I enjoy puzzles and tricky questions.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 26,
      "text": "I feel tired after a lot of time with a big group.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 27,
      "text": "I don't really care about other people's problems.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 28,
      "text": "My desk and room are usually messy.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 29,
      "text": "I rarely feel worried.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 30,
      "text": "I avoid trying new kinds of food, games or activities.",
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
