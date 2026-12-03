import { describe, expect, it } from 'vitest';
import lookLevel from '../look';
import lookWbLevel from '../look-wb';
import { blockedEntryHint } from './stage-entry-block';

const lookStars = (upTo: number, stars = 2) => ({
  look: { stageStars: Array.from({ length: 52 }, (_, i) => (i < upTo ? stars : 0)) },
});

describe('blockedEntryHint', () => {
  it('a sequential level is never blocked, even on a locked next stage', () => {
    expect(blockedEntryHint(lookLevel, { look: { stageStars: [1, 1, 1, 1, 1, 1, 1, 1, 1] } })).toBe(
      null,
    );
  });

  it('the workbook gate refuses entry while no starless stage is open, naming the LOOK stage', () => {
    expect(blockedEntryHint(lookWbLevel, {})).toBe('Qua bài 10 của LOOK để mở');
    expect(blockedEntryHint(lookWbLevel, lookStars(13, 1))).toBe('Qua bài 10 của LOOK để mở');
    expect(
      blockedEntryHint(lookWbLevel, { ...lookStars(10), 'look-wb': { stageStars: [3] } }),
    ).toBe('Qua bài 13 của LOOK để mở');
  });

  it('opens once the next starless stage is open', () => {
    expect(blockedEntryHint(lookWbLevel, lookStars(10))).toBe(null);
    expect(
      blockedEntryHint(lookWbLevel, { ...lookStars(13), 'look-wb': { stageStars: [3] } }),
    ).toBe(null);
  });
});
