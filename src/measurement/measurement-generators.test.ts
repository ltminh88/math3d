import { describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { correctLabels, stepValue } from '../geometry/geometry-test-oracles';
import { sweepItem } from '../geometry/geometry-test-sweep';
import { mulberry32 } from '../learning/seeded-rng';
import { skillsOfFamily } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { OBJECTS } from './length-everyday-objects';
import {
  ESTIMATE_MASS,
  ESTIMATE_TEMP,
  ESTIMATE_VOLUME,
  type EstimateObject,
} from './mass-volume-everyday-objects';
import { MEASUREMENT_SKILLS, measurementItemForSkill } from './measurement-item-for-skill';
import { area, UNIT } from './measurement-test-oracles';

const p = (i: GeoItem, k: string) => Number(i.story.params?.[k]);
const scene = <K extends GeoItem['scene']['kind']>(i: GeoItem, kind: K) => {
  expect(i.scene.kind).toBe(kind);
  return i.scene as Extract<GeoItem['scene'], { kind: K }>;
};
/** Values of the number / quantity steps, in order (the unit-choice step is skipped). */
const values = (i: GeoItem) =>
  i.steps.filter((s) => s.prompt.key !== 'pickUnit').map((s) => stepValue(s));
const last = (i: GeoItem) => values(i).at(-1);
const sum = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);
const correctKey = (i: GeoItem) => {
  const step = i.steps[0];
  if (step?.kind !== 'choice') throw new Error('needs a choice');
  return step.options.find((o) => o.correct)?.label;
};

const cellsOf = (i: GeoItem) => scene(i, 'cells').groups.map((g) => g.cells);
/** Independent answers per story key, from the story params and the scene's raw data. */
const ORACLE: Record<string, (i: GeoItem) => void> = {
  rulerCm: (i) => {
    const r = scene(i, 'ruler');
    expect(r.fromMm).toBe(0);
    expect((last(i) as number) * 10).toBe(r.toMm);
  },
  rulerMm: (i) => expect(last(i)).toBe(scene(i, 'ruler').toMm - scene(i, 'ruler').fromMm),
  rulerShift: (i) => {
    expect(scene(i, 'ruler').fromMm).toBeGreaterThan(0);
    // Two number steps now (boost 1B): the cm part, then the mm part.
    const len = scene(i, 'ruler').toMm - scene(i, 'ruler').fromMm;
    expect(values(i)).toEqual([Math.floor(len / 10), len % 10]);
  },
  // R129: the T1 object must fit the number — its OBJECTS cm range contains n.
  cmToMm: (i) => {
    expect(last(i)).toBe(10 * p(i, 'n'));
    const obj = OBJECTS.find((o) => o.item === i.story.params?.item);
    expect(obj, `OBJECTS entry for ${String(i.story.params?.item)}`).toBeDefined();
    expect(obj?.unit).toBe('cm');
    expect(p(i, 'n')).toBeGreaterThanOrEqual(obj?.lo ?? 0);
    expect(p(i, 'n')).toBeLessThanOrEqual(obj?.hi ?? 0);
  },
  mmToCm: (i) => {
    expect((last(i) as number) * 10).toBe(p(i, 'm'));
    const obj = OBJECTS.find((o) => o.item === i.story.params?.item);
    expect(obj, `OBJECTS entry for ${String(i.story.params?.item)}`).toBeDefined();
    expect(obj?.unit).toBe('cm');
    expect(p(i, 'm') / 10).toBeGreaterThanOrEqual(obj?.lo ?? 0);
    expect(p(i, 'm') / 10).toBeLessThanOrEqual(obj?.hi ?? 0);
  },
  compareCmMm: (i) => {
    const [a, b] = [10 * p(i, 'a'), p(i, 'b')];
    const want = a === b ? 'sameLength' : a > b ? i.story.params?.x : i.story.params?.y;
    const label = correctKey(i);
    expect(label?.key === 'sameLength' ? 'sameLength' : label?.params?.item).toBe(want);
  },
  diffCmMm: (i) => expect(values(i)).toEqual([10 * p(i, 'a'), 10 * p(i, 'a') - p(i, 'b')]),
  balanceRead: (i) => {
    expect(scene(i, 'balance').count).toBe(1);
    expect(last(i)).toBe(sum(scene(i, 'balance').weights));
  },
  heavier: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    expect(correctKey(i)?.params?.item).toBe(a > b ? i.story.params?.x : i.story.params?.y);
    expect(last(i)).toBe(Math.abs(a - b));
  },
  balanceShare: (i) => {
    const b = scene(i, 'balance');
    expect(values(i)).toEqual([sum(b.weights), sum(b.weights) / b.count]);
  },
  gramTotal: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b')]);
    expect(sum(scene(i, 'balance').weights)).toBe(p(i, 'a') + p(i, 'b'));
  },
  gramTotalLeft: (i) => {
    const [a, b, c] = [p(i, 'a'), p(i, 'b'), p(i, 'c')];
    expect(values(i)).toEqual([a + b, a + b - c]);
    expect(sum(scene(i, 'balance').weights)).toBe(a + b);
  },
  // Math plan Phase 4: convert answers are the 1 000 boundary, both ways.
  convertKgToG: (i) => expect(last(i)).toBe(1000),
  convertGToKg: (i) => expect(last(i)).toBe(1),
  convertLToMl: (i) => expect(last(i)).toBe(1000),
  convertMlToL: (i) => expect(last(i)).toBe(1),
  // Split form (R251): the answer is the rest of the 1 000 boundary.
  convertKgSplit: (i) => expect(last(i)).toBe(1000 - p(i, 'a')),
  convertLSplit: (i) => expect(last(i)).toBe(1000 - p(i, 'a')),
  gramCompareMixed: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signGt');
  },
  gramCompareMixedFlip: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signLt');
  },
  mlCompareMixed: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signGt');
  },
  mlCompareMixedFlip: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signLt');
  },
  gramUnitExpr: (i) => {
    const [a, b, c] = [p(i, 'a'), p(i, 'b'), p(i, 'c')];
    for (const n of [a, b, c]) expect(n % 50).toBe(0);
    expect(a + b).toBeLessThanOrEqual(1000);
    expect(c).toBeLessThan(a + b);
    expect(values(i)).toEqual([a + b, a + b - c]);
  },
  mlUnitExpr: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    for (const n of [a, b]) expect(n % 10).toBe(0);
    expect(2 * a + b).toBeLessThanOrEqual(1000);
    expect(values(i)).toEqual([2 * a, 2 * a + b]);
  },
  gramPickWeights: (i) => {
    const step = i.steps[0];
    if (step?.kind !== 'multi') throw new Error('needs a multi step');
    expect(step.options).toHaveLength(4);
    const correct = step.options.filter((o) => o.correct);
    expect(correct).toHaveLength(2);
    expect(correct.reduce((s, o) => s + Number(o.label.params?.n), 0)).toBe(p(i, 'x'));
    for (const o of correct) expect(o.label.key).toBe('q_g');
  },
  estimateKg: (i) => checkEstimate(i, ESTIMATE_MASS),
  estimateG: (i) => checkEstimate(i, ESTIMATE_MASS),
  estimateL: (i) => checkEstimate(i, ESTIMATE_VOLUME),
  estimateMl: (i) => checkEstimate(i, ESTIMATE_VOLUME),
  estimateTemp: (i) => checkEstimate(i, ESTIMATE_TEMP),
  jugRead: (i) => {
    const j = scene(i, 'jug');
    expect(last(i)).toBe((j.level * j.capacity) / j.marks);
  },
  jugMarks: (i) => {
    const j = scene(i, 'jug');
    expect(values(i)).toEqual([j.capacity / j.marks, (j.level * j.capacity) / j.marks]);
  },
  jugPour: (i) => {
    expect(values(i)).toEqual([
      p(i, 'cups') * p(i, 'per'),
      p(i, 'total') - p(i, 'cups') * p(i, 'per'),
    ]);
    const j = scene(i, 'jug');
    expect((j.level * j.capacity) / j.marks).toBe(p(i, 'total'));
  },
  mlAdd: (i) => {
    const j = scene(i, 'jug');
    expect(last(i)).toBe(p(i, 'a') + p(i, 'b'));
    expect((j.level * j.capacity) / j.marks).toBe(p(i, 'a') + p(i, 'b'));
  },
  mlDiff: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    expect(a).not.toBe(b);
    expect(last(i)).toBe(Math.abs(a - b));
    const j = scene(i, 'jug');
    expect((j.level * j.capacity) / j.marks).toBe(Math.max(a, b));
  },
  mlFill: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    expect(values(i)).toEqual([a + b, 100 - (a + b)]);
    const j = scene(i, 'jug');
    expect((j.level * j.capacity) / j.marks).toBe(a + b);
  },
  tempRead: (i) => expect(last(i)).toBe(scene(i, 'thermometers').readings[0]?.value),
  tempHottest: (i) => checkExtreme(i, Math.max),
  tempColdest: (i) => checkExtreme(i, Math.min),
  tempDrop: (i) => expect(last(i)).toBe(p(i, 'noon') - p(i, 'night')),
  tempCompare: (i) => {
    const [a, b] = scene(i, 'thermometers').readings.map((r) => r.value) as [number, number];
    expect(a).not.toBe(b);
    expect(last(i)).toBe(Math.abs(a - b));
  },
  tempHotDiff: (i) => {
    const readings = scene(i, 'thermometers').readings;
    const temps = readings.map((r) => r.value);
    const best = Math.max(...temps);
    const winners = readings.filter((r) => r.value === best).map((r) => r.label);
    expect(winners).toHaveLength(1);
    expect(correctLabels(i)).toEqual(winners);
    expect(last(i)).toBe(Math.max(...temps) - Math.min(...temps));
  },
  tempDropCompare: (i) => {
    const [a, b, c, d] = [p(i, 'a'), p(i, 'b'), p(i, 'c'), p(i, 'd')];
    const [dx, dy] = [a - b, c - d];
    expect(dx).not.toBe(dy);
    const want = dx > dy ? i.story.params?.x : i.story.params?.y;
    expect(correctLabels(i)).toEqual([want]);
    expect(last(i)).toBe(Math.abs(dx - dy));
  },
  perimSum: (i) => {
    const s = scene(i, 'side-polygon');
    expect(s.hidden).toEqual([]);
    if (s.sides.length === 3)
      for (const side of s.sides) expect(side).toBeLessThan(sum(s.sides) - side);
    expect(last(i)).toBe(sum(s.sides));
  },
  perimMissing: (i) => {
    const s = scene(i, 'side-polygon');
    expect(s.hidden).toHaveLength(1);
    expect(sum(s.sides)).toBe(p(i, 'p'));
    expect(last(i)).toBe(s.sides[s.hidden[0] as number]);
  },
  rectPerim: (i) => expect(last(i)).toBe((p(i, 'a') + p(i, 'b')) * 2),
  rectPerimBack: (i) => {
    expect(last(i)).toBe(p(i, 'p') / 2 - p(i, 'a'));
    expect(scene(i, 'rect').height).toBe(last(i));
  },
  squarePerim: (i) => expect(last(i)).toBe(4 * p(i, 's')),
  wireSquare: (i) => expect((last(i) as number) * 4).toBe(p(i, 'p')),
  areaCount: (i) => expect(last(i)).toBe(area(cellsOf(i)[0] ?? [])),
  areaUnit: (i) => expect(last(i)).toBe(area(cellsOf(i)[0] ?? [])),
  areaDiff: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    expect(values(i)).toEqual([a, b, a - b]);
  },
  areaBigger: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    const want = a === b ? 'sameArea' : a > b ? 'A' : 'B';
    const label = correctKey(i);
    expect(label?.key === 'sameArea' ? 'sameArea' : label?.params?.l).toBe(want);
  },
  areaBiggerDiff: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    expect(a).toBeGreaterThan(b);
    expect(last(i)).toBe(a - b);
  },
  areaEqual: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    expect(a).toBe(b);
    expect(correctKey(i)?.key).toBe('sameArea');
    expect(last(i)).toBe(a);
  },
  rectArea: (i) => expect(last(i)).toBe(p(i, 'a') * p(i, 'b')),
  rectCut: (i) => {
    const [a, b, c] = [p(i, 'a'), p(i, 'b'), p(i, 'c')];
    expect(c).toBeLessThan(Math.min(a, b));
    expect(values(i)).toEqual([a * b, c * c, a * b - c * c]);
  },
  squareArea: (i) => expect(last(i)).toBe(p(i, 's') * p(i, 's')),
  squareAreaTile: (i) => expect(last(i)).toBe(p(i, 's') * p(i, 's')),
  squareAreaCard: (i) => expect(last(i)).toBe(p(i, 's') * p(i, 's')),
  squareFromRect: (i) => {
    const r = p(i, 'a') * p(i, 'b');
    const side = values(i)[2] as number;
    expect(values(i)).toEqual([r, 2 * r, side]);
    expect(side * side).toBe(2 * r);
  },
  squareFromRectTile: (i) => {
    const r = p(i, 'a') * p(i, 'b');
    const side = values(i)[2] as number;
    expect(values(i)).toEqual([r, 2 * r, side]);
    expect(side * side).toBe(2 * r);
  },
  fence: (i) => expect(last(i)).toBe((p(i, 'a') + p(i, 'b')) * 2),
  fenceGate: (i) => expect(last(i)).toBe((p(i, 'a') + p(i, 'b')) * 2 - p(i, 'g')),
  fenceWall: (i) => {
    expect(scene(i, 'rect').wall).toBe(true);
    expect(last(i)).toBe(p(i, 'a') + 2 * p(i, 'b'));
  },
};

function checkExtreme(i: GeoItem, pickFn: (...n: number[]) => number): void {
  const readings = scene(i, 'thermometers').readings;
  const best = pickFn(...readings.map((r) => r.value));
  const winners = readings.filter((r) => r.value === best).map((r) => r.label);
  expect(winners).toHaveLength(1);
  expect(correctLabels(i)).toEqual(winners);
}

/** Math plan Phase 4 estimate oracle: the correct option is the object's
 * realistic measure (in range, on step); the two wrong options sit ×10 /
 * ÷10 away in absolute value (kg/l converted to g/ml). */
function checkEstimate(i: GeoItem, list: readonly EstimateObject[]): void {
  const key = (i.story.params?.item ?? i.story.params?.situation) as string;
  const obj = list.find((o) => o.item === key);
  expect(obj, `estimate object for ${key}`).toBeDefined();
  const step = i.steps[0];
  if (step?.kind !== 'choice') throw new Error('needs a choice step');
  expect(step.options).toHaveLength(3);
  const correct = step.options.find((o) => o.correct);
  expect(correct?.label.key).toBe(`q_${obj?.unit}`);
  const n = Number(correct?.label.params?.n);
  expect(n).toBeGreaterThanOrEqual(obj?.lo ?? 0);
  expect(n).toBeLessThanOrEqual(obj?.hi ?? 0);
  expect(n % (obj?.step ?? 1)).toBe(0);
  const toBase = (v: number, u: string) => (u === 'kg' || u === 'l' ? v * 1000 : v);
  const base = toBase(n, obj?.unit ?? '');
  const wrongs = step.options
    .filter((o) => !o.correct)
    .map((o) => toBase(Number(o.label.params?.n), String(o.label.key).slice(2)))
    .sort((x, y) => x - y);
  expect(wrongs).toEqual([base / 10, base * 10]);
}

/** M7: the five mass/volume/temperature skills may show numbers up to 1 000
 * (kg↔g, l↔ml); every other measurement skill stays ≤ 100. */
const M7_IDS = new Set([
  'meas-gram',
  'meas-gram-calc',
  'meas-ml',
  'meas-ml-calc',
  'meas-temperature',
]);

describe('measurement generators', () => {
  it('cover every meas-* skill of the catalog', () => {
    // The length-ladder ids have their own dispatcher (boost 1B) and sweep:
    // they are not GeoItems, so the shared <=100 sweep cannot cover them.
    expect([...MEASUREMENT_SKILLS].sort()).toEqual(
      skillsOfFamily('measurement')
        .filter((id) => !id.startsWith('meas-len-'))
        .sort(),
    );
  });

  for (const skillId of MEASUREMENT_SKILLS)
    it(`${skillId}: exact answers, unique options, numbers <= ${M7_IDS.has(skillId) ? 1000 : 100}, deterministic`, () => {
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 1000; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          sweepItem(item, skillId, tier, seed, M7_IDS.has(skillId) ? 1000 : 100);
          const key = item.story.key;
          expect(ORACLE[key], `oracle for ${key}`).toBeDefined();
          ORACLE[key]?.(item);
          expect(item.unit, key).toBe(UNIT[key]);
          if (seed < 20)
            expect(measurementItemForSkill(skillId, mulberry32(seed), tier)).toEqual(item);
        }
    });

  it('Phase 4 forms: each skill draws every new form, fingerprints distinct (M5)', () => {
    const expected: Record<string, readonly string[]> = {
      'meas-gram': [
        'convertKgToG',
        'convertGToKg',
        'convertKgSplit',
        'gramCompareMixed',
        'gramCompareMixedFlip',
        'estimateKg',
        'estimateG',
      ],
      'meas-gram-calc': [
        'convertKgToG',
        'convertGToKg',
        'convertKgSplit',
        'gramCompareMixed',
        'gramCompareMixedFlip',
        'gramUnitExpr',
        'gramPickWeights',
        'estimateKg',
        'estimateG',
      ],
      'meas-ml': [
        'convertLToMl',
        'convertMlToL',
        'convertLSplit',
        'mlCompareMixed',
        'mlCompareMixedFlip',
        'estimateL',
        'estimateMl',
      ],
      'meas-ml-calc': [
        'convertLToMl',
        'convertMlToL',
        'convertLSplit',
        'mlCompareMixed',
        'mlCompareMixedFlip',
        'mlUnitExpr',
        'estimateL',
        'estimateMl',
      ],
      'meas-temperature': ['estimateTemp'],
    };
    for (const [skillId, keys] of Object.entries(expected)) {
      const firstByKey = new Map<string, GeoItem>();
      const printsByKey = new Map<string, Set<number>>();
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 2000; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          const set = printsByKey.get(item.story.key) ?? new Set<number>();
          set.add(itemFingerprint(item));
          printsByKey.set(item.story.key, set);
        }
      for (const k of keys) expect(firstByKey.has(k), `${skillId} draws ${k}`).toBe(true);
      // Different forms fingerprint distinctly; one form is many fingerprints.
      const firstPrints = [...firstByKey.entries()]
        .filter(([k]) => keys.includes(k))
        .map(([, item]) => itemFingerprint(item));
      expect(new Set(firstPrints).size).toBe(firstPrints.length);
      for (const k of keys) expect(printsByKey.get(k)?.size ?? 0).toBeGreaterThan(1);
    }
  });

  it('estimate objects carry reviewer-approved realistic ranges (R251)', () => {
    // R251: a child who picks the real-life right answer must be marked
    // right. This pins every object + range, so a future range change fails
    // loudly and needs a fresh review — do not "fix" it by editing the
    // expectation. Rice is the pouch (4–6 kg), not the 25–50 kg bag; a small
    // water bottle (350–500 ml), a cup (~200 ml) and an orange (150–250 g)
    // cannot be ≤ 100 objects, so the small ones are genuinely small.
    const approved = (list: readonly EstimateObject[]) =>
      list.map((o) => [o.item, o.unit, o.lo, o.hi, o.step]);
    expect(approved(ESTIMATE_MASS)).toEqual([
      ['i:ricePouch', 'kg', 4, 6, 1],
      ['i:watermelon', 'kg', 2, 5, 1],
      ['i:schoolbag', 'kg', 3, 5, 1],
      ['i:puppy', 'kg', 3, 8, 1],
      ['i:lemon', 'g', 50, 80, 10],
      ['i:egg', 'g', 40, 60, 10],
      ['i:candyBag', 'g', 50, 100, 10],
    ]);
    expect(approved(ESTIMATE_VOLUME)).toEqual([
      ['i:yogurtCup', 'ml', 100, 100, 10],
      ['i:spoon', 'ml', 10, 20, 10],
      ['i:eyeDrops', 'ml', 10, 10, 10],
      ['i:bigBottle', 'l', 1, 2, 1],
      ['i:bucket', 'l', 5, 10, 1],
      ['i:pot', 'l', 3, 5, 1],
    ]);
    expect(approved(ESTIMATE_TEMP)).toEqual([
      ['i:boilingWater', 'degC', 100, 100, 10],
      ['i:hotNoon', 'degC', 30, 30, 10],
      ['i:coolMorning', 'degC', 20, 20, 10],
      ['i:warmBath', 'degC', 40, 40, 10],
    ]);
  });

  it('refuses skills it has no generator for', () => {
    expect(() => measurementItemForSkill('geo-midpoint', mulberry32(1), 1)).toThrow();
  });
});
