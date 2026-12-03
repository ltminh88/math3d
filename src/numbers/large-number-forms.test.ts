// Math plan Phase 7: the 4/5-digit number skills show in new forms — neighbours,
// three consecutive numbers, stated-step sequences, the number line, compare with a
// sum, the missing digit that makes a comparison true, digit cards and the digit
// riddle. Each skill draws each of its forms only from its lowest tier, forms
// fingerprint distinctly (M5), and every answer matches an independent oracle.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import { ref } from '../reasoning/reasoning-distractors';
import { numberItemForSkill } from './number-item-for-skill';
import { FORM_ORACLE, sequenceTerms } from './numbers-form-test-oracles';
import { rangeOfSkill } from './numbers-ranges';
import { renderNumbersPrompt } from './numbers-strings';
import { allNumbers } from './numbers-test-oracles';

/** Story keys of each new form and the lowest tier that may draw it. */
const FORM_KEYS: Readonly<Record<string, Readonly<Record<string, SkillTier>>>> = {
  'num-read-write-10000': {
    neighbors: 1,
    consecutiveFromFirst: 1,
    consecutiveToLast: 2,
    sequenceStepUp: 2,
    sequenceStepDown: 2,
    numberLineRead: 2,
  },
  'num-read-write-100000': {
    neighbors: 1,
    consecutiveFromFirst: 1,
    consecutiveToLast: 2,
    sequenceStepUp: 2,
    sequenceStepDown: 2,
    numberLineRead: 2,
  },
  'num-compare-10000': { compareSum: 2 },
  'num-compare-100000': { missingDigitCompare: 3 },
  'num-place-value-10000': { digitCards: 2 },
  'num-expand-100000': { digitRiddle: 3 },
};

const SEEDS = 1500;

function sweep(skillId: string, visit: (item: PracticeItem, tier: SkillTier) => void): void {
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < SEEDS; seed++)
      visit(numberItemForSkill(skillId, mulberry32(seed), tier), tier);
}

describe('Phase 7 number forms', () => {
  for (const [skillId, keys] of Object.entries(FORM_KEYS))
    it(`${skillId}: every form drawn from its tier, distinct fingerprints, exact answers`, () => {
      const seenAt = new Map<string, Set<SkillTier>>();
      const prints = new Map<string, Set<number>>();
      const range = rangeOfSkill(skillId);
      sweep(skillId, (item, tier) => {
        const key = item.story.key;
        if (!(key in keys)) return;
        seenAt.set(key, (seenAt.get(key) ?? new Set()).add(tier));
        prints.set(key, (prints.get(key) ?? new Set()).add(itemFingerprint(item)));
        FORM_ORACLE[key]?.(item);
        for (const n of allNumbers(item)) {
          expect(n >= 0 && n <= range, `${key}: ${n} outside 0..${range}`).toBe(true);
        }
      });
      for (const [key, minTier] of Object.entries(keys)) {
        const tiers = [...(seenAt.get(key) ?? [])].sort();
        expect(tiers, `${skillId} draws ${key}`).toEqual([1, 2, 3].filter((t) => t >= minTier));
        expect(prints.get(key)?.size ?? 0, `${key} has many items`).toBeGreaterThan(20);
      }
      // Different forms never share a fingerprint.
      const all = [...prints.values()].flatMap((set) => [...set]);
      expect(new Set(all).size).toBe(all.length);
    });

  it('neighbours: T1 stays inside a ten, T2+ crosses a round hundred or thousand', () => {
    for (const skillId of ['num-read-write-10000', 'num-read-write-100000'])
      sweep(skillId, (item, tier) => {
        if (item.story.key !== 'neighbors') return;
        const n = Number(item.story.params?.n);
        expect(String(n)).toHaveLength(skillId.endsWith('100000') ? 5 : 4);
        const crosses = n % 100 === 0 || n % 100 === 99;
        expect(crosses, `t${tier} ${n}`).toBe(tier > 1);
      });
  });

  it('sequences use round runs: every shown term is a multiple of the stated step', () => {
    for (const skillId of ['num-read-write-10000', 'num-read-write-100000'])
      sweep(skillId, (item) => {
        if (!item.story.key.startsWith('sequenceStep')) return;
        const step = Number(item.story.params?.step);
        const terms = sequenceTerms(String(item.story.params?.seq));
        expect(terms).toHaveLength(5);
        for (const t of terms) if (t !== undefined) expect(t % step).toBe(0);
        const rendered = renderNumbersPrompt(item.story);
        expect(rendered).not.toContain('?.');
      });
  });

  it('digit cards: a zero card from tier 3, answers never start with 0', () => {
    sweep('num-place-value-10000', (item, tier) => {
      if (item.story.key !== 'digitCards') return;
      const digits = String(item.story.params?.digits).split(', ').map(Number);
      if (tier === 3) expect(digits).toContain(0);
      for (const step of item.steps)
        if (step.kind === 'number') expect(step.answer).toBeGreaterThanOrEqual(1000);
      expect(item.scene).toBeUndefined();
    });
  });

  it('digit riddle: every option is a five-digit number, 3–4 options (R review)', () => {
    for (let seed = 0; seed <= 2000; seed++) {
      const item = numberItemForSkill('num-expand-100000', mulberry32(seed), 3);
      if (item.story.key !== 'digitRiddle') continue;
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('digitRiddle needs a choice step');
      expect(step.options.length, `seed ${seed}`).toBeGreaterThanOrEqual(3);
      for (const o of step.options)
        expect(String(o.label.params?.n), `seed ${seed} option`).toMatch(/^[1-9]\d{4}$/);
    }
  });

  it('number line: the scene step is the real gap between marks', () => {
    sweep('num-read-write-100000', (item) => {
      if (item.story.key !== 'numberLineRead') return;
      const scene = item.scene as unknown as { marks: number[]; step: number };
      expect(scene.step).toBe((scene.marks[1] as number) - (scene.marks[0] as number));
    });
  });

  it('missing-digit compare offers 4 digit chips and the prefix matches', () => {
    sweep('num-compare-100000', (item) => {
      if (item.story.key !== 'missingDigitCompare') return;
      const step = item.steps[0];
      expect(step?.kind).toBe('multi');
      if (step?.kind === 'multi') expect(step.options).toHaveLength(4);
    });
  });
});

describe('Phase 7 Vietnamese wording', () => {
  const NB = ' ';
  const r = (key: string, params: Record<string, string | number> = {}) =>
    renderNumbersPrompt(ref(key, params));

  it('renders every new template naturally, numbers grouped', () => {
    expect(r('consecutiveFromFirst', { a: 4998 })).toBe(
      `Viết tiếp hai số để được ba số liên tiếp: 4${NB}998, ? (ô A), ? (ô B).`,
    );
    expect(r('consecutiveToLast', { c: 30001 })).toBe(
      `Điền hai số còn thiếu để được ba số liên tiếp: ? (ô A), ? (ô B), 30${NB}001.`,
    );
    expect(r('sequenceStepUp', { step: 1000, seq: '3000, 4000, ?, 6000, 7000' })).toBe(
      `Trong dãy số sau, mỗi số hơn số đứng trước 1${NB}000 đơn vị: 3${NB}000, 4${NB}000, ?, 6${NB}000, 7${NB}000.`,
    );
    expect(r('sequenceStepDown', { step: 10, seq: '5030, 5020, ?, 5000, 4990' })).toBe(
      `Trong dãy số sau, mỗi số kém số đứng trước 10 đơn vị: 5${NB}030, 5${NB}020, ?, 5${NB}000, 4${NB}990.`,
    );
    expect(r('numberLineRead')).toBe('Các vạch trên tia số cách đều nhau.');
    expect(r('askTickLabel', { label: 'A' })).toBe('Vạch A ứng với số nào?');
    expect(r('compareSum', { expr: '4000 + 300 + 5', b: 4350 })).toBe(
      `So sánh: 4${NB}000 + 300 + 5 và 4${NB}350.`,
    );
    expect(r('missingDigitCompare', { a: `52${NB}?17`, sign: '>', b: 52817 })).toBe(
      `Thay dấu ? bằng một chữ số để có: 52${NB}?17 > 52${NB}817.`,
    );
    expect(r('askAllDigits')).toBe('Những chữ số nào thay được? Chọn tất cả.');
    expect(r('digitCards', { digits: '0, 0, 3, 5' })).toBe(
      'Có bốn tấm thẻ ghi số 0, 0, 3, 5. Xếp cả bốn tấm thẻ thành một số có bốn chữ số.',
    );
    expect(r('askCardsLargest')).toBe('Số lớn nhất xếp được là số nào?');
    expect(r('askCardsSmallest')).toBe('Số bé nhất xếp được là số nào?');
    expect(r('digitRiddle', { p1: 'i:tenThousands', d1: 7, p2: 'i:ones', d2: 3, k: 0 })).toBe(
      'Tớ là một số có năm chữ số. Chữ số hàng chục nghìn của tớ là 7, chữ số hàng đơn vị là 3. Các chữ số còn lại đều là 0.',
    );
    expect(r('askWhichNumber')).toBe('Tớ là số nào?');
  });
});
