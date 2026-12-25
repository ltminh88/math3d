// The book's pictures arrive after its questions. A question is remembered by what it asks, not by
// whether its picture was there yet, so one that was played stays played when the picture comes.
import { describe, expect, it } from 'vitest';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { pictureFillItem } from '../../english/engine/items/picture-fill-item';
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishItem } from '../../english/english-types';
import { createLastRunItems } from '../../learning/last-run-items';
import { newFactStat } from '../../learning/leitner-box';
import { mulberry32 } from '../../learning/seeded-rng';
import type { LevelLearning } from '../../levels/shared/level-types';
import { itemForRound } from './english-run-round-item';
import type { EnglishRoundContext } from './english-run-round-types';

const unit = ENGLISH_BOOKS.look.unitForStage(1);
const SKILL = 'en-look-u1-pattern';
const question = pictureFillItem(SKILL, mulberry32(3));

/** The question as the book has it: its picture only named, or already there. */
const bookItem = (picture: string) => ({ ...question, source: 'pack', picture }) as EnglishItem;
const named = bookItem('img:made-up');
const arrived = bookItem('data:image/png;base64,AAAA');

/** The item of a round for a child who met `seen`, with the one book question loaded. */
function draw(seen: number[]) {
  const usedPack = new Set<number>();
  const ctx = {
    unit,
    learning: {
      stats: () => ({ [`sk:${SKILL}`]: { ...newFactStat(), seen } }),
      rng: mulberry32(1),
    } as unknown as LevelLearning,
    lastRun: createLastRunItems(null).begin('one round'),
    packItems: [arrived],
    packRefItems: [named],
    packGate: { stage: 1, itemStages: [1] },
    usedPack,
    shown: [],
  } as unknown as EnglishRoundContext;
  return itemForRound(ctx, {
    skillId: SKILL,
    kind: 'fill-pattern',
    pictureFill: true,
    source: 'own',
  });
}

describe('a book question whose picture has arrived', () => {
  it('is another item than the one that only names its picture', () => {
    expect(englishItemFingerprint(arrived)).not.toBe(englishItemFingerprint(named));
  });

  it('shows the picture and is remembered by the name of the picture', async () => {
    const { item, fingerprint } = await draw([]);
    expect(item).toBe(arrived);
    expect(fingerprint).toBe(englishItemFingerprint(named));
  });

  it('counts as met when it was played before the picture came', async () => {
    const { item } = await draw([englishItemFingerprint(named)]);
    expect(item.source).toBe('own');
  });
});
