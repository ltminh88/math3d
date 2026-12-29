// One Vietnamese syllable split into its first sound, its rhyme and its tone: cá is c + a with
// sắc. The rhyme keeps its own letters (ă, â, ê, ô, ơ, ư) and loses only the tone mark, so a
// rhyme can be looked up in the order the child learns them. gi and qu are first sounds of their
// own, and in quyển the u stays with the rhyme (qu + uyên), while in quả it does not (qu + a).
import { STAGE_SOUNDS } from './stage-sounds';

export type Tone = 'ngang' | 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang';

export const TONES: readonly Tone[] = ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang'];

/** The name of each tone, as a child meets it. */
export const TONE_NAMES: Readonly<Record<Tone, string>> = {
  ngang: 'không dấu',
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
const VOWEL_FAMILIES =
  'aàáảãạ ăằắẳẵặ âầấẩẫậ eèéẻẽẹ êềếểễệ iìíỉĩị oòóỏõọ ôồốổỗộ ơờớởỡợ uùúủũụ ưừứửữự yỳýỷỹỵ'.split(' ');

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

const INITIALS = 'ngh ng nh ch kh gh gi ph qu th tr b c d đ g h k l m n p r s t v x'.split(' ');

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
  // yên and yêu begin with their rhyme; y alone is a rhyme too. y is never a first sound.
  if (plain === 'y' || plain.startsWith('yê')) return { initial: '', rhyme: plain, tone };
  for (const initial of INITIALS) {
    if (!plain.startsWith(initial)) continue;
    let rhyme = plain.slice(initial.length);
    // quyển, quyết: the u belongs to the rhyme uyên/uyêt, so it comes back. But quý standing
    // alone is qu + y: the u returns only when a letter follows quy.
    if (initial === 'qu' && rhyme.startsWith('y') && rhyme.length > 1) rhyme = `u${rhyme}`;
    // giếng shares its i between gi and iêng; gì and gìn are gi over a rhyme beginning with i
    // whose rest carries no vowel of its own.
    if (initial === 'gi' && (!hasVowel(rhyme) || rhyme.startsWith('ê'))) rhyme = `i${rhyme}`;
    if (hasVowel(rhyme)) return { initial, rhyme, tone };
  }
  return hasVowel(plain) ? { initial: '', rhyme: plain, tone } : undefined;
}

const FRONT = ['e', 'ê', 'i'];
const ALL_RHYMES = new Set(STAGE_SOUNDS.flatMap((sounds) => sounds.rhymes));

/**
 * Whether three parts make a syllable written the way the book writes it: the rhyme is one the
 * child learns, k/gh/ngh stand only before e, ê, i while c/g/ng stand before the other vowels,
 * rhyme y follows only qu or no first sound (quý, y tá; never lý), iê… needs a first sound and
 * yê… forbids one (tiên, yên), and a rhyme ending in c, ch, p or t carries only sắc or nặng.
 * Parts that spelling would merge into other parts (gi + ia written gia, which reads gi + a)
 * are refused too, so joining and splitting always give the same three parts back.
 */
export function soundTriple(initial: string, rhyme: string, tone: Tone): boolean {
  if (!ALL_RHYMES.has(rhyme)) return false;
  const first = rhyme[0] ?? '';
  if (['k', 'gh', 'ngh'].includes(initial) && !FRONT.includes(first)) return false;
  if (['c', 'g', 'ng'].includes(initial) && FRONT.includes(first)) return false;
  if (rhyme === 'y' && initial !== '' && initial !== 'qu') return false;
  if (rhyme.startsWith('iê') && initial === '') return false;
  if (rhyme.startsWith('yê') && initial !== '') return false;
  if (initial === 'g' && first === 'i') return false;
  if (initial === 'gi' && (rhyme.startsWith('ê') || /^i[aeiouy]/.test(rhyme))) return false;
  if (initial === 'qu' && rhyme === 'uy') return false;
  if (/(?:c|ch|p|t)$/.test(rhyme) && !['sac', 'nang'].includes(tone)) return false;
  return true;
}

/** Whether a written syllable is sound: it splits, and its three parts are sound together. */
export function isSoundSyllable(word: string): boolean {
  const split = splitSyllable(word);
  if (!split || !soundTriple(split.initial, split.rhyme, split.tone)) return false;
  // Written soundly means splitting and joining give the written word back: a tone on the u
  // of qu or the i of gi (qủa, gìa) splits to sound parts but is not how it is written.
  return (
    joinSyllable(split.initial, split.rhyme, split.tone) ===
    word.normalize('NFC').toLowerCase().trim()
  );
}

const TONED = new Map<string, string>();
for (const family of VOWEL_FAMILIES)
  [...family].forEach((letter, index) => {
    const tone = TONES[index];
    if (tone) TONED.set(`${family[0]}:${tone}`, letter);
  });

/** The rhyme alone carrying a tone: the mark sits on the last vowel wearing a hat or horn
 * (ă â ê ô ơ ư), else on the last vowel when the rhyme ends in a consonant, else on the
 * second vowel of oa, oe, uy (khoẻ, hoà, thuý), else on the first vowel. */
function tonedRhyme(rhyme: string, tone: Tone): string {
  const letters = [...rhyme];
  const vowels = letters.flatMap((letter, index) => (VOWELS.has(letter) ? [index] : []));
  if (vowels.length === 0) return rhyme;
  const marked = vowels.filter((index) => 'ăâêôơư'.includes(letters[index] as string));
  const pair = letters.slice(vowels[0], (vowels[1] ?? 0) + 1).join('');
  const at =
    marked.at(-1) ??
    (/[^aeiouyăâêôơư]$/.test(rhyme)
      ? vowels.at(-1)
      : ['oa', 'oe', 'uy'].includes(pair)
        ? vowels[1]
        : vowels[0]);
  if (at === undefined) return rhyme;
  letters[at] = TONED.get(`${letters[at]}:${tone}`) ?? (letters[at] as string);
  return letters.join('');
}

/**
 * The same syllable carrying another tone: cá with huyền is cà. The mark sits in the rhyme,
 * never on the u of qu or the i of gi (quả, già), except a rhyme beginning with i (gì, gìn).
 */
export function withTone(word: string, tone: Tone): string {
  const split = splitSyllable(word);
  return split ? joinSyllable(split.initial, split.rhyme, tone) : withoutTone(word);
}

/** Writes a syllable from its three parts, the way the book writes giếng and quyển. */
export function joinSyllable(initial: string, rhyme: string, tone: Tone): string {
  const toned = tonedRhyme(rhyme, tone);
  if (initial === 'gi' && rhyme.startsWith('i')) return `g${toned}`;
  if (initial === 'qu' && rhyme.startsWith('uy')) return `q${toned}`;
  return `${initial}${toned}`;
}
