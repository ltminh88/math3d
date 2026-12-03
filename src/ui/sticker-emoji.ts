// Sticker emojis (phase 12, moved out of sticker-book.ts in Math P10 so it is testable in node):
// one emoji per sticker, in TOPIC_SKILLS order per topic; tables by table number 2–9.
import { type StickerTopic, TOPIC_SKILLS } from '../learning/sticker-book';

export const STICKER_FALLBACK_EMOJI = '⭐';

/** One emoji per sticker, in derivation order (TOPIC_SKILLS order per topic, tables 2–9). */
const TOPIC_EMOJI: Record<StickerTopic, readonly string[]> = {
  tables: ['🌱', '🌻', '🌷', '🌼', '🌿', '🍀', '🌸', '🌺'],
  remainder: ['🍰', '🍕'],
  'unknown-pattern': ['🔍', '❓', '➕', '➖', '🎵'],
  'expression-logic': ['🧮', '🔣', '📖', '✅', '💡', '🛒', '🍎', '🎈', '🧺', '🏃', '🎲'],
  geometry: ['📍', '⭕', '🛞', '📐', '🔲', '🟦', '🔺', '📦', '🧊', '🎲', '〰️', '📌'],
  measurement: ['📏', '🔎', '⚖️', '🥛', '🌡️', '⬡', '▭', '◼', '🟫', '🟥', '⬛', '🏡'],
  // Family topics have no stickers yet; their emojis land with their first skills.
  number: [],
  arithmetic: [],
  fraction: [],
  time: [],
  money: [],
  data: [],
  english: [],
  // Look 1, in LOOK_SKILL_IDS order: Starter (numbers, colours, greetings),
  // one unit emoji per words skill, 💬 per pattern skill, phonics last.
  'english-look': [
    '🔢',
    '🎨',
    '👋',
    '🎒',
    '🧸',
    '👩‍🏫',
    '👨‍👩‍👧',
    '🖐️',
    '🏠',
    '🏪',
    '🐄',
    '👕',
    '🍎',
    '🏖️',
    '⚽',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '💬',
    '🔤',
    '🔡',
    // Expansion Phase 0: the four new-kind skills, in LOOK_SKILL_IDS order.
    '✏️',
    '🔊',
    '💬',
    '📖',
  ],
};

export function stickerEmoji(topic: StickerTopic, id: string): string {
  if (topic === 'tables')
    return TOPIC_EMOJI.tables[Number(id.slice(6)) - 2] ?? STICKER_FALLBACK_EMOJI;
  const index = TOPIC_SKILLS[topic].indexOf(id.slice(3));
  return TOPIC_EMOJI[topic]?.[index] ?? STICKER_FALLBACK_EMOJI;
}
