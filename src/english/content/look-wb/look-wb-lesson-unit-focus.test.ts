// A lesson drills its own unit: true/false, the sentence board, the sentence builder,
// place-sticker, color-by-text and value-check take at least half of what they show from the
// unit, and the rest from earlier units (the last lesson's activity phrases name no placeable
// thing, so its place-sticker round reviews earlier ones; color-by-text and value-check only
// run in their listed lessons).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem } from '../../engine/item-generators';
import type { EnglishItem, EnglishItemKind, EnglishSkillId } from '../../english-types';
import { lookWordByName } from '../look/look-units';
import { bankWordsIn } from './look-wb-bank-words';
import { COLOR_BY_TEXT_UNITS, VALUE_CHECK_UNITS } from './look-wb-kind-support';
import { lookUnitWords } from './look-wb-known-words';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { TRUE_FALSE_OBJECT_WORDS } from './look-wb-true-false-objects';
import { lookWbUnitForStage } from './look-wb-units';

const SEEDS = 500;
const LESSONS = LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'lesson').map((r) => ({
  stage: r.stage,
  unit: r.wordUnits[0] as number,
}));
const MIN_OWN_SHARE = 0.5;
const MAX_OWN_SHARE = 0.95;

const ownWords = (unit: number): Set<string> => new Set(lookUnitWords(unit).map((w) => w.word));

/** The true/false things a lesson's own unit teaches (U3–U5, U7 and U12 teach none). */
const ownObjects = (unit: number): string[] =>
  TRUE_FALSE_OBJECT_WORDS.filter((word) => ownWords(unit).has(word));

const usesOwn = (text: string, own: Set<string>): boolean =>
  bankWordsIn(text).some((word) => own.has(word));

/** The share of 500 seeds' units (one per item, or one per board sentence) from the own unit. */
function ownShare(stage: number, unit: number, skillId: EnglishSkillId, kind: EnglishItemKind) {
  const own = ownWords(unit);
  const ownPictures = new Set(ownObjects(unit).map((w) => lookWordByName(w)?.picture));
  const hits: boolean[] = [];
  for (let seed = 0; seed < SEEDS; seed++) {
    const item: EnglishItem = generateItem(
      skillId,
      kind,
      1,
      lookWbUnitForStage(stage),
      mulberry32(seed),
    );
    if (item.kind === 'true-false') {
      hits.push(usesOwn(item.sentence, own) || item.pictures.some((p) => ownPictures.has(p)));
    } else if (item.kind === 'match-pairs') {
      for (const pair of item.pairs) hits.push(usesOwn(pair.word, own));
    } else if (item.kind === 'sentence-builder') {
      hits.push(usesOwn(item.cards.join(' '), own));
    } else if (item.kind === 'place-sticker') {
      hits.push(usesOwn(item.instruction, own));
    } else if (item.kind === 'color-by-text') {
      hits.push(usesOwn(item.sentence, own));
    } else if (item.kind === 'value-check') {
      hits.push(own.has(item.options[item.answer]?.word ?? ''));
    }
  }
  return hits.filter(Boolean).length / hits.length;
}

const KINDS: readonly [EnglishSkillId, EnglishItemKind][] = [
  ['en-lwb-true-false', 'true-false'],
  ['en-lwb-sentence-match', 'match-pairs'],
  ['en-lwb-sentence-builder', 'sentence-builder'],
  ['en-lwb-place-sticker', 'place-sticker'],
  ['en-lwb-color-by-text', 'color-by-text'],
  ['en-lwb-value-check', 'value-check'],
];

describe('LOOK workbook lessons drill their own unit', () => {
  it('takes at least half its true/false, sentence board, builder, place-sticker, color-by-text and value-check content from the lesson unit', () => {
    const report: string[] = [];
    for (const { stage, unit } of LESSONS) {
      for (const [skillId, kind] of KINDS) {
        const share = ownShare(stage, unit, skillId, kind);
        report.push(`U${unit} ${kind} ${Math.round(share * 100)}%`);
        // A unit with no true/false things of its own can only check earlier units' things;
        // the activity-phrase unit has no placeable thing of its own either.
        const floor =
          (kind === 'true-false' && ownObjects(unit).length === 0) ||
          (kind === 'place-sticker' && unit === 12) ||
          (kind === 'color-by-text' && !COLOR_BY_TEXT_UNITS.includes(unit)) ||
          (kind === 'value-check' && !VALUE_CHECK_UNITS.includes(unit))
            ? 0
            : MIN_OWN_SHARE;
        expect(share, `U${unit} (stage ${stage}) ${kind}`).toBeGreaterThanOrEqual(floor);
        // From U2 on, earlier units fill the rest.
        if (stage > 2) expect(share, `U${unit} ${kind}`).toBeLessThan(MAX_OWN_SHARE);
      }
    }
    expect(report.length).toBe(LESSONS.length * KINDS.length);
  });

  it('only U3, U4, U5, U7 and U12 lack true/false things of their own', () => {
    expect(LESSONS.filter((l) => ownObjects(l.unit).length === 0).map((l) => l.unit)).toEqual([
      3, 4, 5, 7, 12,
    ]);
  });
});
