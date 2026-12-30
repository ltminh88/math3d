// Syllables that must never reach a child, named exactly with their tone: body parts, toilet
// words, swearing, slurs and words that mock a person, including ones only rude in one region.
// Exact forms only — multiplying a base by all six tones also banned everyday words that merely
// share its letters. Distractors are made by swapping a first sound, a rhyme or a tone, and the
// build card lets a child join any three cards it is shown, so the generators check every
// syllable they show and every joining of the cards in one question. A syllable that sounds
// like a blocked one somewhere in the country is blocked too: hỏi and ngã are one tone in
// the south, and v, d, gi, r (likewise ch/tr, s/x, c/k, g/gh, ng/ngh) are one first sound
// somewhere, and the rhymes y and i are read the same, so a card y joins to a syllable
// that sounds like a blocked one with i. l and n are left apart on purpose: joining them
// would ban an everyday word.
import { sameSoundGroup } from './same-sound';
import { joinSyllable, splitSyllable, type Tone } from './syllable';

export const BLOCKED_SYLLABLES: ReadonlySet<string> = new Set([
  // Body and sex, in the exact forms that are rude, regional spellings included.
  'buồi',
  'cặc',
  'cặt',
  'cu',
  'dái',
  'địt',
  'đéo',
  'đĩ',
  'điếm',
  'lồn',
  'mu',
  'vú',
  'đụ',
  'đù',
  'chịch',
  'xoạc',
  'nứng',
  'dâm',
  'tục',
  'bậy',
  'hiếp',
  // Toilet words.
  'cứt',
  'đái',
  'ỉa',
  'tè',
  'són',
  'rặn',
  'bô',
  'xí',
  'khắm',
  // Words that mock a person.
  'ngu',
  'đần',
  'ngốc',
  'dốt',
  'khờ',
  'dại',
  'khùng',
  'điên',
  'què',
  'chột',
  'điếc',
  'câm',
  'lùn',
  'béo',
  'mập',
  'gầy',
  'xấu',
  'lười',
  'nhát',
  'hèn',
  'lé',
  'sứt',
  'thọt',
  'cụt',
  'mù',
  'đui',
  // Frightening words.
  'chết',
  'giết',
  'mộ',
  'ma',
  'quỷ',
  'tù',
  // Joined from build cards once; it must never be joinable again.
  'phò',
  // Slurs.
  'mọi',
  'mán',
  'khựa',
  'đít',
  'đếch',
  'đách',
  'lìn',
  'lòn',
  'cức',
  'kít',
  'ị',
  'đú',
  'địch',
  'chệt',
  'chệch',
  'dục',
  'liếm',
  'bú',
  'hâm',
  'gù',
  'ngọng',
  'vãi',
  'háng',
  'bẹn',
  'hĩm',
  'rắm',
  'cút',
  'khốn',
  'đểu',
  'láo',
  'hủi',
  'cùi',
  'lác',
  'đụt',
  'đệt',
  'đệch',
  'bựa',
  'xạo',
  'phét',
  'nhọ',
  'trôn',
  'vếu',
  'chửa',
  'khạc',
  'mạt',
  'bịp',
  'nhậu',
  'xỉn',
  'chửi',
  'đấm',
  'bợm',
  'gay',
  'nghiện',
  'thiến',
  'truồng',
  'phang',
  'nện',
  'tởm',
  'nắc',
  'bòi',
  'nồn',
  'phịch',
  'vẩu',
  'xác',
  'chôn',
  'chém',
  'đâm',
  'tang',
  'bắn',
  'súng',
  'bom',
  'mìn',
  'cướp',
  'đạn',
]);

const CHECKED = new Map<string, boolean>();

/** Whether a syllable must never reach a child, by spelling or by sound. */
export function isBlockedSyllable(syllable: string): boolean {
  const written = syllable.normalize('NFC').toLowerCase();
  const known = CHECKED.get(written);
  if (known !== undefined) return known;
  let blocked = BLOCKED_SYLLABLES.has(written);
  if (!blocked) {
    const split = splitSyllable(written);
    if (split) {
      const group = sameSoundGroup(split.initial);
      const initials = group && !group.includes('l') ? group : [split.initial];
      const tones: Tone[] =
        split.tone === 'hoi' || split.tone === 'nga' ? ['hoi', 'nga'] : [split.tone];
      const rhymes = split.rhyme === 'y' || split.rhyme === 'i' ? ['y', 'i'] : [split.rhyme];
      blocked = initials.some((initial) =>
        tones.some((tone) =>
          rhymes.some((rhyme) => BLOCKED_SYLLABLES.has(joinSyllable(initial, rhyme, tone))),
        ),
      );
    }
  }
  CHECKED.set(written, blocked);
  return blocked;
}
