import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { evalExpr } from '../../reasoning/expression-eval';
import { reasoningItemForSkill } from '../../reasoning/reasoning-item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { renderPrompt } from '../../reasoning/reasoning-strings';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { reasoningHint } from './reasoning-round-hints';

// The skills of field, forest, city and tower (their *_REASONING_SKILLS lists).
const SKILLS = [
  'wp-times-then-add',
  'pattern-skip-count',
  'div-rem-floor',
  'div-rem-ceil',
  'wp-times-compare',
  'unknown-mul-div',
  'expr-brackets',
  'expr-order',
  'tf-explain',
];
const TIERS: readonly SkillTier[] = [1, 2, 3];
const SEEDS = 300;

const numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
const shownText = (step: ReasoningStep) =>
  `${renderPrompt(step.prompt)} ${step.kind === 'verdict' ? renderPrompt(step.statement) : ''}`;

describe('reasoningHint', () => {
  afterEach(() => setLanguage('vi'));
  it('no rung 2+ gives the current step its answer: every number is already on screen', () => {
    const leaks: string[] = [];
    for (const skill of SKILLS)
      for (const tier of TIERS)
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = reasoningItemForSkill(skill, mulberry32(seed), tier);
          const steps = playableSteps(item);
          for (const [index, step] of steps.entries()) {
            // On screen: the story, the prompts so far and the answers of the steps already done.
            const shown = new Set(numbers(renderPrompt(item.story)));
            for (const done of steps.slice(0, index + 1))
              for (const n of numbers(shownText(done))) shown.add(n);
            for (const done of steps.slice(0, index))
              if (done.kind === 'number') shown.add(done.answer);
            for (const rung of [2, 3]) {
              const text = reasoningHint(item, rung, index);
              const extra = numbers(text).filter((n) => !shown.has(n));
              const gives = step.kind === 'number' && numbers(text).includes(step.answer);
              if (extra.length || (gives && !shown.has(step.answer)))
                leaks.push(`${skill} t${tier} s${seed} step ${index} rung ${rung}: ${text}`);
            }
          }
        }
    expect(leaks.slice(0, 5)).toEqual([]);
  });

  it('follows the step: the second step shows its own operation, not the first one again', () => {
    const item = reasoningItemForSkill('wp-times-then-add', mulberry32(7), 1);
    const [first, second] = playableSteps(item);
    if (first?.kind !== 'number' || second?.kind !== 'number') throw new Error('two number steps');
    const { a, n } = item.story.params as { a: number; n: number };
    expect(reasoningHint(item, 3, 0)).toContain(`${a} × ${n} = ?`);
    expect(reasoningHint(item, 3, 1)).toContain(`${first.answer} + ${a} = ?`);
  });

  it('chairs and packing first steps show the multiplication, not the total', () => {
    for (const key of ['askOtherChairs', 'askOtherPacked']) {
      const item = {
        skillId: 'wp-times-then-add',
        tier: 1 as const,
        story: { key: 'wp', params: { a: 6, n: 4 } },
        steps: [
          { kind: 'number' as const, prompt: { key }, answer: 24 },
          { kind: 'number' as const, prompt: { key: 'askBoth' }, answer: 30 },
        ],
        work: [24, 30],
      };
      expect(reasoningHint(item, 3, 0)).toContain('Bước này: 6 × 4 = ?');
      expect(reasoningHint(item, 3, 0)).not.toContain('rồi cộng thêm');
    }
  });

  it('times-compare tier 3: the "how many more" step hints subtraction, the "how many times" step division', () => {
    let checked = 0;
    for (let seed = 0; seed < 200; seed++) {
      const item = reasoningItemForSkill('wp-times-compare', mulberry32(seed), 3);
      const steps = playableSteps(item);
      expect(steps[0]?.prompt.key.startsWith('askMore')).toBe(true);
      expect(steps[1]?.prompt.key.startsWith('askTimes')).toBe(true);
      const { big, small } = item.story.params as { big: number; small: number };
      const moreHint = reasoningHint(item, 3, 0);
      expect(moreHint).toContain('Hỏi “nhiều hơn bao nhiêu” thì lấy số lớn trừ đi số bé.');
      expect(moreHint).toContain(`Bước này: ${big} − ${small} = ?`);
      expect(moreHint).not.toContain('không làm phép trừ');
      const timesHint = reasoningHint(item, 3, 1);
      expect(timesHint).toContain('không làm phép trừ');
      expect(timesHint).toContain(`Bước này: ${big} : ${small} = ?`);
      checked++;
    }
    expect(checked).toBe(200);
  });

  it('times-compare tier 2: the hint shows this step’s division with a "?" result', () => {
    let checked = 0;
    for (let seed = 0; seed < 200; seed++) {
      const item = reasoningItemForSkill('wp-times-compare', mulberry32(seed), 2);
      const steps = playableSteps(item);
      expect(steps).toHaveLength(1);
      expect(steps[0]?.prompt.key.startsWith('askTimes')).toBe(true);
      const { big, small } = item.story.params as { big: number; small: number };
      const hint = reasoningHint(item, 3, 0);
      expect(hint).toContain('không làm phép trừ');
      expect(hint).toContain(`Bước này: ${big} : ${small} = ?`);
      checked++;
    }
    expect(checked).toBe(200);
  });

  it('times-compare tier 2 in English: the hint shows this step’s division', () => {
    setLanguage('en');
    let checked = 0;
    for (let seed = 0; seed < 200; seed++) {
      const item = reasoningItemForSkill('wp-times-compare', mulberry32(seed), 2);
      const steps = playableSteps(item);
      expect(steps).toHaveLength(1);
      expect(steps[0]?.prompt.key.startsWith('askTimes')).toBe(true);
      const { big, small } = item.story.params as { big: number; small: number };
      const hint = reasoningHint(item, 3, 0);
      expect(hint).toContain(
        '“How many times” means dividing the big number by the small one, not subtracting.',
      );
      expect(hint).toContain(`This step: ${big} : ${small} = ?`);
      checked++;
    }
    expect(checked).toBe(200);
  });

  it('the other four word problems show "Bước này:" with their own plan at rung 3', () => {
    const plans: Readonly<Record<string, string>> = {
      'wp-divide-then-add':
        'Tìm số của bạn thứ hai trước, bằng phép chia. Sau đó cộng thêm số của bạn thứ nhất.',
      'wp-more-less-then-total': 'Tìm số của bạn thứ hai trước. Sau đó cộng số của cả hai bạn.',
      'wp-unit-then-times': 'Chia đều để tìm một phần trước. Sau đó nhân với số phần mà bài hỏi.',
    };
    const firstKeys = ['askOther', 'askOtherChairs', 'askOtherPacked', 'askUnit', 'askUnitCrate'];
    const wantOf = (
      skill: string,
      p: Record<string, number>,
      storyKey: string,
      key: string,
      done: number | null,
    ): string => {
      const first = key === 'pickExpr' || firstKeys.includes(key);
      switch (skill) {
        case 'wp-divide-then-add':
          return first
            ? `${p.a} : ${p.n}`
            : done !== null
              ? `${p.a} + ${done}`
              : `${p.a} : ${p.n} + ${p.a}`;
        case 'wp-more-less-then-total': {
          const sign = storyKey.startsWith('wpMore') ? '+' : '−';
          return first
            ? `${p.a} ${sign} ${p.d}`
            : done !== null
              ? `${p.a} + ${done}`
              : `${p.a} + (${p.a} ${sign} ${p.d})`;
        }
        case 'wp-unit-then-times':
          return first
            ? `${p.total} : ${p.boxes}`
            : done !== null
              ? `${done} × ${p.m}`
              : `${p.total} : ${p.boxes} × ${p.m}`;
        default:
          return key.startsWith('askMore') ? `${p.big} − ${p.small}` : `${p.big} : ${p.small}`;
      }
    };
    for (const skill of [...Object.keys(plans), 'wp-difference-compare'])
      for (const tier of TIERS)
        for (let seed = 0; seed < 200; seed++) {
          const item = reasoningItemForSkill(skill, mulberry32(seed), tier);
          const steps = playableSteps(item);
          const p = item.story.params as Record<string, number>;
          steps.forEach((step, index) => {
            if (step.kind !== 'number') return;
            const before = steps[index - 1];
            const done = before?.kind === 'number' ? before.answer : null;
            const want = wantOf(skill, p, item.story.key, step.prompt.key, done);
            const hint = reasoningHint(item, 3, index);
            const where = `${skill} t${tier} s${seed} step ${index} ${step.prompt.key}`;
            expect(hint, where).toContain(`Bước này: ${want} = ?`);
            if (skill === 'wp-difference-compare') {
              const plan = step.prompt.key.startsWith('askMore')
                ? 'Hỏi “nhiều hơn bao nhiêu” thì lấy số lớn trừ đi số bé.'
                : 'không làm phép trừ';
              expect(hint, where).toContain(plan);
            } else {
              expect(hint, where).toContain(plans[skill] as string);
            }
          });
        }
    // Rung 2: the bar model for the two-friend problems, equal parts for unit-then-times.
    expect(
      reasoningHint(reasoningItemForSkill('wp-divide-then-add', mulberry32(1), 1), 2, 0),
    ).toContain('sơ đồ đoạn thẳng');
    expect(reasoningHint(reasoningItemForSkill('wp-unit-then-times', mulberry32(1), 1), 2, 0)).toBe(
      'Các phần bằng nhau. Tìm một phần trước, rồi mới tính số phần mà bài hỏi nhé.',
    );
  });

  it('more-less and difference-compare rung 2 uses the neutral bar wording, not "gấp mấy lần"', () => {
    // These stories say "ít hơn/nhiều hơn" and ask "nhiều hơn bao nhiêu" —
    // there is no "gấp" and often no friend, so the times wording misleads.
    for (const skill of ['wp-more-less-then-total', 'wp-difference-compare'])
      for (const tier of TIERS)
        for (let seed = 0; seed < 50; seed++) {
          const item = reasoningItemForSkill(skill, mulberry32(seed), tier);
          const hint = reasoningHint(item, 2, 0);
          const where = `${skill} t${tier} s${seed}: ${hint}`;
          expect(hint, where).toBe(
            'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài.',
          );
          expect(hint, where).not.toContain('Gấp mấy lần');
          expect(hint, where).not.toContain('Mỗi bạn');
        }
  });

  it('the operation in the rung-3 hint works out to the step answer', () => {
    // Independent check: read the operation out of the hint text and work it
    // out, without mirroring how the code picks the operation.
    const wpSkills = [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'wp-times-compare',
      'wp-difference-compare',
    ];
    let checked = 0;
    for (const skill of wpSkills)
      for (const tier of TIERS)
        for (let seed = 0; seed < 200; seed++) {
          const item = reasoningItemForSkill(skill, mulberry32(seed), tier);
          playableSteps(item).forEach((step, index) => {
            if (step.kind !== 'number') return;
            const hint = reasoningHint(item, 3, index);
            const expr = /Bước này: (.+?) = \?/.exec(hint)?.[1];
            const where = `${skill} t${tier} s${seed} step ${index}: ${hint}`;
            expect(expr, where).toBeDefined();
            expect(evalExpr(expr as string), where).toBe(step.answer);
            checked++;
          });
        }
    expect(checked).toBeGreaterThan(0);
  });

  it('times-compare rung 2 has its own bar wording; the two-friend look drops the basket', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 50; seed++) {
        const hint = reasoningHint(
          reasoningItemForSkill('wp-times-compare', mulberry32(seed), tier),
          2,
          0,
        );
        // Tier 3 asks "how many more" first, so step 0 gets the neutral look.
        expect(hint, `t${tier} s${seed}`).toBe(
          tier === 3
            ? 'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài.'
            : 'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài. Đoạn dài gồm mấy đoạn bằng đoạn ngắn?',
        );
      }
    for (const skill of ['wp-times-then-add', 'wp-divide-then-add']) {
      const hint = reasoningHint(reasoningItemForSkill(skill, mulberry32(1), 1), 2, 0);
      expect(hint, skill).toBe(
        'Vẽ sơ đồ đoạn thẳng nhé. Mỗi bạn là một đoạn. Gấp mấy lần thì vẽ bấy nhiêu đoạn bằng nhau.',
      );
      expect(hint, skill).not.toContain('rổ');
    }
  });

  it('times-compare tier 3 rung 2 follows the step: neutral look for "how many more"', () => {
    // Tier 3 asks "how many more" first; the "how many small bars" look would
    // point at the second step's answer, so step 0 gets the neutral look.
    const want = {
      vi: [
        'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài.',
        'Vẽ sơ đồ đoạn thẳng nhé: mỗi số là một đoạn, số lớn thì đoạn dài. Đoạn dài gồm mấy đoạn bằng đoạn ngắn?',
      ],
      en: [
        'Draw a bar model: each number is a bar, and the bigger number gets the longer bar.',
        'Draw a bar model: each number is a bar, and the bigger number gets the longer bar. How many small bars make the big bar?',
      ],
    } as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let checked = 0;
      for (let seed = 0; seed < 200; seed++) {
        const item = reasoningItemForSkill('wp-times-compare', mulberry32(seed), 3);
        const steps = playableSteps(item);
        expect(steps[0]?.prompt.key.startsWith('askMore')).toBe(true);
        expect(steps[1]?.prompt.key.startsWith('askTimes')).toBe(true);
        expect(reasoningHint(item, 2, 0), `${lang} s${seed} step 0`).toBe(want[lang][0]);
        expect(reasoningHint(item, 2, 1), `${lang} s${seed} step 1`).toBe(want[lang][1]);
        checked++;
      }
      expect(checked).toBe(200);
    }
  });
});
