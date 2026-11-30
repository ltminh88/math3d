// The 12 Look reading texts (Phase 2B, self-written): one per unit, a small
// own scene about the unit's topic — never a paraphrase of the book's
// reading pages. Each text is 2–3 lines of ≤ 6 words, present tense, with
// words only from the unit + earlier banks + the phonics words + the
// function-word allowlist (see the schema test); each question has 2–3
// choices and exactly one correct answer. 3B turns each question into one
// read-and-answer item (one line per speaker button).
export interface LookReadingQuestion {
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly answer: string;
}

export interface LookReadingText {
  readonly unit: number;
  readonly lines: readonly string[];
  readonly questions: readonly LookReadingQuestion[];
}

/** Unit number (1–12) → its reading text. */
export const LOOK_READING_TEXTS: readonly LookReadingText[] = [
  {
    unit: 1,
    lines: ['This is my bag.', 'It is red.', 'My book is in the bag.'],
    questions: [
      { prompt: 'What color is the bag?', choices: ['red', 'blue', 'green'], answer: 'red' },
      { prompt: 'What is in the bag?', choices: ['book', 'pen', 'ruler'], answer: 'book' },
    ],
  },
  {
    unit: 2,
    lines: ['My ball is red.', 'It is big.', 'I like my ball.'],
    questions: [
      { prompt: 'What is big and red?', choices: ['ball', 'doll', 'kite'], answer: 'ball' },
      { prompt: 'What do I like?', choices: ['ball', 'car', 'train'], answer: 'ball' },
    ],
  },
  {
    unit: 3,
    lines: ['He is a teacher.', 'She is a doctor.', 'I like my teacher.'],
    questions: [
      {
        prompt: 'Who is a teacher?',
        choices: ['teacher', 'doctor', 'cook'],
        answer: 'teacher',
      },
      {
        prompt: 'Who is a doctor?',
        choices: ['doctor', 'teacher', 'farmer'],
        answer: 'doctor',
      },
    ],
  },
  {
    unit: 4,
    lines: ['This is my mom.', 'She has a big bag.', 'I like my mom.'],
    questions: [
      { prompt: 'Who has a big bag?', choices: ['mom', 'dad', 'baby'], answer: 'mom' },
      { prompt: 'What is big?', choices: ['bag', 'book', 'pen'], answer: 'bag' },
    ],
  },
  {
    unit: 5,
    lines: ['My hand is big.', 'I have two hands.', 'My hands are big.'],
    questions: [
      {
        prompt: 'How many hands do I have?',
        choices: ['two', 'three', 'ten'],
        answer: 'two',
      },
      { prompt: 'What is big?', choices: ['hands', 'nose', 'mouth'], answer: 'hands' },
    ],
  },
  {
    unit: 6,
    lines: ['This is my kitchen.', 'The table is in the kitchen.', 'I like my kitchen.'],
    questions: [
      {
        prompt: 'Where is the table?',
        choices: ['kitchen', 'bedroom', 'bathroom'],
        answer: 'kitchen',
      },
      {
        prompt: 'What is in the kitchen?',
        choices: ['table', 'chair', 'lamp'],
        answer: 'table',
      },
    ],
  },
  {
    unit: 7,
    lines: ['There is a big park.', 'My school is near the park.', 'I like the park.'],
    questions: [
      { prompt: 'What is big?', choices: ['park', 'school', 'shop'], answer: 'park' },
      {
        prompt: 'What is near the park?',
        choices: ['school', 'shop', 'bank'],
        answer: 'school',
      },
    ],
  },
  {
    unit: 8,
    lines: ['This is a cow.', 'The cow can run.', 'I like the cow.'],
    questions: [
      { prompt: 'What can the cow do?', choices: ['run', 'swim', 'fly'], answer: 'run' },
      { prompt: 'What do I like?', choices: ['cow', 'pig', 'duck'], answer: 'cow' },
    ],
  },
  {
    unit: 9,
    lines: ['This is my dress.', 'It is blue.', 'I like my dress.'],
    questions: [
      {
        prompt: 'What color is the dress?',
        choices: ['blue', 'red', 'pink'],
        answer: 'blue',
      },
      { prompt: 'What do I like?', choices: ['dress', 'shirt', 'hat'], answer: 'dress' },
    ],
  },
  {
    unit: 10,
    lines: ['Milk is white.', 'Bread is good.'],
    questions: [
      { prompt: 'What is white?', choices: ['milk', 'bread', 'juice'], answer: 'milk' },
      { prompt: 'What is good?', choices: ['bread', 'milk', 'juice'], answer: 'bread' },
    ],
  },
  {
    unit: 11,
    lines: ['This is the beach.', 'The sea is blue.', 'I like the sea.'],
    questions: [
      { prompt: 'What is blue?', choices: ['sea', 'sand', 'sun'], answer: 'sea' },
      { prompt: 'What do I like?', choices: ['sea', 'beach', 'crab'], answer: 'sea' },
    ],
  },
  {
    unit: 12,
    lines: ['I play soccer.', 'I like soccer.'],
    questions: [
      {
        prompt: 'What do I play?',
        choices: ['soccer', 'basketball', 'games'],
        answer: 'soccer',
      },
      {
        prompt: 'What do I like?',
        choices: ['soccer', 'basketball', 'bike'],
        answer: 'soccer',
      },
    ],
  },
];
