// Syllables that must never reach a child, in any tone: body parts, toilet words, swearing and
// slurs, including ones only rude in one region. Distractors are made by swapping a first sound,
// a rhyme or a tone, and the build card lets a child join any three cards it is shown, so the
// pool checks every syllable it shows and every joining of the cards in one question.
import { TONES, withTone } from './syllable';

const BASES = [
  'buồi',
  'cặc',
  'cu',
  'dái',
  'địt',
  'đéo',
  'đĩ',
  'lồn',
  'mu',
  'vú',
  'cứt',
  'đái',
  'ỉa',
  'đụ',
  'chịch',
  'xoạc',
  'nứng',
  'dâm',
  'tục',
  'bậy',
  'ngu',
  'đần',
  'khùng',
  'điên',
  'què',
  'chột',
  'điếc',
  'câm',
  'lùn',
  'mọi',
  'mán',
  'tàu',
  'khựa',
] as const;

export const BLOCKED_SYLLABLES: ReadonlySet<string> = new Set(
  BASES.flatMap((base) => TONES.map((tone) => withTone(base, tone))),
);

export const isBlockedSyllable = (syllable: string): boolean =>
  BLOCKED_SYLLABLES.has(syllable.normalize('NFC').toLowerCase());
