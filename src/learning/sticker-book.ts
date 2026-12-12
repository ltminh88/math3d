// Sticker book derivation (phase 12, pure): a sticker is earned ⟺ its unit reached Leitner
// box 4+. The book reads the fact/skill stats the store already holds, so stickers need no
// storage: an old save's boxes *are* its stickers, and nothing can desync from real mastery.
import { isEnglishSkillPlannable } from '../english/engine/item-planner';
import type { EnglishSkillId } from '../english/english-types';
import { divFactsForTables, mulFactsForTables } from './curriculum-tables';
import type { StickerTopic } from './sticker-topics';
import { STICKER_TOPICS, TOPIC_SKILLS } from './sticker-topics';

export type { StickerTopic };
export { STICKER_TOPICS, TOPIC_SKILLS };

import { type FactKey, skillKey } from './fact-key';
import type { FactStat } from './learning-types';

/** A unit reaches its sticker at Leitner box 4 (tier 2), before full mastery (box 5). */
export const STICKER_EARN_BOX = 4;
/** Share of a table's mul+div facts at box 4+ that earns the table's sticker. */
export const TABLE_STICKER_SHARE = 0.7;
/** Tables with a sticker: 2–9 (table 10 has no level and no sticker). */
export const STICKER_TABLES: readonly number[] = [2, 3, 4, 5, 6, 7, 8, 9];

export interface Sticker {
  /** 'table:3' for a table, 'sk:<skillId>' for a skill. */
  readonly id: string;
  readonly topic: StickerTopic;
  readonly earned: boolean;
  /**
   * Skill stickers: the skill's Leitner box. Table stickers: how many of the table's
   * mul+div facts are already at box 4+ (the progress behind the 70% rule). The book
   * never prints this number for the child — it shows earned stickers in colour and
   * unearned ones as grey outlines.
   */
  readonly box: number;
}

type Stats = Readonly<Record<FactKey, FactStat | undefined>>;

/** All 47 stickers, in book order, derived from the stats alone. */
export function deriveStickers(stats: Stats): Sticker[] {
  const boxOf = (key: FactKey): number => stats[key]?.box ?? 1;
  const stickers: Sticker[] = STICKER_TABLES.map((table) => {
    const facts = [...mulFactsForTables([table]), ...divFactsForTables([table])];
    const at = facts.filter((k) => boxOf(k) >= STICKER_EARN_BOX).length;
    return {
      id: `table:${table}`,
      topic: 'tables',
      earned: at / facts.length >= TABLE_STICKER_SHARE,
      box: at,
    };
  });
  for (const topic of STICKER_TOPICS) {
    if (topic === 'tables') continue;
    for (const skill of TOPIC_SKILLS[topic]) {
      // R204: an English skill no run can play yet has no sticker — the child
      // must never see a cell it cannot earn. (3A/3B unhide it by scheduling
      // the skill in a stage map, which flips isEnglishSkillPlannable.)
      if (
        (topic === 'english' || topic === 'english-look') &&
        !isEnglishSkillPlannable(skill as EnglishSkillId)
      ) {
        continue;
      }
      const box = boxOf(skillKey(skill));
      stickers.push({ id: `sk:${skill}`, topic, earned: box >= STICKER_EARN_BOX, box });
    }
  }
  return stickers;
}

/** Earned/total for one topic page (the header count, e.g. 3/8). */
export function topicProgress(
  stickers: readonly Sticker[],
  topic: StickerTopic,
): { earned: number; total: number } {
  const page = stickers.filter((s) => s.topic === topic);
  return { earned: page.filter((s) => s.earned).length, total: page.length };
}

/**
 * Topics with at least one sticker, in book order. A family topic stays hidden until its
 * first skill exists — an empty page would show nothing to tap.
 */
export function visibleTopics(stickers: readonly Sticker[]): StickerTopic[] {
  return STICKER_TOPICS.filter((t) => stickers.some((s) => s.topic === t));
}

/**
 * The earning announcement, tracked in memory per session: `noteBaseline` snapshots the
 * stickers the child already owns (an old save's stickers never announce); `check`
 * returns each newly earned sticker exactly once.
 */
export interface EarningTracker {
  noteBaseline(stats: Stats): void;
  check(stats: Stats): Sticker[];
}

export function createEarningTracker(): EarningTracker {
  const announced = new Set<string>();
  let baselined = false;
  const noteBaseline = (stats: Stats): void => {
    for (const s of deriveStickers(stats)) if (s.earned) announced.add(s.id);
    baselined = true;
  };
  const check = (stats: Stats): Sticker[] => {
    if (!baselined) {
      // First sight is the baseline: nothing earned before this session announces.
      noteBaseline(stats);
      return [];
    }
    const fresh = deriveStickers(stats).filter((s) => s.earned && !announced.has(s.id));
    for (const s of fresh) announced.add(s.id);
    return fresh;
  };
  return { noteBaseline, check };
}
