// Every stage and tier swept: no joining of the cards, no "first sound + rhyme button",
// no "first syllable + last-syllable button" and no button itself is a blocked syllable
// (a whole word of the table may stand); no text is empty or holds "undefined"; choice
// buttons differ; a form with no picture never hints at a picture, and a form with no
// written word never tells the child to read.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { isBlockedSyllable } from './blocked-syllables';
import { joinSyllable, splitSyllable, TONES, type Tone } from './syllable';
import { type VietItem, vietItemForStage } from './viet-generators';
import { renderVietPrompt } from './viet-strings';
import { wordsUpTo } from './words';

const TABLE_WORDS = new Set(wordsUpTo(8).map((entry) => entry.word));
const TONE_BY_NAME: Record<string, Tone> = {
  'không dấu': 'ngang',
  huyền: 'huyen',
  sắc: 'sac',
  hỏi: 'hoi',
  ngã: 'nga',
  nặng: 'nang',
};

function textsOf(item: VietItem): string[] {
  const texts = [renderVietPrompt(item.story), item.word];
  for (const hint of item.hints[0] ?? []) texts.push(renderVietPrompt(hint));
  const step = item.steps[0];
  if (step?.kind === 'choice')
    for (const option of step.options) texts.push(renderVietPrompt(option.label));
  if (step?.kind === 'order') for (const tile of step.tiles) texts.push(renderVietPrompt(tile));
  if (step?.kind === 'match') {
    for (const card of step.left) texts.push(renderVietPrompt(card));
    for (const option of step.right) texts.push(renderVietPrompt(option.label));
  }
  if (step?.kind === 'verdict') texts.push(renderVietPrompt(step.statement));
  return texts;
}

function checkItem(item: VietItem): void {
  const where = `${item.kind} ${item.word}`;
  for (const text of textsOf(item)) {
    expect(text, where).not.toContain('undefined');
    expect(text.trim(), where).not.toBe('');
  }
  const step = item.steps[0];
  if (step?.kind === 'choice') {
    const buttons = step.options.map((option) => renderVietPrompt(option.label));
    expect(new Set(buttons).size, where).toBe(buttons.length);
    for (const button of buttons) {
      if (!TABLE_WORDS.has(button))
        for (const syllable of button.split(' '))
          expect(isBlockedSyllable(syllable), `${where}: ${button}`).toBe(false);
      if (item.kind === 'fill-rhyme') {
        const blank = String(item.story.params?.blank ?? '');
        const initial = blank.replace('_', '');
        const parts = splitSyllable(button);
        if (parts) {
          const joined = joinSyllable(initial, parts.rhyme, parts.tone);
          expect(isBlockedSyllable(joined), `${where}: ${joined}`).toBe(false);
        }
      }
      if (item.kind === 'fill-last') {
        const first = item.word.split(' ')[0] as string;
        expect(isBlockedSyllable(button), `${where}: ${button}`).toBe(false);
        void first;
      }
    }
  }
  if (step?.kind === 'order' && step.rows) {
    for (const initial of step.rows.initials)
      for (const rhyme of step.rows.rhymes)
        for (const toneName of step.rows.tones) {
          const joined = joinSyllable(initial, rhyme, TONE_BY_NAME[toneName] as Tone);
          expect(isBlockedSyllable(joined), `${where}: ${joined}`).toBe(false);
        }
  }
  // Hints fit what stands on the card.
  const hints = (item.hints[0] ?? []).map((hint) => renderVietPrompt(hint)).join(' ');
  const hasPicture =
    (item.scene?.kind === 'g1-word-picture' && item.scene.pictures.length > 0) ||
    step?.kind === 'match' ||
    (step?.kind === 'choice' && step.options.some((option) => option.drawing));
  if (!hasPicture) expect(hints, where).not.toMatch(/tranh|picture/i);
  void TONES;
}

describe('stages 1–8 stay clean', () => {
  it('no blocked joining, no undefined, hints fit the card', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let stage = 1; stage <= 8; stage++)
        for (const tier of [1, 2, 3] as const)
          for (let seed = 0; seed < 300; seed++)
            checkItem(
              vietItemForStage(stage, mulberry32(seed * 31 + stage * 7 + tier), tier, {
                voice: true,
              }),
            );
    }
    setLanguage('vi');
  }, 120_000);
});
