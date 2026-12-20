// Guard for the own-written extra-book items: no own sentence is one the stage's
// own generators already produce. Own-written content only counts as extra
// practice when it is new. Twin sentences (same twin key as another own line or a
// sentence-bank line) are reported, not blocked: see the twin report tool.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import type { EnglishItem } from '../../english-types';
import { LOOK_EX_OWN_ITEMS } from './look-ex-own-items';
import { ownMainLines } from './look-ex-own-items-lines';
import { plainSentenceKey } from './look-ex-own-items-sentence-key';
import { lookExUnitForStage } from './look-ex-units';

/** Seeds per script slot and tier when collecting what a stage can generate. */
const SEEDS = 200;
const TIERS: readonly SkillTier[] = [1, 2, 3];

/** The sentence lines one generated item shows the child. */
function generatedLines(item: EnglishItem): string[] {
  switch (item.kind) {
    case 'sentence-builder':
      return [item.cards.join(' ')];
    case 'fill-pattern':
      return [item.sentence.join(' '), ...(item.question ? [item.question] : [])];
    case 'true-false':
    case 'color-by-text':
      return [item.sentence];
    case 'place-sticker':
      return [item.instruction];
    case 'match-pairs':
      return item.pairs.map((pair) => pair.word).filter((word) => word.includes(' '));
    case 'read-and-answer':
      return [...item.text, item.question];
    case 'order-words':
      return item.words.length > 1 && item.words.some((word) => word.length > 1)
        ? [item.words.join(' '), ...(item.question ? [item.question] : [])]
        : [];
    case 'listen-choose-sentence':
      return [item.sentence, ...item.choices];
    case 'number-pictures':
      return [...item.lines];
    default:
      return [];
  }
}

/** Every distinct sentence a stage's script slots generate, plain-keyed. */
function generatedKeysForStage(stage: number): Set<string> {
  const unit = lookExUnitForStage(stage);
  const slotsSeen = new Set<string>();
  const keys = new Set<string>();
  for (const slot of unit.script ?? []) {
    const own = slot.ownFallback ?? slot;
    const slotKey = `${own.skillId}/${own.kind}/${slot.pictureFill ?? ''}/${slot.trueFalseLayout ?? ''}`;
    if (slotsSeen.has(slotKey)) continue;
    slotsSeen.add(slotKey);
    // Slots whose items never show a sentence line contribute no keys, so
    // sweeping their 600 seeds only burns time: letter-pick and word-search
    // fall through generatedLines, and the spell skill's order-words tiles
    // are single letters, which generatedLines also drops. One probe item
    // keeps this honest if a generator ever starts showing a line.
    if (
      own.kind === 'letter-pick' ||
      own.kind === 'word-search' ||
      (own.kind === 'order-words' && own.skillId === 'en-lwb-spell')
    ) {
      let probe: EnglishItem | undefined;
      try {
        probe = generateItem(own.skillId, own.kind, 1, unit, mulberry32(7919 + 1), {
          pictureFill: slot.pictureFill === true,
          trueFalseLayout: slot.trueFalseLayout,
        });
      } catch {
        probe = undefined; // generates nothing here, as in the sweep below
      }
      if (!probe || generatedLines(probe).length === 0) continue;
    }
    for (const tier of TIERS) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        let item: EnglishItem;
        try {
          item = generateItem(own.skillId, own.kind, tier, unit, mulberry32(seed * 7919 + tier), {
            pictureFill: slot.pictureFill === true,
            trueFalseLayout: slot.trueFalseLayout,
          });
        } catch {
          continue; // a slot whose sentence lives only in the pack generates nothing here
        }
        for (const line of generatedLines(item)) keys.add(plainSentenceKey(line));
      }
    }
  }
  return keys;
}

describe('own-written items against the stage generators', () => {
  it('no own sentence is one its own stage already generates', () => {
    const problems: string[] = [];
    const stages = [...new Set(LOOK_EX_OWN_ITEMS.map((entry) => entry.stage))].sort(
      (a, b) => a - b,
    );
    for (const stage of stages) {
      const generated = generatedKeysForStage(stage);
      for (const entry of LOOK_EX_OWN_ITEMS.filter((e) => e.stage === stage)) {
        const main = ownMainLines(entry).filter((line) => plainSentenceKey(line).includes(' '));
        if (main.length === 0) continue;
        const hits = main.filter((line) => generated.has(plainSentenceKey(line)));
        if (hits.length === main.length) {
          problems.push(
            `stage ${stage} ${entry.kind}: ${main.map((line) => `"${line}"`).join(' / ')}`,
          );
        }
      }
    }
    expect(problems).toEqual([]);
  }, 30_000);
});
