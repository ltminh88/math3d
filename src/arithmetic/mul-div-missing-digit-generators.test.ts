// Missing digit in × and : (Math plan Phase 9, B41, B72): a T2+ form of the 3–5-digit
// mul/div skills. T2 hides one digit, T3 one digit in each long number. The answer is
// re-derived by brute force over every digit, so a second solution fails the test.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { rangeCapOfSkill } from './arithmetic-ranges';
import { sweepArithmeticItem } from './arithmetic-test-sweep';

const SKILLS = ['mul-3d-1d', 'mul-4d-1d', 'mul-5d-1d', 'div-3d-1d', 'div-4d-1d', 'div-5d-1d'];
const SEEDS = 2000;
const KEYS = ['missingDigitEq', 'missingDigitsEq'];

/** Every way to fill the ?s with digits (no leading zero) that makes the equation true. */
function fillings(equation: string): number[][] {
  const clean = equation.replace(/\s/g, '');
  const m = /^([\d?]+)([×:])(\d)=([\d?]+)$/.exec(clean);
  if (!m) throw new Error(`bad equation ${equation}`);
  const [, left, op, digit, right] = m as unknown as [string, string, string, string, string];
  const blanks = (left + right).split('').filter((c) => c === '?').length;
  const out: number[][] = [];
  for (let code = 0; code < 10 ** blanks; code++) {
    const ds = String(code).padStart(blanks, '0').split('').map(Number);
    let k = 0;
    const fill = (s: string) => s.replace(/\?/g, () => String(ds[k++]));
    const l = fill(left);
    const r = fill(right);
    if (l.startsWith('0') || r.startsWith('0')) continue;
    const ok =
      op === '×'
        ? Number(l) * Number(digit) === Number(r)
        : Number(r) * Number(digit) === Number(l);
    if (ok) out.push(ds);
  }
  return out;
}

const answers = (item: PracticeItem): number[] =>
  item.steps.map((s) => (s.kind === 'number' ? s.answer : -1));

describe('mul/div missing-digit form', () => {
  for (const id of SKILLS)
    for (const tier of [1, 2, 3] as SkillTier[])
      it(`${id} T${tier}: ${tier === 1 ? 'no missing-digit item' : 'unique digits, in range'}`, () => {
        let count = 0;
        const prints = new Set<number>();
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed), tier);
          if (!KEYS.includes(item.story.key)) continue;
          count++;
          const where = `${id} t${tier} #${seed}`;
          sweepArithmeticItem(item, id, tier, seed);
          const equation = String(item.story.params?.equation);
          const blanks = equation.split('?').length - 1;
          expect(blanks, where).toBe(tier === 2 ? 1 : 2);
          expect(item.story.key, where).toBe(tier === 2 ? 'missingDigitEq' : 'missingDigitsEq');
          if (tier === 3) {
            const [lhs, rhs] = equation.split('=');
            expect(lhs?.includes('?') && rhs?.includes('?'), `${where} one ? per long number`).toBe(
              true,
            );
          }
          const sols = fillings(equation);
          expect(sols, `${where} ${equation}`).toHaveLength(1);
          expect(answers(item), where).toEqual(sols[0]);
          const a = Number(item.story.params?.a);
          const b = Number(item.story.params?.b);
          expect(b, where).toBeGreaterThanOrEqual(2);
          if (id.startsWith('div')) expect(a % b, `${where} exact`).toBe(0);
          expect(Math.max(a, id.startsWith('mul') ? a * b : a)).toBeLessThanOrEqual(
            rangeCapOfSkill(id, tier),
          );
          prints.add(itemFingerprint(item));
        }
        if (tier === 1) {
          expect(count).toBe(0);
          return;
        }
        expect(count, `${id} t${tier} share`).toBeGreaterThan(SEEDS / 5);
        expect(prints.size, `${id} t${tier} pool`).toBeGreaterThanOrEqual(count * 0.6);
      });
});
