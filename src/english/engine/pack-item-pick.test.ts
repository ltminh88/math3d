import { describe, expect, it } from 'vitest';
import type { EnglishItem } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import { type PackSlot, pickPackItem } from './pack-item-pick';

// Made-up words only (never book text): the pick works on fingerprints, not content.
const listen = (word: string): EnglishItem => ({
  kind: 'listen-pick-picture',
  skillId: 'en-words-a-d',
  source: 'pack',
  word,
  choices: [
    { word, picture: 'p' },
    { word: 'qux', picture: 'q' },
  ],
});

const fill = (word: string, picture?: string): EnglishItem => ({
  kind: 'fill-pattern',
  skillId: 'en-pattern-this-is',
  source: 'pack',
  sentence: ['This', 'is', 'a', word],
  blankIndex: 3,
  options: [word, 'qux'],
  ...(picture === undefined ? {} : { picture }),
});

const listenSlot: PackSlot = { skillId: 'en-words-a-d', kind: 'listen-pick-picture' };
const fp = (item: EnglishItem | undefined): number => englishItemFingerprint(item as EnglishItem);
/** Every item in the run's own stage: the stage gate lets them all through. */
const pickOneStage = (
  items: readonly EnglishItem[],
  used: ReadonlySet<number>,
  slot: PackSlot,
  seen: readonly number[],
): number => pickPackItem(items, used, slot, seen, { stage: 1, itemStages: items.map(() => 1) });

describe('pickPackItem', () => {
  it('returns -1 for an empty pack', () => {
    expect(pickOneStage([], new Set(), listenSlot, [])).toBe(-1);
  });

  it('with nothing seen, takes the first matching item (old behaviour)', () => {
    const pack = [fill('zib'), listen('zib'), listen('wug')];
    expect(pickOneStage(pack, new Set(), listenSlot, [])).toBe(1);
  });

  it('a single matching item is taken even when already seen', () => {
    const pack = [fill('zib'), listen('zib')];
    expect(pickOneStage(pack, new Set(), listenSlot, [fp(pack[1])])).toBe(1);
  });

  it('skips a seen item while an unseen matching one exists', () => {
    const pack = [listen('zib'), listen('wug')];
    expect(pickOneStage(pack, new Set(), listenSlot, [fp(pack[0])])).toBe(1);
  });

  it('3 matching items over 3 runs show all 3, run 4 returns the least recently seen', () => {
    const pack = [listen('zib'), listen('wug'), listen('tib')];
    const seen: number[] = [];
    const picks: number[] = [];
    for (let run = 0; run < 4; run++) {
      const index = pickOneStage(pack, new Set(), listenSlot, seen);
      picks.push(index);
      seen.push(fp(pack[index]));
    }
    expect(picks).toEqual([0, 1, 2, 0]);
  });

  it('least recently seen uses the last occurrence of a repeated fingerprint', () => {
    const pack = [listen('zib'), listen('wug')];
    const seen = [fp(pack[0]), fp(pack[1]), fp(pack[0])];
    expect(pickOneStage(pack, new Set(), listenSlot, seen)).toBe(1);
  });

  it('two same slots in one run take two different items, then none', () => {
    const pack = [listen('zib'), listen('wug')];
    const used = new Set<number>();
    const seen: number[] = [];
    for (let round = 0; round < 2; round++) {
      const index = pickOneStage(pack, used, listenSlot, seen);
      used.add(index);
      seen.push(fp(pack[index]));
    }
    expect([...used].sort()).toEqual([0, 1]);
    expect(pickOneStage(pack, used, listenSlot, seen)).toBe(-1);
  });

  it('never picks an item whose skill, kind or picture fill does not match', () => {
    const pack = [
      { ...listen('zib'), skillId: 'en-words-e-h' } as EnglishItem,
      fill('zib'),
      fill('wug', 'pic'),
    ];
    expect(pickOneStage(pack, new Set(), listenSlot, [])).toBe(-1);
    const plain: PackSlot = { skillId: 'en-pattern-this-is', kind: 'fill-pattern' };
    expect(pickOneStage(pack, new Set(), plain, [fp(pack[1])])).toBe(1);
    expect(pickOneStage(pack, new Set(), { ...plain, pictureFill: true }, [fp(pack[2])])).toBe(2);
  });

  it('a slot with a true-false layout takes only items of that layout (single = one picture)', () => {
    const trueFalse = (pictures: string[]): EnglishItem => ({
      kind: 'true-false',
      skillId: 'en-lwb-true-false',
      source: 'pack',
      pictures,
      sentence: `Zibbet sees ${pictures.length} quokka.`,
      answer: true,
    });
    const pack = [trueFalse(['a', 'b', 'c']), trueFalse(['a'])];
    const slot: PackSlot = { skillId: 'en-lwb-true-false', kind: 'true-false' };
    expect(pickOneStage(pack, new Set(), { ...slot, trueFalseLayout: 'single' }, [])).toBe(1);
    expect(pickOneStage(pack, new Set(), { ...slot, trueFalseLayout: 'row' }, [])).toBe(0);
    expect(
      pickOneStage([pack[1] as EnglishItem], new Set(), { ...slot, trueFalseLayout: 'row' }, []),
    ).toBe(-1);
    expect(
      pickOneStage([pack[0] as EnglishItem], new Set(), { ...slot, trueFalseLayout: 'single' }, []),
    ).toBe(-1);
    expect(pickOneStage(pack, new Set(), slot, [])).toBe(0);
  });
});
