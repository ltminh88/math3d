// One Vietnamese syllable split into its first sound, its rhyme and its tone: cá is c + a with
// sắc. The rhyme keeps its own letters (ă, â, ê, ô, ơ, ư) and loses only the tone mark, so a
// rhyme can be looked up in the order the child learns them. gi and qu are first sounds of their
// own, and in quyển the u stays with the rhyme (qu + uyên), while in quả it does not (qu + a).

export type Tone = 'ngang' | 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang';

export const TONES: readonly Tone[] = ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang'];

/** The name of each tone, as a child meets it. */
export const TONE_NAMES: Readonly<Record<Tone, string>> = {
  ngang: 'ngang',
  huyen: 'huyền',
  sac: 'sắc',
  hoi: 'hỏi',
  nga: 'ngã',
  nang: 'nặng',
};

export interface Syllable {
  /** The first sound, or '' when the syllable begins with its rhyme (an, êm, yên). */
  readonly initial: string;
  /** The rhyme without its tone mark: iêng in giếng, uyên in quyển. */
  readonly rhyme: string;
  readonly tone: Tone;
}

// Each vowel family written in tone order: ngang, huyền, sắc, hỏi, ngã, nặng.
const VOWEL_FAMILIES = [
  'aàáảãạ',
  'ăằắẳẵặ',
  'âầấẩẫậ',
  'eèéẻẽẹ',
  'êềếểễệ',
  'iìíỉĩị',
  'oòóỏõọ',
  'ôồốổỗộ',
  'ơờớởỡợ',
  'uùúủũụ',
  'ưừứửữự',
  'yỳýỷỹỵ',
] as const;

const PLAIN = new Map<string, { base: string; tone: Tone }>();
for (const family of VOWEL_FAMILIES)
  [...family].forEach((letter, index) => {
    const tone = TONES[index];
    if (tone) PLAIN.set(letter, { base: family[0] as string, tone });
  });

const VOWELS = new Set(VOWEL_FAMILIES.map((family) => family[0]));

/** The word with its tone marks taken off, letters like ă and ê kept: giếng → giêng. */
export function withoutTone(word: string): string {
  return [...word.normalize('NFC').toLowerCase()]
    .map((letter) => PLAIN.get(letter)?.base ?? letter)
    .join('');
}

/** The tone a written syllable carries; ngang when it carries no mark. */
export function toneOf(word: string): Tone {
  for (const letter of word.normalize('NFC').toLowerCase()) {
    const found = PLAIN.get(letter);
    if (found && found.tone !== 'ngang') return found.tone;
  }
  return 'ngang';
}

const INITIALS = [
  'ngh',
  'ng',
  'nh',
  'ch',
  'kh',
  'gh',
  'gi',
  'ph',
  'qu',
  'th',
  'tr',
  'b',
  'c',
  'd',
  'đ',
  'g',
  'h',
  'k',
  'l',
  'm',
  'n',
  'p',
  'r',
  's',
  't',
  'v',
  'x',
  'y',
] as const;

const hasVowel = (text: string): boolean => [...text].some((letter) => VOWELS.has(letter));

/**
 * Splits one written syllable, or answers undefined for what is not one: a hyphenated loanword,
 * a cluster with no vowel, a letter outside Vietnamese. Spelling rules (k only before i, a final
 * c carrying only sắc) are `isSoundSyllable`'s work, not this one's.
 */
export function splitSyllable(word: string): Syllable | undefined {
  const written = word.normalize('NFC').toLowerCase().trim();
  if (!written || /[^a-zà-ỹđ]/u.test(written)) return undefined;
  const plain = withoutTone(written);
  const tone = toneOf(written);
  // yên and yêu begin with their rhyme; y alone is a rhyme too. A y before another vowel that is
  // not ê is a first sound (ya), which the general match below reaches.
  if (plain === 'y' || plain.startsWith('yê')) return { initial: '', rhyme: plain, tone };
  for (const initial of INITIALS) {
    if (!plain.startsWith(initial)) continue;
    let rhyme = plain.slice(initial.length);
    // quyển, quyết: the u belongs to the rhyme uyên/uyêt, so it comes back.
    if (initial === 'qu' && rhyme.startsWith('y')) rhyme = `u${rhyme}`;
    // giếng shares its i between gi and iêng; gì is gi standing over the rhyme i alone.
    if (initial === 'gi' && (rhyme === '' || rhyme.startsWith('ê'))) rhyme = `i${rhyme}`;
    if (hasVowel(rhyme)) return { initial, rhyme, tone };
  }
  return hasVowel(plain) ? { initial: '', rhyme: plain, tone } : undefined;
}

const FRONT = ['e', 'ê', 'i'];

/**
 * Whether the syllable is written the way the book writes it: k, gh and ngh stand only before
 * e, ê, i while c, g and ng stand before the other vowels, and a syllable ending in c, ch, p or
 * t carries only sắc or nặng (sách, hộp; never sảch, hồp).
 */
export function isSoundSyllable(word: string): boolean {
  const split = splitSyllable(word);
  if (!split) return false;
  const first = split.rhyme[0] ?? '';
  if (['k', 'gh', 'ngh'].includes(split.initial) && !FRONT.includes(first)) return false;
  if (['c', 'g', 'ng'].includes(split.initial) && FRONT.includes(first)) return false;
  if (/(?:c|ch|p|t)$/.test(split.rhyme) && !['sac', 'nang'].includes(split.tone)) return false;
  return true;
}

const TONED = new Map<string, string>();
for (const family of VOWEL_FAMILIES)
  [...family].forEach((letter, index) => {
    const tone = TONES[index];
    if (tone) TONED.set(`${family[0]}:${tone}`, letter);
  });

/** The same syllable carrying another tone: cá with huyền is cà. */
export function withTone(word: string, tone: Tone): string {
  const plain = withoutTone(word);
  const letters = [...plain];
  const marked = letters.findIndex((letter) => 'ăâêôơư'.includes(letter));
  const at = marked >= 0 ? marked : letters.findIndex((letter) => VOWELS.has(letter));
  if (at < 0) return plain;
  letters[at] = TONED.get(`${letters[at]}:${tone}`) ?? (letters[at] as string);
  return letters.join('');
}

/** Writes a syllable from its three parts, the way the book writes giếng and quyển. */
export function composeSyllable(initial: string, rhyme: string, tone: Tone): string {
  let written = `${initial}${rhyme}`;
  if (initial === 'gi' && rhyme.startsWith('i')) written = `g${rhyme}`;
  if (initial === 'qu' && rhyme.startsWith('uy')) written = `q${rhyme}`;
  return withTone(written, tone);
}
