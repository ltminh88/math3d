// Sticker emojis (phase 12, moved out of sticker-book.ts in Math P10 so it is testable in node):
// tables by table number 2–9; every skill sticker by its skill id, so a skill added mid-list
// never shifts its neighbours' pictures. sticker-emoji.test.ts fails when a catalog skill has none.
import type { StickerTopic } from '../learning/sticker-book';
import { ENGLISH_STICKER_EMOJI } from './sticker-emoji-english';
import { MATH_TOPIC_STICKER_EMOJI } from './sticker-emoji-math-topics';
import { NUMBER_ARITHMETIC_STICKER_EMOJI } from './sticker-emoji-number-arithmetic';

export const STICKER_FALLBACK_EMOJI = '⭐';

const TABLE_EMOJI: readonly string[] = ['🌱', '🌻', '🌷', '🌼', '🌿', '🍀', '🌸', '🌺'];

const SKILL_EMOJI: Readonly<Record<string, string>> = {
  ...MATH_TOPIC_STICKER_EMOJI,
  ...NUMBER_ARITHMETIC_STICKER_EMOJI,
  ...ENGLISH_STICKER_EMOJI,
};

export function stickerEmoji(topic: StickerTopic, id: string): string {
  if (topic === 'tables') return TABLE_EMOJI[Number(id.slice(6)) - 2] ?? STICKER_FALLBACK_EMOJI;
  return SKILL_EMOJI[id.slice(3)] ?? STICKER_FALLBACK_EMOJI;
}
