import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { promptsOf, UNRENDERED } from '../geometry/geometry-test-prompts';
import { sweepItem } from '../geometry/geometry-test-sweep';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import { CM2_ORACLES, readTwoDigits } from './area-cm2-oracles';
import { measurementItemForSkill } from './measurement-item-for-skill';
import { renderMeasurementPrompt } from './measurement-strings';
import { UNIT } from './measurement-test-oracles';

afterEach(() => setLanguage('vi'));

const ID = 'meas-area-count';
const TIERS = [1, 2, 3] as SkillTier[];
const KEYS: Record<SkillTier, readonly string[]> = {
  1: ['areaCount', 'cm2Write', 'cm2Read'],
  2: ['areaUnit', 'cm2Write', 'cm2Read', 'cm2Sum', 'cm2Times'],
  3: ['areaDiff', 'cm2Write', 'cm2Read', 'cm2Sum', 'cm2Times'],
};
const draw = (seed: number, tier: SkillTier) => measurementItemForSkill(ID, mulberry32(seed), tier);

describe('Math Phase 11 cm² forms of meas-area-count (M5)', () => {
  it('the hand-written reader spells the numbers the forms use', () => {
    expect(readTwoDigits(15)).toBe('mười lăm');
    expect(readTwoDigits(14)).toBe('mười bốn');
    expect(readTwoDigits(41)).toBe('bốn mươi mốt');
    expect(readTwoDigits(51)).toBe('năm mươi mốt');
    expect(readTwoDigits(91)).toBe('chín mươi mốt');
  });

  it('tiers gate the forms; every form is drawn and fingerprints distinctly', () => {
    const firstByKey = new Map<string, GeoItem>();
    const prints = new Map<string, Set<number>>();
    for (const tier of TIERS) {
      const keys = new Set<string>();
      for (let seed = 0; seed < 1000; seed++) {
        const item = draw(seed, tier);
        keys.add(item.story.key);
        if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
        prints.set(
          item.story.key,
          (prints.get(item.story.key) ?? new Set()).add(itemFingerprint(item)),
        );
      }
      expect([...keys].sort(), `t${tier}`).toEqual([...KEYS[tier]].sort());
    }
    const firsts = [...firstByKey.values()].map(itemFingerprint);
    expect(new Set(firsts).size).toBe(firsts.length);
    for (const [k, set] of prints) expect(set.size, k).toBeGreaterThan(1);
  });

  it('oracles hold over 2000 seeds per tier for every new form', { timeout: 30_000 }, () => {
    const seen = new Set<string>();
    for (const tier of TIERS)
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw(seed, tier);
        const oracle = CM2_ORACLES[item.story.key];
        if (!oracle) continue;
        seen.add(item.story.key);
        sweepItem(item, ID, tier, seed);
        oracle(item);
        expect(item.unit).toBe(UNIT[item.story.key]);
      }
    expect([...seen].sort()).toEqual(Object.keys(CM2_ORACLES).sort());
  });

  it('a wrong unit or a slip in the number is explained; a near miss keeps the generic sentence', () => {
    const KEY_OF: Readonly<Record<string, string>> = {
      'wrong-unit': 'areaWrongUnit',
      'swapped-digits': 'slipDigitsSwapped',
      'wrong-step': 'slipAreasTakenAway',
      'add-instead-of-times': 'slipCardsPlusArea',
    };
    const tagged = new Set<string>();
    for (let seed = 0; seed < 400; seed++) {
      const item = draw(seed, 2);
      if (!CM2_ORACLES[item.story.key]) continue;
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('needs a choice');
      for (const o of step.options.filter((x) => !x.correct)) {
        const out = explainWrongAnswer({
          skillId: ID,
          tier: 2,
          item,
          stepIndex: 0,
          answer: o.id,
          missNumber: 1,
        });
        tagged.add(String(o.misconception));
        expect(out?.key ?? null, `${item.story.key} ${o.misconception}`).toBe(
          KEY_OF[String(o.misconception)] ?? null,
        );
      }
    }
    expect([...tagged].sort()).toEqual([
      'add-instead-of-times',
      'near-miss',
      'swapped-digits',
      'wrong-step',
      'wrong-unit',
    ]);
  });

  it('in each form the right number is the larger one in 35–65 % of items', () => {
    const spoken = new Map<string, number>();
    for (let n = 10; n < 100; n++) spoken.set(readTwoDigits(n), n);
    const numberOf = (p: { params?: Record<string, string | number> }) =>
      typeof p.params?.n === 'number'
        ? p.params.n
        : (spoken.get(String(p.params?.w).toLowerCase()) ?? Number.NaN);
    const larger = new Map<string, number[]>();
    for (let seed = 0; seed < 3000; seed++) {
      const item = draw(seed, 2);
      if (!CM2_ORACLES[item.story.key]) continue;
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('needs a choice');
      const values = step.options.map((o) => numberOf(o.label));
      const right = numberOf(step.options.find((o) => o.correct)?.label ?? {});
      expect(values.every(Number.isFinite), item.story.key).toBe(true);
      const list = larger.get(item.story.key) ?? [];
      larger.set(item.story.key, [...list, right === Math.max(...values) ? 1 : 0]);
    }
    expect([...larger.keys()].sort()).toEqual(Object.keys(CM2_ORACLES).sort());
    for (const [key, list] of larger) {
      const share = list.reduce((x, y) => x + y, 0) / list.length;
      expect(share, key).toBeGreaterThanOrEqual(0.35);
      expect(share, key).toBeLessThanOrEqual(0.65);
    }
  });

  it('every prompt renders fully in vi and en, with natural Vietnamese', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const tier of TIERS)
        for (let seed = 0; seed < 80; seed++)
          for (const p of promptsOf(draw(seed, tier)))
            expect(renderMeasurementPrompt(p), `${lang} ${p.key}`).not.toMatch(UNRENDERED);
    }
    setLanguage('vi');
    const r = (key: string, params: Record<string, string | number>) =>
      renderMeasurementPrompt({ key, params });
    expect(r('cm2Write', { w: 'mười lăm' })).toBe(
      'Hình A được ghép từ các ô vuông 1 cm². Diện tích hình A là mười lăm xăng-ti-mét vuông.',
    );
    expect(r('askCm2Read', { n: 15 })).toBe('15 cm² đọc như thế nào?');
    expect(r('cm2Words', { w: 'Mười lăm' })).toBe('Mười lăm xăng-ti-mét vuông');
    expect(r('cm2Times', { who: 'Lan', n: 4, a: 6 })).toBe(
      'Lan cắt 4 tấm bìa giống hệt hình A. Mỗi tấm bìa có diện tích 6 cm².',
    );
    expect(r('askCm2Times', { n: 4 })).toBe('Cả 4 tấm bìa có diện tích bao nhiêu?');
  });
});
