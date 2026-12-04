// Sticker emojis for the two English pages (CEC "Tiếng Anh" and "Look 1"), keyed by skill id.
const UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
/** One picture per Look 1 unit's word list, units 1–12. */
const LOOK_UNIT_WORDS = [
  '🎒',
  '🧸',
  '👩‍🏫',
  '👨‍👩‍👧',
  '🖐️',
  '🏠',
  '🏪',
  '🐄',
  '👕',
  '🍎',
  '🏖️',
  '⚽',
];
const LETTER_GROUPS = ['a-d', 'e-h', 'i-l', 'm-p', 'q-t', 'u-x', 'y-z'] as const;
/** One picture per letter group (a–d … y–z): letters, their sounds, their words. */
const GROUP_LETTERS = ['🔤', '🔠', '🔡', '📝', '🖍️', '📒', '🧩'];
const GROUP_SOUNDS = ['👂', '🎵', '🥁', '🎺', '🔔', '🎤', '📣'];
const GROUP_WORDS = ['📚', '📕', '📗', '📘', '📙', '📓', '📔'];
/** Look 1 units 1–12: the unit's sentence pattern, and its pattern questions. */
const LOOK_UNIT_PATTERNS = ['💬', '🗨️', '💭', '🗣️', '📢', '📣', '🎙️', '📞', '✉️', '📝', '🎤', '📻'];
const LOOK_UNIT_QUESTIONS = [
  '❓',
  '❔',
  '🤔',
  '🧐',
  '🔍',
  '🔎',
  '💡',
  '🙋',
  '🎯',
  '🔑',
  '🎲',
  '🃏',
];

const fromEntries = (pairs: [string, string][]): Record<string, string> =>
  Object.fromEntries(pairs);

const CEC: Record<string, string> = {
  ...fromEntries(LETTER_GROUPS.map((g, i) => [`en-letters-${g}`, GROUP_LETTERS[i] as string])),
  ...fromEntries(LETTER_GROUPS.map((g, i) => [`en-sounds-${g}`, GROUP_SOUNDS[i] as string])),
  ...fromEntries(LETTER_GROUPS.map((g, i) => [`en-words-${g}`, GROUP_WORDS[i] as string])),
  'en-alphabet-order': '🚂',
  'en-topic-animals': '🐶',
  'en-topic-colors': '🎨',
  'en-topic-family': '👨‍👩‍👧',
  'en-topic-food': '🍔',
  'en-topic-body': '🖐️',
  'en-topic-school': '🏫',
  'en-topic-toys': '🧸',
  'en-topic-clothes': '👕',
  'en-topic-home': '🏠',
  'en-topic-weather': '☀️',
  'en-topic-actions': '🏃',
  'en-topic-transport': '🚗',
  'en-topic-numbers': '🔢',
  'en-topic-emotions': '😊',
  'en-topic-fruit': '🍌',
  'en-topic-nature': '🌳',
  'en-topic-shapes': '🔷',
  'en-topic-vegetables': '🥦',
  'en-topic-routines': '⏰',
  'en-pattern-this-is': '👉',
  'en-pattern-i-like': '❤️',
  'en-pattern-i-have': '🤲',
  'en-pattern-i-can': '💪',
  'en-pattern-i-see': '👀',
  'en-pattern-what-is': '❓',
  'en-pattern-my-favourite': '🏅',
  'en-trace-lower': '✏️',
  'en-trace-upper': '🖊️',
  'en-initial-sound-match': '🔊',
  'en-listen-sentence': '🎧',
};

const LOOK: Record<string, string> = {
  'en-look-starter-numbers': '🔢',
  'en-look-starter-colors': '🎨',
  'en-look-starter-greetings': '👋',
  ...fromEntries(UNITS.map((n) => [`en-look-u${n}-words`, LOOK_UNIT_WORDS[n - 1] as string])),
  ...fromEntries(UNITS.map((n) => [`en-look-u${n}-pattern`, LOOK_UNIT_PATTERNS[n - 1] as string])),
  'en-look-phonics-initial': '🔤',
  'en-look-phonics-short-vowels': '🔡',
  'en-look-trace': '✏️',
  'en-look-initial-sound-match': '🔊',
  'en-look-listen-sentence': '🎧',
  'en-look-read-answer': '📖',
  'en-look-starter-pattern': '🙂',
  ...fromEntries(
    UNITS.map((n) => [`en-look-u${n}-pattern-questions`, LOOK_UNIT_QUESTIONS[n - 1] as string]),
  ),
};

export const ENGLISH_STICKER_EMOJI: Readonly<Record<string, string>> = { ...CEC, ...LOOK };
