// M7 (question variety): the second shape of five bare B2 add/sub skills. Each
// new shape keeps the skill's arithmetic and number range and asks it another
// way: a classmate's mental sum to judge (mental-round), a bookshop's stock
// (1000-chain), a smudged digit in a classmate's notebook (missing digit), a
// frog on the number line, letters into mailboxes (match).
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningHint } from '../levels/shared/reasoning-round-hints';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const SEEDS = 400;

const draw = (id: string, seed: number, tier: SkillTier): PracticeItem =>
  arithmeticItemForSkill(id, mulberry32(seed), tier);

const drawAll = (id: string, tier: SkillTier): PracticeItem[] =>
  Array.from({ length: SEEDS }, (_, seed) => draw(id, seed, tier));

/** Left-to-right value of "a + b − c" (add/sub only). */
const evalAddSub = (expr: string): number => {
  const t = expr.split(' ');
  let v = Number(t[0]);
  for (let i = 1; i < t.length; i += 2)
    v = t[i] === '+' ? v + Number(t[i + 1]) : v - Number(t[i + 1]);
  return v;
};

const p = (item: PracticeItem, name: string): number | string =>
  item.story.params?.[name] as number | string;

const step = (item: PracticeItem, i = 0): ReasoningStep => item.steps[i] as ReasoningStep;

const textVi = (item: PracticeItem): string => {
  setLanguage('vi');
  return [item.story, ...item.steps.map((s) => s.prompt)].map(renderArithmeticPrompt).join(' ');
};

const FROG_KEYS = [1, 2, 3].flatMap((n) => [`numberLineFrogBack${n}`, `numberLineFrogForward${n}`]);

const OLD_AND_NEW: Record<string, readonly [string, readonly string[]]> = {
  'add-sub-mental-round': ['mentalCalc', ['mentalCheck']],
  'add-sub-1000-chain': [
    'chainCalc',
    ['chainShopBuyBuy', 'chainShopBuySell', 'chainShopSellBuy', 'chainShopSellSell'],
  ],
  'add-missing-digit': ['missingDigit', ['missingDigitSmudge']],
  'add-sub-number-line': ['numberLineJumps', FROG_KEYS],
  'add-sub-match': ['matchAddSub', ['matchMailbox']],
};

// The two add-sub-match sweeps draw every tier's items and take about a second alone, but
// pass the 5 s default when the whole suite runs in parallel on a busy machine.
const HEAVY_SWEEP_MS = 20_000;

describe('M7 add/sub second shapes', () => {
  for (const [id, [oldKey, newKeys]] of Object.entries(OLD_AND_NEW))
    it(`${id}: the old and the new shape both appear at every tier`, {
      ...(id === 'add-sub-match' ? { timeout: HEAVY_SWEEP_MS } : {}),
    }, () => {
      for (const tier of TIERS) {
        const keys = new Set(drawAll(id, tier).map((i) => i.story.key));
        expect(keys.has(oldKey), `${id} t${tier}`).toBe(true);
        expect(
          newKeys.some((k) => keys.has(k)),
          `${id} t${tier}`,
        ).toBe(true);
      }
    });

  it('mental-round check: the claim is the real sum or a round slip, the fix is the sum', () => {
    for (const tier of TIERS)
      for (const item of drawAll('add-sub-mental-round', tier)) {
        if (item.story.key !== 'mentalCheck') continue;
        const s = step(item);
        if (s.kind !== 'verdict') throw new Error('mentalCheck needs a verdict step');
        const expr = String(p(item, 'expr'));
        const truth = evalAddSub(expr);
        const shown = Number(p(item, 'shown'));
        expect(s.statement.params).toEqual({ text: expr, value: shown });
        expect(s.answer).toBe(shown === truth);
        expect(shown).toBeGreaterThanOrEqual(0);
        expect(shown).toBeLessThanOrEqual(1000);
        expect(Math.abs(shown - truth) % (tier === 3 ? 50 : tier === 2 ? 10 : 100)).toBe(0);
        if (!s.answer) expect(s.fix?.answer).toBe(truth);
        expect(textVi(item)).toMatch(/^\S+ nhẩm: .+ = [\d\u202f]+\. Bạn \S+ nhẩm đúng hay sai\?/);
      }
  });

  it('1000-chain bookshop: two steps a op1 b, then op2 c, all within 0..1000', () => {
    for (const tier of TIERS)
      for (const item of drawAll('add-sub-1000-chain', tier)) {
        if (!item.story.key.startsWith('chainShop')) continue;
        const [a, b, c] = ['a', 'b', 'c'].map((n) => Number(p(item, n))) as [
          number,
          number,
          number,
        ];
        const op1 = p(item, 'op1');
        const op2 = p(item, 'op2');
        const first = op1 === '+' ? a + b : a - b;
        const final = op2 === '+' ? first + c : first - c;
        const s0 = step(item, 0);
        const s1 = step(item, 1);
        expect(s0.kind === 'number' && s0.answer).toBe(first);
        expect(s1.kind === 'number' && s1.answer).toBe(final);
        for (const v of [a, b, c, first, final]) expect(v).toBeGreaterThanOrEqual(0);
        for (const v of [a, first, final]) expect(v).toBeLessThanOrEqual(1000);
        const buy = (op: unknown) => (op === '+' ? 'Buy' : 'Sell');
        expect(item.story.key).toBe(`chainShop${buy(op1)}${buy(op2)}`);
        if (op1 === '−') expect(b).toBeLessThan(a);
        expect(s1.prompt.key).toBe(op2 === '−' ? 'askShopFinalLeft' : 'askShopFinal');
      }
  });

  it('1000-chain bookshop: hints talk about the story, not brackets or ×', () => {
    for (const tier of TIERS)
      for (const item of drawAll('add-sub-1000-chain', tier).slice(0, 60)) {
        if (!item.story.key.startsWith('chainShop')) continue;
        setLanguage('vi');
        for (const rung of [2, 3])
          for (const at of [0, 1])
            expect(reasoningHint(item, rung, at)).not.toMatch(/ngoặc|Nhân, chia/);
      }
  });

  it('1000-chain bookshop reads as a whole Vietnamese problem', () => {
    const item = drawAll('add-sub-1000-chain', 2).find(
      (i) => i.story.key === 'chainShopBuySell',
    ) as PracticeItem;
    const [a, b, c] = ['a', 'b', 'c'].map((n) => p(item, n));
    expect(textVi(item)).toBe(
      `Nhà sách có ${a} quyển vở. Nhà sách nhập thêm ${b} quyển, sau đó bán đi ${c} quyển. ` +
        `Sau khi nhập thêm ${b} quyển, nhà sách có bao nhiêu quyển vở? ` +
        'Cuối cùng nhà sách còn lại bao nhiêu quyển vở?',
    );
  });

  it('missing-digit smudge: the smudged digit makes the calculation true', () => {
    for (const tier of TIERS)
      for (const item of drawAll('add-missing-digit', tier)) {
        if (item.story.key !== 'missingDigitSmudge') continue;
        const s = step(item);
        if (s.kind !== 'number') throw new Error('smudge needs a number step');
        expect(s.answer).toBeGreaterThanOrEqual(0);
        expect(s.answer).toBeLessThanOrEqual(9);
        const eq = String(p(item, 'equation')).replace('?', String(s.answer));
        const [lhs, rhs] = eq.split(' = ') as [string, string];
        expect(evalAddSub(lhs)).toBe(Number(rhs));
        expect(textVi(item)).toContain('nhòe mất một chữ số');
      }
  });

  it('number-line frog: same jumps and scene, the right landing is an option', () => {
    for (const tier of TIERS)
      for (const item of drawAll('add-sub-number-line', tier)) {
        if (!FROG_KEYS.includes(item.story.key)) continue;
        const vi = textVi(item);
        expect(vi).not.toMatch(/[-−+]\d/);
        expect(vi).toMatch(/(lùi|tiến) \d/);
        expect(item.story.key).toMatch(
          new RegExp(`${String(p(item, 'jumps')).split(', ').length}$`),
        );
        expect(item.scene?.kind).toBe('number-line');
        const s = step(item);
        if (s.kind !== 'choice') throw new Error('frog needs a choice step');
        const jumps = String(p(item, 'jumps'))
          .split(', ')
          .map(Number)
          .reduce((x, y) => x + y, 0);
        const right = s.options.filter((o) => o.correct);
        expect(right.map((o) => o.label.params?.n)).toEqual([Number(p(item, 'start')) + jumps]);
        const wrong = s.options.filter((o) => !o.correct).map((o) => o.label.params?.n);
        expect(wrong).not.toContain(right[0]?.label.params?.n);
        expect(textVi(item)).toMatch(/^Chú ếch đứng ở số \d+ trên tia số/);
      }
  });

  it('match mailbox: every letter goes to the mailbox with its result', {
    timeout: HEAVY_SWEEP_MS,
  }, () => {
    for (const tier of TIERS)
      for (const item of drawAll('add-sub-match', tier)) {
        if (item.story.key !== 'matchMailbox') continue;
        const s = step(item);
        if (s.kind !== 'match') throw new Error('mailbox needs a match step');
        s.left.forEach((l, i) => {
          const value = s.right[s.pairs[i] as number]?.label.params?.n;
          expect(value).toBe(evalAddSub(String(l.params?.text)));
        });
        expect(textVi(item)).toContain('hộp thư');
      }
  });
});
