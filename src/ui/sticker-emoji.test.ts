import { describe, expect, it } from 'vitest';
import { TOPIC_SKILLS } from '../learning/sticker-book';
import { STICKER_FALLBACK_EMOJI, stickerEmoji } from './sticker-emoji';

describe('sticker emojis', () => {
  it('every geometry sticker has its own emoji, never the fallback', () => {
    const emojis = TOPIC_SKILLS.geometry.map((id) => stickerEmoji('geometry', `sk:${id}`));
    for (const [i, e] of emojis.entries())
      expect(e, TOPIC_SKILLS.geometry[i]).not.toBe(STICKER_FALLBACK_EMOJI);
    expect(new Set(emojis).size).toBe(emojis.length);
  });

  it('tables use their own emoji per table 2–9', () => {
    expect(stickerEmoji('tables', 'table:2')).toBe('🌱');
    expect(stickerEmoji('tables', 'table:9')).toBe('🌺');
  });
});
