// M4 ruler + mm realism (2 skills × 3 tiers × 2000 seeds, dialog draws): the
// object on the ruler (and each object a child measures) is really that long
// (REAL_CM, independent of the generator table); two children differ; the new
// situation shows at every tier that has it; the workshop never draws it.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { REAL_CM } from './m4-length-real-ranges';
import { measurementItemForSkill, workshopItemForSkill } from './measurement-item-for-skill';
import { renderMeasurementPrompt } from './measurement-strings';

const NEW_KEYS: Readonly<Record<string, readonly string[]>> = {
  'meas-ruler-read': ['rulerOwnCm', 'rulerOwnMm', 'rulerOwnShift', 'rulerOwnChoose'],
  'meas-mm-convert': ['compareCmMmKids', 'diffCmMmKids'],
};
const NEW_FROM_TIER: Readonly<Record<string, SkillTier>> = {
  'meas-ruler-read': 1,
  'meas-mm-convert': 2,
};
const SEEDS = 2000;

type P = Record<string, string | number>;

function expectReal(obj: string, mm: number, where: string): void {
  const real = REAL_CM[obj];
  expect(real, `${where}: ${obj} has a real range`).toBeDefined();
  const [lo, hi] = real ?? [0, 0];
  expect(mm, `${where}: ${obj} ${mm} mm ≥ ${lo} cm`).toBeGreaterThanOrEqual(lo * 10);
  expect(mm, `${where}: ${obj} ${mm} mm ≤ ${hi} cm`).toBeLessThanOrEqual(hi * 10);
}

describe('M4 ruler + mm realism', () => {
  for (const skillId of Object.keys(NEW_KEYS))
    for (const tier of [1, 2, 3] as SkillTier[])
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        setLanguage('vi');
        const keys = NEW_KEYS[skillId] ?? [];
        let fresh = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          const key = item.story.key;
          const p = (item.story.params ?? {}) as P;
          const where = `${skillId} t${tier} #${seed} ${key}`;
          if (keys.includes(key)) fresh++;
          if (item.scene.kind === 'ruler' && skillId === 'meas-ruler-read')
            expectReal(String(p.item), item.scene.toMm - item.scene.fromMm, where);
          if ('x' in p && 'y' in p) {
            expectReal(String(p.x), Number(p.a) * 10, where);
            expectReal(String(p.y), Number(p.b), where);
            expect(String(p.x), where).not.toBe(String(p.y));
          }
          if ('p' in p) expect(String(p.p), where).not.toBe(String(p.q));
          const text = renderMeasurementPrompt(item.story);
          expect(text, where).not.toMatch(/còn lại 0|item_|\{|measurement\./);
        }
        const from = NEW_FROM_TIER[skillId] ?? 1;
        if (tier >= from) expect(fresh, `${skillId} t${tier} new`).toBeGreaterThanOrEqual(200);
        else expect(fresh, `${skillId} t${tier} new`).toBe(0);
      });

  it('the workshop keeps the legacy wording only', () => {
    for (const skillId of Object.keys(NEW_KEYS))
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 300; seed++) {
          const key = workshopItemForSkill(skillId, mulberry32(seed), tier).story.key;
          expect(NEW_KEYS[skillId], `${skillId} t${tier} #${seed}`).not.toContain(key);
        }
  });
});
