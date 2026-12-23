// Personality (self-discovery): Class 9–10. Copied VERBATIM from
// data/tests/class-tests/personality-class-9-10.json (chat assistant, 21 Dec 2026): scale labels, area names, the 30
// statements with their area and key, and the result line per area (in the order Shows a lot, Balanced, Shows less).
// A new wording needs a new VERSION in ./content.ts so saved answers keep their meaning. Pure data.
import type { ClassPersonalityData } from "./types";

export const ITEMS_9_10: ClassPersonalityData = {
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
      "text": "I feel energised when I'm around people.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 2,
      "text": "I'm patient with people who make mistakes.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 3,
      "text": "I set goals and work steadily towards them.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 4,
      "text": "I often overthink things.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 5,
      "text": "I enjoy thinking about big questions, like how the universe works.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 6,
      "text": "I usually let others do the talking.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 7,
      "text": "I can be harsh when I criticise others.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 8,
      "text": "I often put off important tasks.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 9,
      "text": "I handle exam pressure well.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 10,
      "text": "I don't see the point of art or poetry.",
      "trait": "O",
      "key": "-"
    },
    {
      "n": 11,
      "text": "I'm comfortable speaking up in class discussions.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 12,
      "text": "I enjoy helping others, even when I get nothing back.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 13,
      "text": "I keep track of deadlines without being reminded.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 14,
      "text": "I feel stressed easily.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 15,
      "text": "I like exploring different subjects, cultures and ideas.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 16,
      "text": "I need quiet time alone to recharge.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 17,
      "text": "I often argue just to prove I'm right.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 18,
      "text": "I rush my work and make careless mistakes.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 19,
      "text": "I stay calm when plans change suddenly.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 20,
      "text": "I like routine more than variety.",
      "trait": "O",
      "key": "-"
    },
    {
      "n": 21,
      "text": "I make friends easily.",
      "trait": "E",
      "key": "+"
    },
    {
      "n": 22,
      "text": "I trust people until they give me a reason not to.",
      "trait": "A",
      "key": "+"
    },
    {
      "n": 23,
      "text": "I finish what I start.",
      "trait": "C",
      "key": "+"
    },
    {
      "n": 24,
      "text": "I get irritated quickly.",
      "trait": "S",
      "key": "-"
    },
    {
      "n": 25,
      "text": "I often come up with original ideas.",
      "trait": "O",
      "key": "+"
    },
    {
      "n": 26,
      "text": "I prefer a few close friends to a big group.",
      "trait": "E",
      "key": "-"
    },
    {
      "n": 27,
      "text": "I put my own needs first most of the time.",
      "trait": "A",
      "key": "-"
    },
    {
      "n": 28,
      "text": "I find it hard to follow a routine.",
      "trait": "C",
      "key": "-"
    },
    {
      "n": 29,
      "text": "Criticism doesn't upset me for long.",
      "trait": "S",
      "key": "+"
    },
    {
      "n": 30,
      "text": "I rarely wonder how things work.",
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
