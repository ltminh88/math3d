// Math plan Phase 9 explainers: thêm ↔ gấp and bớt ↔ giảm swaps (choice and number
// steps), a sign that does not give the result, and a grouping that is right but not
// the quick one. Every other wrong option keeps the generic sentence (null here).
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { isSkillId } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import type { StepAnswer } from '../reasoning/reasoning-step-answers';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const explain = (item: PracticeItem, stepIndex: number, answer: StepAnswer) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex,
    answer,
    missNumber: 1,
  });

const KEY_OF: Record<string, string> = {
  'gap-not-them': 'gapNotThem',
  'them-not-gap': 'themNotGap',
  'giam-not-bot': 'giamNotBot',
  'bot-not-giam': 'botNotGiam',
};

function itemsWithStory(id: string, tier: SkillTier, keys: readonly string[], max = 300) {
  const out: PracticeItem[] = [];
  if (!isSkillId(id)) return out;
  for (let seed = 0; seed < 2000 && out.length < max; seed++) {
    const item = itemForSkill(id, mulberry32(seed), tier);
    if (keys.includes(item.story.key)) out.push(item);
  }
  return out;
}

describe('Phase 9 explainers', () => {
  it('a swapped operation in the contrast forms names the operation picked', () => {
    const seen = new Set<string>();
    const items = itemsWithStory('times-more-vs-times', 2, ['contrastStart'], 600);
    expect(items.length).toBeGreaterThan(100);
    for (const item of items)
      item.steps.forEach((step, i) => {
        if (step.kind !== 'choice') throw new Error('contrast steps are choices');
        for (const o of step.options.filter((x) => !x.correct)) {
          const got = explain(item, i, o.id);
          const want = KEY_OF[o.misconception as string];
          const said = want ? [want] : [null, 'slipShouldShrink', 'slipShouldGrow'];
          expect(said, `${item.story.params?.a} ${o.misconception}`).toContain(got?.key ?? null);
          if (want) {
            seen.add(want);
            expect(got?.params?.n).toBe(item.story.params?.n);
          }
        }
      });
    expect([...seen].sort()).toEqual(Object.values(KEY_OF).sort());
  });

  it('typing a + n for gấp, or a − n for giảm, gets the same hint on the number pad', () => {
    for (const item of itemsWithStory('times-more-vs-times', 1, ['gapBare', 'gapStory'], 50)) {
      const [a, n] = [Number(item.story.params?.a), Number(item.story.params?.n)];
      if (a + n === a * n) continue;
      expect(explain(item, 0, a + n)).toEqual({ key: 'themNotGap', params: { a, n } });
      expect(explain(item, 0, a * n + 1)).toBeNull();
    }
    for (const item of itemsWithStory('times-more-vs-times', 1, ['giamBare', 'giamStory'], 50)) {
      const [a, n] = [Number(item.story.params?.a), Number(item.story.params?.n)];
      if (a - n === a / n) continue;
      expect(explain(item, 0, a - n)).toEqual({ key: 'botNotGiam', params: { a, n } });
    }
  });

  it('choose-sign: a workable wrong sign asks to try it; sub/divide get nudges', () => {
    // M1: the story forms carry the same `text` param, so the widened guard
    // must explain them exactly like the bare form.
    const sampled = itemsWithStory(
      'expr-choose-sign',
      2,
      [
        'chooseSign',
        'chooseSignStoryAdd',
        'chooseSignStorySub',
        'chooseSignStoryMul',
        'chooseSignStoryDiv',
      ],
      100,
    );
    expect(new Set(sampled.map((i) => i.story.key)).size).toBe(5);
    for (const item of sampled) {
      const [lhs, c] = String(item.story.params?.text).split(' = ');
      const [a, b] = (lhs ?? '').split(' ? ').map(Number);
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('choice');
      for (const o of step.options.filter((x) => !x.correct)) {
        const op = String(o.label.params?.text);
        const [x, y] = [a as number, b as number];
        const v = op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;
        const workable = Number.isInteger(v) && v >= 0 && v <= 100;
        const mismatchExplanation: {
          key: 'signMismatch';
          params: Record<string, string | number>;
        } = { key: 'signMismatch', params: { a: x, op, b: y, c: Number(c) } };
        const nudgeExplanation: {
          key: 'signSubInsufficient' | 'signDivInexact' | 'signTooBig';
          params: Record<string, string | number>;
        } | null =
          op === '−' && x < y
            ? { key: 'signSubInsufficient', params: { a: x, b: y } }
            : op === ':' && y !== 0 && x % y !== 0
              ? { key: 'signDivInexact', params: { a: x, b: y } }
              : (op === '×' || op === '+') && v > 100
                ? { key: 'signTooBig', params: { a: x, op, b: y, c: Number(c) } }
                : null;
        expect(explain(item, 0, o.id), `${x} ${op} ${y}`).toEqual(
          workable ? mismatchExplanation : nudgeExplanation,
        );
      }
    }
    for (const item of itemsWithStory('expr-choose-sign', 3, ['chooseSignTwo'], 50)) {
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('choice');
      const [a, b] = String(item.story.params?.text).split(' ? ').map(Number);
      const want = (op: string) =>
        op === ':' && (a as number) % (b as number) !== 0
          ? { key: 'signDivInexact', params: { a, b } }
          : null;
      for (const o of step.options.filter((x) => !x.correct))
        expect(explain(item, 0, o.id)).toEqual(want(String(o.label.params?.text)));
    }
  });

  it('convenient: a slower grouping is called right but slow, + and × worded apart', () => {
    const keys = new Set<string>();
    for (const item of itemsWithStory('expr-brackets', 2, ['convenientCalc'])) {
      const step = item.steps[0];
      if (step?.kind !== 'choice') throw new Error('choice');
      const mul = String(item.story.params?.text).includes('×');
      for (const o of step.options.filter((x) => !x.correct)) {
        const got = explain(item, 0, o.id);
        expect(got?.key).toBe(mul ? 'notRoundPairMul' : 'notRoundPairAdd');
        keys.add(got?.key as string);
      }
    }
    expect([...keys].sort()).toEqual(['notRoundPairAdd', 'notRoundPairMul']);
  });

  it('the new sentences render in vi and en without placeholders', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const params = { a: 12, b: 3, c: 4, n: 3, op: '×' };
      for (const key of [
        'themNotGap',
        'gapNotThem',
        'botNotGiam',
        'giamNotBot',
        'signMismatch',
        'notRoundPairAdd',
        'notRoundPairMul',
      ] as const)
        expect(twa(key, params), `${lang} ${key}`).not.toMatch(/[{}]|^wrongAnswer\./);
    }
  });
});
