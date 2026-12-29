// Sounds read the same somewhere in the country, and cards a child easily mixes up. A wrong
// button never sounds like the right one, so every kind that asks about a first sound reads
// this one table; the blocked-syllable check reads it too, except l/n (see there).

/** First sounds that sound the same in some region. */
export const SAME_SOUND_GROUPS: readonly (readonly string[])[] = [
  ['c', 'k'],
  ['g', 'gh'],
  ['ng', 'ngh'],
  ['gi', 'd', 'r', 'v'],
  ['tr', 'ch'],
  ['s', 'x'],
  ['l', 'n'],
];

/** The group a first sound sounds the same as, if it has one. */
export const sameSoundGroup = (initial: string): readonly string[] | undefined =>
  SAME_SOUND_GROUPS.find((group) => group.includes(initial));

export const soundsAlike = (a: string, b: string): boolean =>
  a !== b && (sameSoundGroup(a)?.includes(b) ?? false);

/** First sounds a child easily mixes up when reading and writing. */
export const CONFUSABLE_INITIALS: readonly (readonly string[])[] = [
  ['b', 'd', 'đ'],
  ['c', 'k', 'ch', 'kh'],
  ['g', 'gh', 'gi'],
  ['n', 'm', 'nh', 'ng', 'ngh'],
  ['t', 'th', 'tr'],
];

/** Rhymes a child easily mixes up. */
export const CONFUSABLE_RHYMES: readonly (readonly string[])[] = [
  ['o', 'ô', 'ơ'],
  ['e', 'ê'],
  ['u', 'ư'],
  ['ia', 'ua', 'ưa'],
];

/** Tones a child easily mixes up, by their ids. */
export const CONFUSABLE_TONES: readonly string[] = ['hoi', 'nga', 'nang'];

/** The cards easily mixed up with one card, among those a stage has taught. */
export function confusablesOf(
  groups: readonly (readonly string[])[],
  right: string,
  taught: ReadonlySet<string>,
): string[] {
  const group = groups.find((one) => one.includes(right));
  return group ? group.filter((one) => one !== right && taught.has(one)) : [];
}

/** What the speaker reads for each first sound, so a question never asks for a sound whose
 * spoken name is itself the right word. */
export const INITIAL_SPOKEN: Readonly<Record<string, string>> = {
  b: 'bờ',
  c: 'cờ',
  d: 'dờ',
  đ: 'đờ',
  g: 'gờ',
  h: 'hờ',
  k: 'cờ',
  l: 'lờ',
  m: 'mờ',
  n: 'nờ',
  p: 'pờ',
  r: 'rờ',
  s: 'sờ',
  t: 'tờ',
  v: 'vờ',
  x: 'xờ',
  ch: 'chờ',
  gh: 'gờ',
  gi: 'dờ',
  kh: 'khờ',
  ng: 'ngờ',
  ngh: 'ngờ',
  nh: 'nhờ',
  ph: 'phờ',
  qu: 'quờ',
  th: 'thờ',
  tr: 'trờ',
};
