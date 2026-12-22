// The blank rung of a length-ladder chain names its unit ("50 dm = ? m"),
// so the child knows which unit the missing number is in.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { lengthItemForSkill } from './length-item-for-skill';
import { type LengthUnit, MM_PER_UNIT } from './length-units';
import { renderMeasurementPrompt } from './measurement-strings';

afterEach(() => setLanguage('vi'));

describe('length-ladder blank unit', () => {
  it('shows exactly one "? <unit>" and the answer fits that unit', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 300; seed++) {
          const item = lengthItemForSkill('meas-len-ladder', mulberry32(seed), tier);
          const shown = renderMeasurementPrompt(item.story);
          const where = `${lang} tier ${tier} seed ${seed}: ${shown}`;
          const blanks = [...shown.matchAll(/\? (m|dm|cm|mm)\b/g)];
          expect(blanks.length, where).toBe(1);
          expect(shown.replace(/\? (m|dm|cm|mm)\b/, ''), where).not.toContain('?');
          const blankUnit = blanks[0]?.[1] as LengthUnit;
          const step = item.steps.find((s) => s.kind === 'number');
          if (step?.kind !== 'number') throw new Error(where);
          const chain = String(item.story.params?.chain).replace(/ /g, '');
          const shownRung = chain.split(' = ').find((t) => t !== '?') as string;
          const [n, unit] = shownRung.split(' ');
          expect(step.answer * MM_PER_UNIT[blankUnit], where).toBe(
            Number(n) * MM_PER_UNIT[unit as LengthUnit],
          );
        }
    }
  });
});
