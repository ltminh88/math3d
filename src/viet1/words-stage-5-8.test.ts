// The word table of stages 5–8: the settled picture list written by hand, the
// stage totals, at least three words for every rhyme the stage is new, and
// every syllable learned by its stage, sound and unblocked. The plan's
// words-stage-5-8.md is the same table in print.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOOK_SVG_PICTURES } from '../english/content/look/look-svg-pictures';
import { SVG_PICTURES } from '../english/content/svg-pictures';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, splitSyllable } from './syllable';
import { VIET_DRAWN_PICTURES } from './viet-drawn-pictures';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS, type VietWord } from './words';
import { STAGE5_WORDS } from './words-stage5';
import { STAGE6_WORDS } from './words-stage6';
import { STAGE7_WORDS } from './words-stage7';
import { STAGE8_WORDS } from './words-stage8';

const STAGES: readonly (readonly [number, readonly VietWord[], number])[] = [
  [5, STAGE5_WORDS, 80],
  [6, STAGE6_WORDS, 80],
  [7, STAGE7_WORDS, 88],
  [8, STAGE8_WORDS, 72],
];

// The settled picture list, written by hand.
const SETTLED_PICTURES: Readonly<Record<number, readonly (readonly [string, string])[]>> = {
  5: [
    ['cơm', '🍚'],
    ['chim', '🐦'],
    ['đèn', '💡'],
    ['cam', '🍊'],
    ['nấm', '🍄'],
    ['tim', '❤️'],
    ['kem', '🍦'],
    ['tôm', '🦐'],
    ['kim', '🪡'],
    ['lợn', '🐷'],
    ['nhẫn', '💍'],
    ['khăn', '🧣'],
    ['đàn', '🎸'],
    ['kèn', '🎺'],
    ['rắn', '🐍'],
    ['nhện', '🕷️'],
    ['chân', '🦵'],
    ['cân', '⚖️'],
    ['son', '💄'],
    ['giun', '🪱'],
    ['nến', '🕯️'],
    ['nhím', '🦔'],
    ['tắm', '🛀'],
    ['ốm', '🤒'],
    ['bốn', '4️⃣'],
    ['năm', '5️⃣'],
    ['tám', '8️⃣'],
    ['chín', '9️⃣'],
    ['xe lăn', '🦽'],
    ['bàn chân', '🦶'],
    ['gà con', '🐥'],
    ['quần', '👖'],
    ['tím', '🟣'],
    ['đen', '⚫'],
    ['bàn', 'svg:table'],
  ],
  6: [
    ['tai', '👂'],
    ['tay', '✋'],
    ['cây', '🌳'],
    ['mây', '☁️'],
    ['voi', '🐘'],
    ['sói', '🐺'],
    ['chổi', '🧹'],
    ['bơi', '🏊'],
    ['hai', '2️⃣'],
    ['sáu', '6️⃣'],
    ['bảy', '7️⃣'],
    ['túi', '👜'],
    ['núi', '⛰️'],
    ['mũi', '👃'],
    ['gấu', '🐻'],
    ['trâu', '🐃'],
    ['cầu', '🌉'],
    ['dâu', '🍓'],
    ['sao', '⭐'],
    ['đào', '🍑'],
    ['táo', '🍎'],
    ['áo', '👕'],
    ['mèo', '🐱'],
    ['kẹo', '🍬'],
    ['kéo', '✂️'],
    ['lều', '⛺'],
    ['cừu', '🐑'],
    ['giày', '👟'],
    ['váy', '👗'],
    ['chạy', '🏃'],
    ['tàu', '🚢'],
    ['báo', '📰'],
    ['máy bay', '✈️'],
    ['xe tải', '🚚'],
    ['xe máy', '🛵'],
    ['cá sấu', '🐊'],
    ['cá voi', '🐋'],
    ['cây dừa', '🌴'],
    ['chậu cây', '🪴'],
    ['câu cá', '🎣'],
    ['leo núi', '🧗'],
    ['thầy giáo', '👨‍🏫'],
    ['nâu', '🟤'],
    ['tẩy', 'svg:eraser'],
  ],
  7: [
    ['vịt', '🦆'],
    ['tháp', '🗼'],
    ['xúc xắc', '🎲'],
    ['ốc sên', '🐌'],
    ['bút', '🖊️'],
    ['bút chì', '✏️'],
    ['mắt', '👁️'],
    ['hạt dẻ', '🌰'],
    ['vẹt', '🦜'],
    ['tất', '🧦'],
    ['dép', '🩴'],
    ['hộp', '📦'],
    ['hộp cơm', '🍱'],
    ['sóc', '🐿️'],
    ['lạc đà', '🐫'],
    ['lạc', '🥜'],
    ['bắp cải', '🥬'],
    ['cà rốt', '🥕'],
    ['ớt', '🌶️'],
    ['gấu trúc', '🐼'],
    ['xe đạp', '🚲'],
    ['đạp xe', '🚴'],
    ['mặt trời', '☀️'],
    ['trái đất', '🌍'],
    ['cặp', '💼'],
    ['cắt tóc', '💇'],
    ['mực', '🦑'],
    ['một', '1️⃣'],
    ['nốt nhạc', '🎵'],
    ['khóc', '😭'],
    ['hắt hơi', '🤧'],
    ['búp bê', '🪆'],
    ['cốc', 'svg:cup'],
    ['bát', 'svg:bowl'],
    ['quạt', 'svg:fan'],
    ['bếp', 'svg:stove'],
  ],
  8: [
    ['bánh mì', '🍞'],
    ['bánh quy', '🍪'],
    ['bánh kem', '🍰'],
    ['sách', '📚'],
    ['bóng', '⚽'],
    ['bóng rổ', '🏀'],
    ['bóng bay', '🎈'],
    ['trứng', '🥚'],
    ['xanh', '🟢'],
    ['vàng', '🟡'],
    ['kính', '👓'],
    ['ếch', '🐸'],
    ['chanh', '🍋'],
    ['tranh', '🖼️'],
    ['ong', '🐝'],
    ['trăng', '🌙'],
    ['răng', '🦷'],
    ['trống', '🥁'],
    ['công', '🦚'],
    ['rồng', '🐉'],
    ['khủng long', '🦕'],
    ['cầu vồng', '🌈'],
    ['đồng hồ', '⏰'],
    ['máy tính', '💻'],
    ['máy ảnh', '📷'],
    ['bình sữa', '🍼'],
    ['đèn lồng', '🏮'],
    ['cá vàng', '🐠'],
    ['thang', '🪜'],
    ['thùng rác', '🗑️'],
    ['cây thông', '🌲'],
    ['mạng nhện', '🕸️'],
    ['bỏng ngô', '🍿'],
    ['lịch', '📅'],
    ['bảng', 'svg:board'],
    ['công chúa', 'svg:princess'],
    ['cổng', 'svg:gate'],
    ['tủ lạnh', 'svg:fridge'],
    ['chong chóng', 'svg:pinwheel'],
  ],
};

const syllables = (word: string): string[] => word.split(' ');

describe('the word table of stages 5 to 8', () => {
  it.each(STAGES)('stage %i has its words', (_stage, words, count) => {
    expect(words).toHaveLength(count);
    expect(new Set(words.map((word) => word.word)).size).toBe(count);
  });

  it('no word is repeated from an earlier stage', () => {
    const earlier = [STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS].flatMap((words) =>
      words.map((word) => word.word),
    );
    const all = [...earlier, ...STAGES.flatMap(([, words]) => words.map((word) => word.word))];
    expect(new Set(all).size).toBe(all.length);
  });

  it('every word is learned by its stage, sound and unblocked, with a phrase', () => {
    for (const [stage, words] of STAGES) {
      const known = learnedBy(stage);
      for (const entry of words) {
        const phrase = entry.phrase.split(' ');
        expect(phrase.length, entry.word).toBeGreaterThanOrEqual(2);
        expect(phrase.length, entry.word).toBeLessThanOrEqual(4);
        expect(phrase, entry.word).toContain(syllables(entry.word)[0]);
        for (const syllable of syllables(entry.word)) {
          const split = splitSyllable(syllable);
          expect(split, `${stage}: ${entry.word}`).toBeDefined();
          if (!split) continue;
          expect(known.initials.has(split.initial), `${stage}: ${entry.word}`).toBe(true);
          expect(known.rhymes.has(split.rhyme), `${stage}: ${entry.word}`).toBe(true);
          expect(isSoundSyllable(syllable), `${stage}: ${entry.word}`).toBe(true);
          expect(isBlockedSyllable(syllable), `${stage}: ${entry.word}`).toBe(false);
        }
      }
    }
  });

  it('every rhyme new to a stage stands in at least three of its words', () => {
    for (const [stage, words] of STAGES) {
      const fresh = STAGE_SOUNDS[stage - 1]?.rhymes ?? [];
      for (const rhyme of fresh) {
        const carrying = words.filter((entry) =>
          syllables(entry.word).some((syllable) => splitSyllable(syllable)?.rhyme === rhyme),
        );
        expect(carrying.length, `stage ${stage} rhyme ${rhyme}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('the pictures are exactly the settled list, none beside two words of one stage', () => {
    for (const [stage, words] of STAGES) {
      const pictured = words.filter((word) => word.picture);
      expect(pictured.map((word) => [word.word, word.picture]).sort(), `stage ${stage}`).toEqual(
        [...(SETTLED_PICTURES[stage] ?? [])].sort(),
      );
      const pictures = pictured.map((word) => word.picture);
      expect(new Set(pictures).size, `stage ${stage}`).toBe(pictures.length);
    }
  });

  it('every svg: picture name finds a picture', () => {
    for (const [, words] of STAGES)
      for (const entry of words) {
        if (!entry.picture?.startsWith('svg:')) continue;
        const name = entry.picture.slice('svg:'.length);
        const found = VIET_DRAWN_PICTURES[name] ?? LOOK_SVG_PICTURES[name] ?? SVG_PICTURES[name];
        expect(found, entry.word).toBeTruthy();
        if (VIET_DRAWN_PICTURES[name]) expect(found).toContain("viewBox='0 0 64 64'");
      }
    expect(Object.keys(VIET_DRAWN_PICTURES).sort()).toEqual(
      ['bowl', 'cup', 'fan', 'fridge', 'gate', 'pinwheel', 'stove'].sort(),
    );
  });

  it('words-stage-5-8.md prints the same table', () => {
    const printed = readFileSync('plans/261229-1400-vietnamese-grade1/words-stage-5-8.md', 'utf8');
    for (const [stage, words] of STAGES)
      for (const entry of words)
        expect(printed, entry.word).toContain(`| ${stage} | ${entry.word} | ${entry.phrase} |`);
  });
});
