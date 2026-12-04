import { describe, expect, it } from 'vitest';
import {
  STICKER_TABLES,
  STICKER_TOPICS,
  type StickerTopic,
  TOPIC_SKILLS,
} from '../learning/sticker-book';
import { STICKER_FALLBACK_EMOJI, stickerEmoji } from './sticker-emoji';

/** Every sticker the catalog can ever show, plannable or not yet. */
function catalogStickers(): { topic: StickerTopic; id: string }[] {
  return STICKER_TOPICS.flatMap((topic): { topic: StickerTopic; id: string }[] =>
    topic === 'tables'
      ? STICKER_TABLES.map((n) => ({ topic, id: `table:${n}` }))
      : TOPIC_SKILLS[topic].map((skill) => ({ topic, id: `sk:${skill}` })),
  );
}

describe('sticker emojis', () => {
  it('every sticker in the catalog has its own non-empty icon, never the fallback', () => {
    const missing = catalogStickers().filter(({ topic, id }) => {
      const icon = stickerEmoji(topic, id);
      return icon.trim() === '' || icon === STICKER_FALLBACK_EMOJI;
    });
    expect(missing.map((s) => s.id)).toEqual([]);
  });

  it('a skill keeps its icon whatever its position in the topic list', () => {
    expect(stickerEmoji('measurement', 'sk:meas-ml')).toBe('🥛');
    expect(stickerEmoji('measurement', 'sk:meas-gram-calc')).not.toBe('🥛');
    expect(stickerEmoji('unknown-pattern', 'sk:pattern-add')).toBe('➕');
    expect(stickerEmoji('english-look', 'sk:en-look-read-answer')).toBe('📖');
  });

  it('an unknown skill falls back to the star', () => {
    expect(stickerEmoji('number', 'sk:not-a-skill')).toBe(STICKER_FALLBACK_EMOJI);
  });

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
