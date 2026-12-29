// Syllables that must never reach a child, named exactly with their tone: body parts, toilet
// words, swearing, slurs and words that mock a person, including ones only rude in one region.
// Exact forms only — multiplying a base by all six tones also banned everyday words that merely
// share its letters. Distractors are made by swapping a first sound, a rhyme or a tone, and the
// build card lets a child join any three cards it is shown, so the generators check every
// syllable they show and every joining of the cards in one question.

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
  // Slurs.
  'mọi',
  'mán',
  'khựa',
]);

export const isBlockedSyllable = (syllable: string): boolean =>
  BLOCKED_SYLLABLES.has(syllable.normalize('NFC').toLowerCase());
