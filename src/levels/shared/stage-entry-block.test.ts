import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import lookLevel from '../look';
import lookWbLevel from '../look-wb';
import { blockedEntryHint, gateStageSuffix } from './stage-entry-block';

const lookStars = (upTo: number, stars = 2) => ({
  look: { stageStars: Array.from({ length: 52 }, (_, i) => (i < upTo ? stars : 0)) },
});

const forceReady = (on: boolean) => {
  globalThis.__LOOK_WB_READY__ = on ? true : undefined;
};

describe('blockedEntryHint', () => {
  afterEach(() => forceReady(false));

  it('a sequential level is never blocked, even on a locked next stage', () => {
    expect(blockedEntryHint(lookLevel, { look: { stageStars: [1, 1, 1, 1, 1, 1, 1, 1, 1] } })).toBe(
      null,
    );
  });

  it('every workbook stage is ready content: stage 4–21 opens from its LOOK stage too', () => {
    expect(blockedEntryHint(lookWbLevel, lookStars(52), 4)).toBe(null);
    expect(blockedEntryHint(lookWbLevel, lookStars(52), 21)).toBe(null);
    expect(blockedEntryHint(lookWbLevel, lookStars(16), 4)).toBe('Qua chặng 17 của LOOK để mở');
    expect(blockedEntryHint(lookWbLevel, lookStars(51), 21)).toBe('Qua chặng 52 của LOOK để mở');
    const firstThreeDone = { ...lookStars(52), 'look-wb': { stageStars: [3, 3, 3] } };
    expect(blockedEntryHint(lookWbLevel, firstThreeDone)).toBe(null);
  });

  it('real readiness: stages 1–3 open from LOOK progress alone', () => {
    expect(blockedEntryHint(lookWbLevel, {})).toBe('Qua chặng 10 của LOOK để mở');
    expect(blockedEntryHint(lookWbLevel, lookStars(10))).toBe(null);
    expect(blockedEntryHint(lookWbLevel, lookStars(52), 2)).toBe(null);
    expect(blockedEntryHint(lookWbLevel, lookStars(52), 3)).toBe(null);
    expect(blockedEntryHint(lookWbLevel, lookStars(13), 3)).toBe('Qua chặng 16 của LOOK để mở');
  });

  describe('with every workbook stage ready', () => {
    beforeEach(() => forceReady(true));

    it('refuses entry while no starless stage is open, naming the LOOK stage', () => {
      expect(blockedEntryHint(lookWbLevel, {})).toBe('Qua chặng 10 của LOOK để mở');
      expect(blockedEntryHint(lookWbLevel, lookStars(13, 1))).toBe('Qua chặng 10 của LOOK để mở');
      expect(
        blockedEntryHint(lookWbLevel, { ...lookStars(10), 'look-wb': { stageStars: [3] } }),
      ).toBe('Qua chặng 13 của LOOK để mở');
    });

    it('opens once the next starless stage is open', () => {
      expect(blockedEntryHint(lookWbLevel, lookStars(10))).toBe(null);
      expect(
        blockedEntryHint(lookWbLevel, { ...lookStars(13), 'look-wb': { stageStars: [3] } }),
      ).toBe(null);
    });

    it('a requested stage is checked itself: a starred replay enters, a locked one does not', () => {
      const levels = { ...lookStars(10), 'look-wb': { stageStars: [3] } };
      expect(blockedEntryHint(lookWbLevel, levels, 1)).toBe(null);
      expect(blockedEntryHint(lookWbLevel, levels, 3)).toBe('Qua chặng 16 của LOOK để mở');
    });
  });
});

describe('gateStageSuffix', () => {
  afterEach(() => forceReady(false));

  it('says the stage line while a stage is open, the lock hint when none is', () => {
    forceReady(true);
    expect(gateStageSuffix(lookWbLevel, lookStars(10))).toBe('Chặng 1/21');
    expect(gateStageSuffix(lookWbLevel, {})).toBe('Qua chặng 10 của LOOK để mở');
    forceReady(false);
    expect(gateStageSuffix(lookWbLevel, lookStars(10))).toBe('Chặng 1/21');
    const firstThreeDone = { ...lookStars(52), 'look-wb': { stageStars: [3, 3, 3] } };
    expect(gateStageSuffix(lookWbLevel, firstThreeDone)).toBe('Chặng 4/21');
  });

  it('keeps the sequential stage line and says nothing when every stage is done', () => {
    expect(gateStageSuffix(lookLevel, { look: { stageStars: [2, 2] } })).toBe('Chặng 3/52');
    expect(gateStageSuffix(lookLevel, lookStars(52))).toBe(null);
  });
});
