// What the voice is given to say for a text of the game.

/** Letter name spellings: the voice must say "bee", never a bare "b". */
export const LETTER_NAMES = {
  a: 'ay',
  b: 'bee',
  c: 'cee',
  d: 'dee',
  e: 'ee',
  f: 'ef',
  g: 'gee',
  h: 'aych',
  i: 'eye',
  j: 'jay',
  k: 'kay',
  l: 'el',
  m: 'em',
  n: 'en',
  o: 'oh',
  p: 'pee',
  q: 'cue',
  r: 'ar',
  s: 'ess',
  t: 'tee',
  u: 'you',
  v: 'vee',
  w: 'double-you',
  x: 'ex',
  y: 'why',
  z: 'zee',
};

/**
 * Kokoro murmurs for about a tenth of a second before the first sound it makes, and now and then
 * it hisses after the last one. In a sentence nobody notices; a single word becomes another one:
 * "eat" was heard as "meet", "fox" as "vox". Behind a sentence of its own the voice does neither,
 * so a word is said behind this lead-in, and synthesize.py cuts it out in the pause between them.
 */
export const LEAD_IN = 'Listen. ';

/**
 * Sentences that sounded wrong when they were said alone: a hiss made "mirror" a plural, "mouth"
 * was heard as "mouse", "F is" as "of is". Found with listen.py, which hears every recording.
 */
export const SENTENCES_BEHIND_LEAD_IN = new Set([
  'E is for egg.',
  'F is for fish.',
  'How are you? Hello, I am happy.',
  'How are you? I am fine.',
  'How are you? I am happy.',
  'How old are you? I am nine.',
  'I have a big balloon.',
  'I have a red balloon.',
  'I have one lemon.',
  'I have one mouth.',
  'I help the girl.',
  'I help the woman.',
  'I look in the mirror.',
  'I need a new mirror.',
  'I open my mouth.',
  'I play with the girl.',
  'I want a new ruler.',
  'I write with a pen.',
  'Put the bread in the bag.',
  'Then I open my mouth.',
  'We help our mom.',
  'We look at the worker.',
  'We look in the mirror.',
  "We're in the garden.",
  "Where are we? We're in the garden.",
  'Where is my bag?',
]);

/**
 * The lead-in makes a word's vowel shorter, and these became other words: "bed" was heard as
 * "bad", "nest" as "nast", "owl" as "ow". Their recordings without it say the word.
 */
export const WORDS_SAID_ALONE = new Set([
  'bed.',
  'book.',
  'cheese.',
  'nest.',
  'owl.',
  'pen.',
  'pin.',
  'vest.',
  'vet.',
]);

/** Words the voice reads wrongly, and the sounds it is to make instead. */
const SOUNDS = [
  // It reads the spelled names of A and H as "eye" and "ich", and the letter A as the article.
  [/^ay\.$/, '[ay](/ˈA/).'],
  [/^aych\.$/, '[aych](/ˈAʧ/).'],
  [/^A is for /, '[A](/ˈA/) is for '],
  // It says the end of igloo like that of "glow".
  [/^igloo\.$/, '[igloo](/ˈɪɡlˌu/).'],
  // It takes "I read" for the past; every sentence of the game is in the present.
  [/\b(I|We) read /, '$1 [read](/ɹˈid/) '],
  // It swallows the t of "can't a", and the question asks for the opposite: the t is held.
  [/^What can't /, "What [can't](/kˈæntt/) "],
];

/** What the voice is given: a sentence alone, a word or a letter's name behind the lead-in. */
export function saidAs(ttsText) {
  const isSentence = /^[A-Z].* /.test(ttsText);
  const alone = isSentence ? !SENTENCES_BEHIND_LEAD_IN.has(ttsText) : WORDS_SAID_ALONE.has(ttsText);
  const text = SOUNDS.reduce((said, [word, sounds]) => said.replace(word, sounds), ttsText);
  return alone ? text : LEAD_IN + text;
}
