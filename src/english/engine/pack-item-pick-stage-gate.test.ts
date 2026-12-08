import { describe, expect, it } from 'vitest';
import type { EnglishItem } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import { type PackSlot, pickPackItem } from './pack-item-pick';

// Made-up words only (never book text): the gate works on stage numbers and fingerprints.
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

const slot: PackSlot = { skillId: 'en-words-a-d', kind: 'listen-pick-picture' };
const fp = (item: EnglishItem | undefined): number => englishItemFingerprint(item as EnglishItem);

describe('pickPackItem stage gate', () => {
  it('never picks an item of a later stage, even unseen and first in the array', () => {
    const pack = [listen('zib'), listen('wug')];
    const itemStages = [5, 3];
    expect(pickPackItem(pack, new Set(), slot, [], { stage: 3, itemStages })).toBe(1);
    expect(pickPackItem(pack, new Set(), slot, [fp(pack[1])], { stage: 3, itemStages })).toBe(1);
    expect(pickPackItem(pack, new Set([1]), slot, [], { stage: 3, itemStages })).toBe(-1);
    expect(pickPackItem([listen('zib')], new Set(), slot, [], { stage: 4, itemStages })).toBe(-1);
  });

  it('prefers an unseen item of the current stage over earlier stages', () => {
    const pack = [listen('zib'), listen('wug'), listen('tib')];
    const itemStages = [1, 2, 4];
    expect(pickPackItem(pack, new Set(), slot, [], { stage: 4, itemStages })).toBe(2);
  });

  it('when the current stage is used up, takes unseen earlier stages nearest first', () => {
    const pack = [listen('zib'), listen('wug'), listen('tib'), listen('mox'), listen('pell')];
    const itemStages = [1, 3, 2, 4, 3];
    const gate = { stage: 4, itemStages };
    const used = new Set<number>();
    const picks: number[] = [];
    for (let round = 0; round < 5; round++) {
      const index = pickPackItem(pack, used, slot, [], gate);
      used.add(index);
      picks.push(index);
    }
    expect(picks).toEqual([3, 1, 4, 2, 0]);
  });

  it('a seen current-stage item gives way to an unseen earlier-stage item', () => {
    const pack = [listen('zib'), listen('wug')];
    const gate = { stage: 2, itemStages: [1, 2] };
    expect(pickPackItem(pack, new Set(), slot, [fp(pack[1])], gate)).toBe(0);
  });

  it('once all are seen, the least recently seen stays within stage ≤ current', () => {
    const pack = [listen('zib'), listen('wug'), listen('tib')];
    const gate = { stage: 2, itemStages: [3, 2, 1] };
    const seen = [fp(pack[0]), fp(pack[2]), fp(pack[1])];
    expect(pickPackItem(pack, new Set(), slot, seen, gate)).toBe(2);
    const later = [fp(pack[2]), fp(pack[1]), fp(pack[0])];
    expect(pickPackItem(pack, new Set(), slot, later, gate)).toBe(2);
  });

  it('a stage with no items of its own or earlier gets no pack item', () => {
    const pack = [listen('zib'), listen('wug')];
    const gate = { stage: 1, itemStages: [2, 9] };
    expect(pickPackItem(pack, new Set(), slot, [], gate)).toBe(-1);
  });

  it('an item with no known stage is never picked', () => {
    const pack = [listen('zib'), listen('wug')];
    const gate = { stage: 9, itemStages: [undefined, 4] };
    expect(pickPackItem(pack, new Set(), slot, [], gate)).toBe(1);
    expect(pickPackItem(pack, new Set([1]), slot, [], gate)).toBe(-1);
    expect(pickPackItem(pack, new Set(), slot, [], { stage: 9, itemStages: [] })).toBe(-1);
  });

  it('a stage past the last pack stage draws from every stage', () => {
    const pack = [listen('zib'), listen('wug')];
    const gate = { stage: 30, itemStages: [9, 12] };
    expect(pickPackItem(pack, new Set(), slot, [], gate)).toBe(1);
  });
});
