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

  it('no icon repeats within a sticker page', () => {
    const repeats = STICKER_TOPICS.flatMap((topic) => {
      const icons = catalogStickers()
        .filter((s) => s.topic === topic)
        .map(({ id }) => stickerEmoji(topic, id));
      return [...new Set(icons.filter((icon, i) => icons.indexOf(icon) !== i))].map(
        (icon) => `${topic} ${icon}`,
      );
    });
    expect(repeats).toEqual([]);
  });

  it('no icon is unkind for a child or a box on an older iPad (Emoji 13 or later)', () => {
    const unkind = new Set(['🪓', '🕳️', '🕳', '🛑', '🔻']);
    const emoji12 = (c: number) =>
      (c >= 0x1fa70 && c <= 0x1fa73) ||
      (c >= 0x1fa78 && c <= 0x1fa7a) ||
      (c >= 0x1fa80 && c <= 0x1fa82) ||
      (c >= 0x1fa90 && c <= 0x1fa95);
    const tooNew = (c: number) =>
      (c >= 0x1fa70 && !emoji12(c)) ||
      (c >= 0x1f7f0 && c <= 0x1f7ff) ||
      (c >= 0x1f6d6 && c <= 0x1f6df) ||
      [0x1f90c, 0x1f972, 0x1f977, 0x1f978, 0x1f9a3, 0x1f9a4, 0x1f9cb, 0x1f9cc].includes(c) ||
      (c >= 0x1f9ab && c <= 0x1f9ad);
    const bad = catalogStickers()
      .map(({ topic, id }) => ({ id, icon: stickerEmoji(topic, id) }))
      .filter(
        ({ icon }) => unkind.has(icon) || [...icon].some((ch) => tooNew(ch.codePointAt(0) ?? 0)),
      );
    expect(bad.map(({ id, icon }) => `${id} ${icon}`)).toEqual([]);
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
