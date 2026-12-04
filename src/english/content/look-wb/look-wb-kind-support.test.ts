import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem } from '../../engine/item-generators';
import type { EnglishItemKind, EnglishSkillId } from '../../english-types';
import {
  LOOK_WB_LAST_STAGE,
  NUMBER_PICTURES_STAGES,
  PICTURE_FILL_UNITS,
  SENTENCE_MATCH_FIRST_STAGE,
} from './look-wb-kind-support';
import { lookWbUnitForStage } from './look-wb-units';

const STAGES = Array.from({ length: LOOK_WB_LAST_STAGE }, (_, i) => i + 1);

/** The stages where `skillId` makes a `kind` item for every one of 20 seeds. */
function supportedStages(skillId: EnglishSkillId, kind: EnglishItemKind): number[] {
  return STAGES.filter((stage) => {
    const unit = lookWbUnitForStage(stage);
    try {
      for (let seed = 0; seed < 20; seed++) generateItem(skillId, kind, 1, unit, mulberry32(seed));
      return true;
    } catch {
      return false;
    }
  });
}

const range = (first: number, last: number): number[] =>
  Array.from({ length: last - first + 1 }, (_, i) => i + first);

describe('where each LOOK workbook variant can run', () => {
  it('sentence match runs from its first stage to the last, never before', () => {
    expect(SENTENCE_MATCH_FIRST_STAGE).toBe(2);
    expect(supportedStages('en-lwb-sentence-match', 'match-pairs')).toEqual(
      range(SENTENCE_MATCH_FIRST_STAGE, LOOK_WB_LAST_STAGE),
    );
  });

  it('number-pictures runs on stages 6–21 only', () => {
    expect(NUMBER_PICTURES_STAGES).toEqual({ first: 6, last: 21 });
    expect(supportedStages('en-lwb-picture-order', 'number-pictures')).toEqual(
      range(NUMBER_PICTURES_STAGES.first, NUMBER_PICTURES_STAGES.last),
    );
  });

  it('picture fill runs on its listed LOOK units only', () => {
    const unit = lookWbUnitForStage(3);
    const supported = range(1, 12).filter((n) => {
      try {
        for (let seed = 0; seed < 20; seed++) {
          generateItem(
            `en-look-u${n}-pattern` as EnglishSkillId,
            'fill-pattern',
            1,
            unit,
            mulberry32(seed),
            {
              pictureFill: true,
            },
          );
        }
        return true;
      } catch {
        return false;
      }
    });
    expect(supported).toEqual([...PICTURE_FILL_UNITS]);
  });
});
