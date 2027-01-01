// The cases the fit spec measures: the longest sentence, words, cards and
// group names the two new ways must carry, in both languages.
export interface MeasureCase {
  shell: 'stage' | 'practice';
  kind: 'inline' | 'groups';
  lang: 'vi' | 'en';
  widened: boolean;
  /** Inline: the sentence pieces. Groups: unused. */
  pieces: (string | number)[];
  /** Inline: the tappable words. Groups: the cards. */
  words: string[];
  /** Groups: the group names. Inline: unused. */
  groups: string[];
}

/** Sentences of sixty letters with six tappable words, and with three long ones. */
const INLINE = {
  vi: [
    {
      words: ['chuyển động', 'nghiêng', 'trường', 'bướm', 'sách', 'mèo'],
      pieces: ['Con ', 5, ' nhìn ', 3, ' bay qua ', 2, ' rồi ', 1, ' mình ', 0, ' theo ', 4, '.'],
    },
    {
      words: ['chuyển động', 'nghiêng ngả', 'trường học'],
      pieces: ['Cả lớp ', 2, ' xem lá ', 1, ' khi gió ', 0, ' qua sân trường vào buổi sáng sớm.'],
    },
  ],
  en: [
    {
      words: ['caterpillar', 'grandmother', 'strawberry', 'butterfly', 'elephant', 'sunflower'],
      pieces: ['The ', 3, ' and the ', 4, ' saw a ', 0, ' near the ', 5, ' by ', 1, "'s ", 2, '.'],
    },
    {
      words: ['caterpillar', 'grandmother', 'strawberry'],
      pieces: ['My ', 1, ' gave the ', 0, ' a ', 2, ' from the garden by the old school gate.'],
    },
  ],
} as const;

/** Six cards of eleven letters over three groups, and over two. */
const GROUPS = {
  vi: {
    words: ['chuyển động', 'nghiêng ngả', 'trường học', 'bướm trắng', 'thư viện', 'siêu thị'],
    groups: ['động vật', 'thực vật', 'đồ dùng'],
  },
  en: {
    words: ['caterpillar', 'grandmother', 'strawberry', 'blackberry', 'playground', 'sunflower'],
    groups: ['living things around', 'things in the house', 'out in the garden'],
  },
} as const;

export function cases(): MeasureCase[] {
  const out: MeasureCase[] = [];
  for (const shell of ['stage', 'practice'] as const)
    for (const lang of ['vi', 'en'] as const)
      for (const widened of [false, true]) {
        for (const one of INLINE[lang])
          out.push({
            shell,
            kind: 'inline',
            lang,
            widened,
            pieces: [...one.pieces],
            words: [...one.words],
            groups: [],
          });
        for (const count of [3, 2])
          out.push({
            shell,
            kind: 'groups',
            lang,
            widened,
            pieces: [],
            words: [...GROUPS[lang].words],
            groups: GROUPS[lang].groups.slice(0, count),
          });
      }
  return out;
}
