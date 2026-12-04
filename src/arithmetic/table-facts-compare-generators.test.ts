// table-facts-compare (Math plan Phase 8, B4/B10/B12/B15): compare-two (T1+),
// filter-threshold and factor-pair (T2+), grid-read (T3). Tables grow with the
// tier (T1: 2 and 5, T2: 2–5, T3: 2–9). Every answer is checked against an
// independent oracle built from the visible numbers.
import { describe, expect, it } from 'vitest';
import type { DataTableScene } from '../data/data-scene-types';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import type { ChoiceOption } from '../reasoning/reasoning-types';
import {
  ARITHMETIC_SKILLS,
  arithmeticItemForSkill,
  isArithmeticSkill,
} from './arithmetic-item-for-skill';
import { sweepArithmeticItem } from './arithmetic-test-sweep';

const ID = 'table-facts-compare';
const TIERS = [1, 2, 3] as const;
const TABLES: Record<SkillTier, readonly number[]> = {
  1: [2, 5],
  2: [2, 3, 4, 5],
  3: [2, 3, 4, 5, 6, 7, 8, 9],
};

const draw = (seed: number, tier: SkillTier): PracticeItem | undefined =>
  isArithmeticSkill(ID) ? arithmeticItemForSkill(ID, mulberry32(seed), tier) : undefined;

/** "7 × 6" -> 42, "35 : 7" -> 5; checks the fact belongs to the tier's tables. */
function evalFact(expr: string, tier: SkillTier): number {
  const m = /^(\d+) ([×:]) (\d+)$/.exec(expr);
  if (!m) throw new Error(`bad fact ${expr}`);
  const a = Number(m[1]);
  const b = Number(m[3]);
  if (m[2] === '×') {
    expect(TABLES[tier], `${expr} t${tier}`).toContain(a);
    expect(b).toBeGreaterThanOrEqual(2);
    expect(b).toBeLessThanOrEqual(10);
    return a * b;
  }
  expect(TABLES[tier], `${expr} t${tier}`).toContain(b);
  expect(a % b, expr).toBe(0);
  expect(a / b).toBeGreaterThanOrEqual(2);
  expect(a / b).toBeLessThanOrEqual(10);
  return a / b;
}

const signKey = (x: number, y: number): string => (x < y ? 'cmpLt' : x === y ? 'cmpEq' : 'cmpGt');

const headerNum = (ref: string): number => {
  expect(ref.startsWith('n:'), ref).toBe(true);
  return Number(ref.slice(2));
};

function checkGrid(item: PracticeItem, where: string): void {
  const scene = item.scene as DataTableScene;
  expect(scene.kind).toBe('data-table');
  expect(scene.rows).toHaveLength(4);
  const cols = scene.headers.map(headerNum);
  const rows = (scene.rowLabels ?? []).map(headerNum);
  expect(cols).toHaveLength(4);
  expect(rows).toHaveLength(4);
  for (const r of rows) expect(TABLES[3]).toContain(r);
  const hidden = scene.hiddenCell as { row: number; col: number };
  expect([1, 2], `${where} interior row`).toContain(hidden.row);
  expect([1, 2], `${where} interior col`).toContain(hidden.col);
  const answer = (rows[hidden.row] as number) * (cols[hidden.col] as number);
  scene.rows.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (r === hidden.row && c === hidden.col) expect(cell).toBeNull();
      else {
        expect(cell, where).toBe((rows[r] as number) * (cols[c] as number));
        expect(cell, `${where} answer visible elsewhere`).not.toBe(answer);
      }
    });
  });
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error(`${where} grid is a choice`);
  expect(step.options.filter((o) => o.correct).map((o) => o.label.params?.n)).toEqual([answer]);
  for (const o of step.options.filter((x) => !x.correct))
    expect(['grid-wrong-row', 'grid-wrong-column']).toContain(o.misconception);
}

function checkItem(item: PracticeItem, tier: SkillTier, where: string): void {
  sweepArithmeticItem(item, ID, tier, 0);
  const p = item.story.params ?? {};
  const step = item.steps[0];
  if (item.story.key === 'tableCompare') {
    const left = evalFact(String(p.left), tier);
    const right = evalFact(String(p.right), tier);
    expect(p.left).not.toBe(p.right);
    if (step?.kind !== 'choice') throw new Error(where);
    expect(step.options.filter((o) => o.correct).map((o) => o.label.key)).toEqual([
      signKey(left, right),
    ]);
  } else if (item.story.key === 'filterThresholdStory') {
    if (step?.kind !== 'multi') throw new Error(where);
    const x = Number(step.prompt.params?.x);
    const greater = step.prompt.key === 'filterGreater';
    const values = step.options.map((o) => evalFact(String(o.label.params?.expr), tier));
    expect(new Set(values).size, where).toBe(4);
    expect(values, where).not.toContain(x);
    step.options.forEach((o, i) => {
      const v = values[i] as number;
      expect(o.correct, where).toBe(greater ? v > x : v < x);
    });
    expect(step.options.filter((o) => o.correct)).toHaveLength(2);
  } else if (item.story.key === 'factorPairStory') {
    if (step?.kind !== 'choice') throw new Error(where);
    const target = Number(p.p);
    const product = (o: ChoiceOption) => Number(o.label.params?.a) * Number(o.label.params?.b);
    expect(
      step.options.filter((o) => product(o) === target),
      where,
    ).toHaveLength(1);
    const pairs = step.options.map((o) =>
      [Number(o.label.params?.a), Number(o.label.params?.b)].sort((x, y) => x - y).join('×'),
    );
    expect(new Set(pairs).size, `${where} swapped twins`).toBe(pairs.length);
    for (const o of step.options) {
      expect(o.correct).toBe(product(o) === target);
      for (const f of [o.label.params?.a, o.label.params?.b]) {
        expect(Number(f)).toBeGreaterThanOrEqual(2);
        expect(Number(f)).toBeLessThanOrEqual(10);
      }
    }
    evalFact(
      `${step.options.find((o) => o.correct)?.label.params?.a} × ${step.options.find((o) => o.correct)?.label.params?.b}`,
      tier,
    );
    for (const o of step.options.filter((x) => x.misconception === 'sum-not-product'))
      expect(Number(o.label.params?.a) + Number(o.label.params?.b)).toBe(target);
  } else {
    expect(item.story.key).toBe('gridReadStory');
    checkGrid(item, where);
  }
}

describe('table-facts-compare', () => {
  it('is an arithmetic skill', () => {
    expect(ARITHMETIC_SKILLS).toContain(ID);
  });

  it('forms by tier: T1 compare, T2 adds filter and factor pair, T3 adds the grid', () => {
    const keys = (tier: SkillTier) => {
      const set = new Set<string>();
      for (let seed = 0; seed < 300; seed++) set.add(draw(seed, tier)?.story.key ?? 'none');
      return [...set].sort();
    };
    expect(keys(1)).toEqual(['tableCompare']);
    expect(keys(2)).toEqual(['factorPairStory', 'filterThresholdStory', 'tableCompare']);
    expect(keys(3)).toEqual([
      'factorPairStory',
      'filterThresholdStory',
      'gridReadStory',
      'tableCompare',
    ]);
  });

  it('every answer matches the oracle (2000 seeds per tier)', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw(seed, tier);
        expect(item, `t${tier} #${seed}`).toBeDefined();
        if (item) checkItem(item, tier, `t${tier} #${seed}`);
      }
  });

  it('compare-two is sometimes equal and a wrong sign from the first numbers is tagged', () => {
    let equal = 0;
    let tagged = 0;
    for (let seed = 0; seed < 1000; seed++) {
      const item = draw(seed, 1) as PracticeItem;
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      if (step.options.find((o) => o.correct)?.label.key === 'cmpEq') equal++;
      const p = item.story.params ?? {};
      const naive = signKey(
        Number(String(p.left).split(' ')[0]),
        Number(String(p.right).split(' ')[0]),
      );
      for (const o of step.options.filter((x) => !x.correct)) {
        expect(o.misconception).toBe(o.label.key === naive ? 'compare-factors' : 'wrong-sign');
        if (o.misconception === 'compare-factors') tagged++;
      }
    }
    expect(equal).toBeGreaterThan(100);
    expect(tagged).toBeGreaterThan(100);
  });

  it('the four forms never share a fingerprint and each pool is wide', () => {
    const byForm = new Map<string, Set<number>>();
    for (const tier of TIERS)
      for (let seed = 0; seed < 800; seed++) {
        const item = draw(seed, tier) as PracticeItem;
        const set = byForm.get(item.story.key) ?? new Set<number>();
        set.add(itemFingerprint(item));
        byForm.set(item.story.key, set);
      }
    const sets = [...byForm.values()];
    expect(sets).toHaveLength(4);
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++)
        for (const f of sets[i] as Set<number>) expect((sets[j] as Set<number>).has(f)).toBe(false);
    for (const [form, set] of byForm)
      expect(set.size, form).toBeGreaterThanOrEqual(form === 'gridReadStory' ? 50 : 80);
  });
});
