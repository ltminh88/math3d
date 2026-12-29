// The pictures of the word table, written by hand: exactly the settled list stands beside
// the words, no picture beside two words of one stage, and stage 2 can use stage 1's
// pictures too. A word whose picture a child cannot name carries no picture.
import { describe, expect, it } from 'vitest';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS, type VietWord } from './words';

const STAGES: readonly (readonly [number, readonly VietWord[]])[] = [
  [1, STAGE1_WORDS],
  [2, STAGE2_WORDS],
  [3, STAGE3_WORDS],
  [4, STAGE4_WORDS],
];

// The settled picture list, written by hand: stage 2 also uses stage 1 pictures, so the
// pictures usable there are 27 + 17, past the 28 of the plan.
const SETTLED_PICTURES: Readonly<Record<number, readonly (readonly [string, string])[]>> = {
  1: [
    ['cá', '🐟'],
    ['bé', '👶'],
    ['khỉ', '🐵'],
    ['chó', '🐶'],
    ['dê', '🐐'],
    ['lá', '🍃'],
    ['bà', '👵'],
    ['bố', '👨'],
    ['bò', '🐄'],
    ['cờ', '🚩'],
    ['đá', '🪨'],
    ['hồ', '🏞️'],
    ['lê', '🍐'],
    ['ô', '☂️'],
    ['cô', '👩‍🏫'],
    ['hổ', '🐯'],
    ['bơ', '🥑'],
    ['đi', '🚶'],
    ['hề', '🤡'],
    ['cú', '🦉'],
    ['cà', '🍆'],
    ['bí', '🎃'],
    ['dế', '🦗'],
    ['đỏ', '🔴'],
    ['chữ', '🔤'],
    ['ba', '3️⃣'],
    ['chỉ', '🧵'],
  ],
  2: [
    ['gà', '🐔'],
    ['ghế', '🪑'],
    ['nhà', '🏠'],
    ['ngô', '🌽'],
    ['mẹ', '👩'],
    ['mì', '🍜'],
    ['nơ', '🎀'],
    ['mũ', '🧢'],
    ['nho', '🍇'],
    ['ngủ', '😴'],
    ['gió', '🌬️'],
    ['giỏ', '🧺'],
    ['gỗ', '🪵'],
    ['nghe', '🎧'],
    ['nổ', '💥'],
    ['già', '👴'],
    ['nghĩ', '🤔'],
  ],
  3: [
    ['vở', '📓'],
    ['tủ', '🗄️'],
    ['ngựa', '🐴'],
    ['thỏ', '🐰'],
    ['sữa', '🥛'],
    ['cua', '🦀'],
    ['xô', '🪣'],
    ['dừa', '🥥'],
    ['dứa', '🍍'],
    ['dưa', '🍉'],
    ['đũa', '🥢'],
    ['búa', '🔨'],
    ['chìa', '🔑'],
    ['cưa', '🪚'],
    ['múa', '💃'],
    ['ví', '👛'],
    ['vua', '👑'],
    ['mưa', '🌧️'],
    ['rùa', '🐢'],
    ['thìa', '🥄'],
    ['trà', '🍵'],
    ['xe', '🚗'],
    ['cửa', '🚪'],
    ['lửa', '🔥'],
    ['đĩa', '🍽️'],
    ['lúa', '🌾'],
    ['phở', '🍲'],
    ['thư', '✉️'],
    ['vé', '🎫'],
    ['quà', '🎁'],
    ['thợ', '👷'],
    ['sò', '🦪'],
  ],
  4: [
    ['lá khô', '🍂'],
    ['cà chua', '🍅'],
    ['cửa sổ', '🪟'],
    ['cà phê', '☕'],
    ['ba lô', '🎒'],
    ['bí đỏ', '🎃'],
    ['sư tử', '🦁'],
    ['hà mã', '🦛'],
    ['ô tô', '🚙'],
    ['ca sĩ', '🧑‍🎤'],
    ['đi bộ', '🚶'],
    ['vỏ sò', '🐚'],
    ['chú hề', '🤡'],
    ['nhà ga', '🚉'],
    ['trà sữa', '🧋'],
    ['y tá', '👩‍⚕️'],
    ['hồ cá', '🏞️🐟'],
    ['cửa nhà', '🚪🏠'],
    ['bố mẹ', '👨👩'],
    ['mẹ bé', '👩👶'],
    ['chị bé', '👧👶'],
    ['phở bò', '🍲🐄'],
    ['phở gà', '🍲🐔'],
    ['mì gà', '🍜🐔'],
    ['nhà lá', '🏠🍃'],
    ['nhà gỗ', '🏠🪵'],
    ['ghế gỗ', '🪑🪵'],
    ['ghế đá', '🪑🪨'],
    ['cưa gỗ', '🪚🪵'],
    ['cá kho', '🐟🍲'],
    ['sữa bò', '🥛🐄'],
    ['sữa dê', '🥛🐐'],
    ['trà đá', '🍵🧊'],
    ['giỏ nho', '🧺🍇'],
    ['mưa gió', '🌧️🌬️'],
  ],
};

describe('the pictures of stages 1 to 4', () => {
  it('the pictures are exactly the settled list, none beside two words of one stage', () => {
    for (const [stage, words] of STAGES) {
      const pictured = words.filter((word) => word.picture);
      expect(pictured.map((word) => [word.word, word.picture]).sort(), `stage ${stage}`).toEqual(
        [...(SETTLED_PICTURES[stage] ?? [])].sort(),
      );
      const pictures = pictured.map((word) => word.picture);
      expect(new Set(pictures).size, `stage ${stage}`).toBe(pictures.length);
      for (const picture of pictures)
        for (const banned of ['🪺', '🫘', '🐦‍⬛']) expect(picture).not.toContain(banned);
    }
    // Stage 2 pictures usable: its own 17 plus stage 1's 27.
    expect(STAGE1_WORDS.filter((w) => w.picture).length + 17).toBeGreaterThanOrEqual(28);
  });
});
