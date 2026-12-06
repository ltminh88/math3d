// M4 length realism (7 skills × 3 tiers × 2000 seeds): a named object only has
// lengths it really has (REAL_CM, independent of the generator table) in a
// natural unit; two children differ; the new situation shows at every tier.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { OBJECTS } from './length-everyday-objects';
import { lengthItemForSkill } from './length-item-for-skill';
import { LENGTH_OBJECTS } from './length-objects';
import { type LengthUnit, MM_PER_UNIT, mixedToMm } from './length-units';
import { renderMeasurementPrompt } from './measurement-strings';

/** True lengths in cm (what a grade-3 child sees in real life). */
const REAL_CM: Readonly<Record<string, readonly [number, number]>> = {
  'i:sesame': [0.2, 0.3],
  'i:ant': [0.3, 0.8],
  'i:rice': [0.5, 0.7],
  'i:button': [1, 2.5],
  'i:coin': [1.8, 2.6],
  'i:stamp': [2, 4],
  'i:paperclip': [2.5, 5],
  'i:eraser': [3, 6],
  'i:key': [5, 7],
  'i:chalk': [6, 9],
  'i:crayon': [8, 11],
  'i:handspan': [10, 15],
  'i:pencil': [12, 18],
  'i:toothbrush': [15, 19],
  'i:ruler': [15, 30],
  'i:thread': [10, 100],
  'i:towel': [30, 50],
  'i:umbrella': [60, 90],
  'i:scarf': [80, 120],
  'i:yarn': [10, 300],
  'i:metreStick': [100, 100],
  'i:bed': [180, 200],
  'i:curtain': [150, 300],
  'i:carpet': [100, 300],
  'i:notebook': [20, 25],
  'i:book': [20, 30],
  'i:schoolbagLen': [30, 45],
  'i:pillow': [40, 60],
  'i:ribbon': [30, 100],
  'i:desk': [100, 150],
  'i:cloth': [100, 500],
  'i:rope': [100, 1000],
  'i:jumpRope': [200, 300],
  'i:blackboard': [200, 400],
  'i:classroom': [600, 1000],
  'i:corridor': [2000, 6000],
  'i:swimPool': [2500, 5000],
  'i:schoolyard': [3000, 10000],
};

const SKILLS = [
  'meas-len-ladder',
  'meas-len-convert',
  'meas-len-convert-far',
  'meas-len-compare',
  'meas-len-order',
  'meas-len-choose-unit',
  'meas-len-mixed',
] as const;
const NEW_KEYS: Readonly<Record<(typeof SKILLS)[number], readonly string[]>> = {
  'meas-len-ladder': ['lenLadderStory'],
  'meas-len-convert': ['lenConvertStory'],
  'meas-len-convert-far': ['lenConvertFarStory'],
  'meas-len-compare': ['lenCompareStory'],
  'meas-len-order': ['lenOrderStory'],
  'meas-len-choose-unit': ['lenChooseStory'],
  'meas-len-mixed': ['lenMixedToSingleStory', 'lenMixedFromSingleStory'],
};
const TIERS: SkillTier[] = [1, 2, 3];
const SEEDS = 2000;

type P = Record<string, string | number>;
const params = (item: ReasoningItem): P => (item.story.params ?? {}) as P;
const str = (item: ReasoningItem, k: string) => String(params(item)[k]);
const num = (item: ReasoningItem, k: string) => Number(params(item)[k]);
const parseQty = (s: string): [number, LengthUnit] => {
  const [n, u] = s.replace(/ /g, '').split(' ');
  return [Number(n), u as LengthUnit];
};

/** The object's real range holds `mm`, and `units` are all ones it is measured in. */
function expectFits(obj: string, mm: number, units: readonly LengthUnit[], where: string): void {
  const real = REAL_CM[obj];
  expect(real, `${where}: ${obj} has a real range`).toBeDefined();
  const [lo, hi] = real ?? [0, 0];
  expect(mm, `${where}: ${obj} ${mm} mm ≥ ${lo} cm`).toBeGreaterThanOrEqual(lo * 10);
  expect(mm, `${where}: ${obj} ${mm} mm ≤ ${hi} cm`).toBeLessThanOrEqual(hi * 10);
  const natural = LENGTH_OBJECTS.find((o) => o.item === obj)?.units ?? [];
  for (const u of units) expect(natural, `${where}: ${obj} in ${u}`).toContain(u);
}

function checkItem(item: ReasoningItem, where: string): void {
  const key = item.story.key;
  const qtyMm = (n: number, u: string) => n * MM_PER_UNIT[u as LengthUnit];
  if (key === 'lenLadderStory') {
    const shown = str(item, 'chain')
      .split(' = ')
      .filter((t) => t !== '?')
      .map(parseQty);
    const units = str(item, 'chain')
      .replace(/ /g, '')
      .split(' = ')
      .map((t) => t.split(' ')[1] as LengthUnit)
      .filter((u) => u !== undefined);
    const [n, u] = shown[0] ?? [0, 'mm'];
    expectFits(str(item, 'item'), qtyMm(n, u), units, where);
  }
  if (key === 'lenConvertStory' || key === 'lenConvertFarStory' || key === 'lenConvertFar') {
    const from = str(item, 'from') as LengthUnit;
    expectFits(
      str(item, 'item'),
      qtyMm(num(item, 'n'), from),
      [from, str(item, 'to') as LengthUnit],
      where,
    );
  }
  if (key === 'lenCompareStory') {
    expect(str(item, 'p'), where).not.toBe(str(item, 'q'));
    expect(LENGTH_OBJECTS.find((o) => o.item === str(item, 'item'))?.own, where).toBe(true);
    expectFits(
      str(item, 'item'),
      qtyMm(num(item, 'a'), str(item, 'ua')),
      [str(item, 'ua') as LengthUnit],
      where,
    );
    expectFits(
      str(item, 'item'),
      qtyMm(num(item, 'b'), str(item, 'ub')),
      [str(item, 'ub') as LengthUnit],
      where,
    );
  }
  if (key === 'lenOrderStory') {
    const objs = ['x', 'y', 'z'].map((k) => str(item, k));
    expect(new Set(objs).size, where).toBe(3);
    ['a', 'b', 'c'].forEach((k, i) => {
      const [n, u] = parseQty(str(item, k));
      expectFits(objs[i] as string, qtyMm(n, u), [u], where);
    });
  }
  if (key === 'lenChooseStory') {
    const obj = OBJECTS.find((o) => o.item === str(item, 'item'));
    expect(obj, where).toBeDefined();
    expect(num(item, 'n'), where).toBeGreaterThanOrEqual(obj?.lo ?? 0);
    expect(num(item, 'n'), where).toBeLessThanOrEqual(obj?.hi ?? 0);
    expect(['i:tree', 'i:road', 'i:door'], where).not.toContain(str(item, 'item'));
  }
  if (key === 'lenMixedToSingleStory') {
    const [ua, ub] = [str(item, 'ua') as LengthUnit, str(item, 'ub') as LengthUnit];
    expectFits(
      str(item, 'item'),
      mixedToMm(num(item, 'a'), ua, num(item, 'b'), ub),
      [ua, ub],
      where,
    );
  }
  if (key === 'lenMixedFromSingleStory') {
    const from = str(item, 'from') as LengthUnit;
    const units = [from, str(item, 'to') as LengthUnit, str(item, 'to2') as LengthUnit];
    expectFits(str(item, 'item'), qtyMm(num(item, 'n'), from), units, where);
  }
}

describe('M4 length realism', () => {
  it('every story object has a real range and a vi + en name', () => {
    for (const o of LENGTH_OBJECTS) {
      expect(REAL_CM[o.item], o.item).toBeDefined();
      for (const lang of ['vi', 'en'] as const) {
        setLanguage(lang);
        const name = renderMeasurementPrompt({ key: 'nounOpt', params: { item: o.item } });
        expect(name, `${lang} ${o.item}`).not.toMatch(/item_|nounOpt/);
      }
    }
    setLanguage('vi');
  });

  for (const skillId of SKILLS)
    for (const tier of TIERS)
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        setLanguage('vi');
        let fresh = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = lengthItemForSkill(skillId, mulberry32(seed), tier);
          const where = `${skillId} t${tier} #${seed} ${item.story.key}`;
          if (NEW_KEYS[skillId].includes(item.story.key)) fresh++;
          checkItem(item, where);
          const text = renderMeasurementPrompt(item.story);
          expect(text, where).not.toMatch(/còn lại 0|item_|\{/);
        }
        // The new situation must really be drawn at this tier.
        expect(fresh, `${skillId} t${tier} new situation`).toBeGreaterThanOrEqual(200);
      });
});
