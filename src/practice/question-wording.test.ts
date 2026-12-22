// Question wording guards: the rendered text a child reads must agree with
// the answer the machine checks (missing digits, mixed units, language).
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { ReasoningItem, ReasoningStep } from '../reasoning/reasoning-types';
import { renderPromptFor } from './family-prompt-registry';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const TIERS = [1, 2, 3] as SkillTier[];
const NAMES = [
  'Bình',
  'Hùng',
  'Tuấn',
  'Đức',
  'Ngọc',
  'Hà',
  'Quân',
  'Hà Nội',
  'Lào Cai',
  'Huế',
  'Đà Lạt',
  'Cần Thơ',
];

function* draws(families?: readonly string[], seeds = 60) {
  for (const { id, family } of SKILL_CATALOG) {
    if (family === 'english') continue;
    if (families && !families.includes(family)) continue;
    const render = renderPromptFor(family);
    for (const tier of TIERS)
      for (let seed = 1; seed <= seeds; seed++) {
        const item = itemForSkill(id, mulberry32(seed * 7919 + tier), tier) as ReasoningItem;
        yield { id, family, tier, seed, item, render };
      }
  }
}

// Reading a number's Vietnamese name is the skill itself in these two keys.
const VI_READING_KEYS = new Set(['wordsText', 'readWords']);

function textsOf(item: ReasoningItem, render: (p: never) => string): string[] {
  const out = VI_READING_KEYS.has(item.story.key) ? [] : [render(item.story as never)];
  for (const step of playableSteps(item)) {
    if (!VI_READING_KEYS.has(step.prompt.key)) out.push(render(step.prompt as never));
    if (step.kind === 'choice')
      for (const o of step.options)
        if (!VI_READING_KEYS.has(o.label.key)) out.push(render(o.label as never));
  }
  return out;
}

function answerOf(step: ReasoningStep): string {
  if (step.kind === 'choice') return step.options.find((o) => o.correct)?.id ?? '';
  return String((step as { answer?: unknown }).answer ?? '');
}

describe('missing-digit equations render every digit', () => {
  it('filling ? with the answer makes the shown equation true', () => {
    setLanguage('vi');
    const bad: string[] = [];
    let checked = 0;
    for (const { id, tier, seed, item, render } of draws(['arithmetic', 'number'], 120)) {
      const steps = playableSteps(item);
      const shown = [render(item.story), ...steps.map((s) => render(s.prompt))].join(' ');
      // Every raw token holding a ? keeps all its places on screen (a lost
      // leading 0 shrinks "?0993" to "?993").
      const rawTokens = Object.values(item.story.params ?? {})
        .filter((v): v is string => typeof v === 'string' && v.includes('?'))
        .flatMap((v) => v.split(/[^\d?]+/).filter((t) => t.includes('?') && /\d/.test(t)));
      if (rawTokens.length > 0) {
        const shownTokens = shown
          .replace(/\u202F/g, '')
          .split(/[^\d?]+/)
          .filter((t) => t.includes('?') && /\d/.test(t));
        const shownLengths = shownTokens.map((t) => t.length).sort((a, b) => a - b);
        const shrunk = rawTokens.some((t) => {
          const i = shownLengths.findIndex((n) => n >= t.length);
          if (i < 0) return true;
          shownLengths.splice(i, 1);
          return false;
        });
        if (shrunk)
          bad.push(`${id} t${tier} s${seed}: places lost "${rawTokens.join(' ')}" -> "${shown}"`);
      }
      const eq = shown.match(
        /[\d?][\d?\u202F ]*\s*[+\-−×:]\s*[\d?][\d?\u202F ]*=\s*[\d?][\d?\u202F ]*/,
      );
      if (eq?.[0].split('?').length !== 2) continue;
      const digits = steps.map(answerOf).filter((a) => /^\d$/.test(a));
      if (digits.length === 0) continue;
      checked++;
      let filled = eq[0];
      for (const d of digits) filled = filled.replace('?', d);
      if (filled.includes('?')) continue;
      const m = filled.replace(/[\u202F ]/g, '').match(/^(\d+)([+\-−×:])(\d+)=(\d+)$/);
      if (!m) {
        bad.push(`${id} t${tier} s${seed}: unparsable "${eq[0]}" -> "${filled}"`);
        continue;
      }
      const [, a, op, b, c] = m as unknown as [string, string, string, string, string];
      const [x, y, z] = [Number(a), Number(b), Number(c)];
      const value = op === '+' ? x + y : op === '×' ? x * y : op === ':' ? x / y : x - y;
      if (value !== z) bad.push(`${id} t${tier} s${seed}: "${eq[0]}" -> "${filled}"`);
    }
    expect(checked).toBeGreaterThan(100);
    expect(bad.slice(0, 10)).toEqual([]);
  });
});

describe('mixed-unit length options', () => {
  it('no wrong option equals the answer, and every option is a written form', () => {
    setLanguage('vi');
    const mm: Record<string, number> = { mm: 1, cm: 10, dm: 100, m: 1000 };
    const bad: string[] = [];
    let checked = 0;
    for (const { tier, seed, item, render } of draws(['measurement'], 200)) {
      if (item.skillId !== 'meas-len-mixed') continue;
      for (const step of playableSteps(item)) {
        if (step.kind !== 'choice') continue;
        const parsed = step.options.map((o) => {
          const text = render(o.label);
          const m = text.match(/^(\d+) (mm|cm|dm|m) (\d+) (mm|cm|dm|m)$/);
          return m
            ? {
                text,
                big: Number(m[1]),
                small: Number(m[3]),
                value:
                  Number(m[1]) * (mm[m[2] as string] ?? 0) +
                  Number(m[3]) * (mm[m[4] as string] ?? 0),
                correct: o.correct,
              }
            : null;
        });
        if (parsed.some((p) => p === null)) continue;
        checked++;
        const answer = parsed.find((p) => p?.correct);
        const texts = parsed.map((p) => p?.text);
        for (const p of parsed) {
          if (!p) continue;
          const [, bigUnit, , smallUnit] = p.text.split(' ') as string[];
          const step = (mm[bigUnit as string] ?? 0) / (mm[smallUnit as string] ?? 1);
          if (p.big < 1 || p.small < 1) bad.push(`t${tier} s${seed}: zero part "${p.text}"`);
          if (p.small >= step) bad.push(`t${tier} s${seed}: small part too big "${p.text}"`);
          if ((bigUnit === 'dm' || bigUnit === 'cm') && p.big >= 10)
            bad.push(`t${tier} s${seed}: big part too big "${p.text}"`);
          if (!p.correct && answer && p.value === answer.value)
            bad.push(`t${tier} s${seed}: wrong option equals answer "${p.text}"`);
        }
        // Meaningful wrong ideas: swapped parts at factor 10, tens at m/cm.
        if (answer) {
          const [, bigUnit, , smallUnit] = answer.text.split(' ') as string[];
          const step = (mm[bigUnit as string] ?? 0) / (mm[smallUnit as string] ?? 1);
          if (step === 10 && answer.big !== answer.small) {
            const swapped = `${answer.small} ${bigUnit} ${answer.big} ${smallUnit}`;
            if (!texts.includes(swapped))
              bad.push(`t${tier} s${seed}: no swapped option for "${answer.text}"`);
          }
          if (bigUnit === 'm' && smallUnit === 'cm') {
            const tens = `1 m ${answer.small * 10} cm`;
            if (!texts.includes(tens))
              bad.push(`t${tier} s${seed}: no tens option for "${answer.text}"`);
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
    expect(bad.slice(0, 10)).toEqual([]);
  });
});

describe('english wording carries no vietnamese', () => {
  it('no diacritics outside child names in any math skill', () => {
    setLanguage('en');
    const bad: string[] = [];
    for (const { id, tier, seed, item, render } of draws(undefined, 40)) {
      for (const text of textsOf(item, render as never)) {
        let stripped = text;
        for (const name of [...NAMES].sort((a, b) => b.length - a.length))
          stripped = stripped.split(name).join('');
        if (/[àáâãèéêìíòóôõùúýăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(stripped))
          bad.push(`${id} t${tier} s${seed}: "${text}"`);
      }
    }
    setLanguage('vi');
    expect([...new Set(bad)].slice(0, 10)).toEqual([]);
  });

  it('times smaller names the starting number first', () => {
    setLanguage('en');
    const bad: string[] = [];
    let checked = 0;
    for (const { tier, seed, item, render } of draws(
      ['word-problem', 'arithmetic', 'number'],
      80,
    )) {
      const text = render(item.story);
      if (/^Make \d+ \d+ times/.test(text)) bad.push(`t${tier} s${seed}: "${text}"`);
      if (text.includes('times smaller') || text.includes('times as big')) checked++;
    }
    setLanguage('vi');
    expect(checked).toBeGreaterThan(0);
    expect(bad.slice(0, 5)).toEqual([]);
  });
});

describe('two-step word problems state the goal first', () => {
  it('pickExpr repeats the final question before asking for the calculation', () => {
    const skills = [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'wp-times-then-sub',
      'wp-divide-then-sub',
    ];
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const bad: string[] = [];
      let checked = 0;
      for (const { id, seed, item, render } of draws(['word-problem'], 40)) {
        if (!skills.includes(id)) continue;
        const steps = playableSteps(item);
        const pick = steps.find((s) => s.prompt.key === 'pickExpr');
        if (!pick) continue;
        checked++;
        const rawGoal = render(steps[steps.length - 1]?.prompt as never)
          .replace(/^Vậy /, 'Hỏi ')
          .replace(/^So /, '');
        const goal = rawGoal[0]?.toUpperCase() + rawGoal.slice(1);
        const shown = render(pick.prompt as never);
        if (!shown.startsWith(goal)) bad.push(`${id} s${seed}: "${shown}" goal "${goal}"`);
      }
      expect(checked).toBeGreaterThan(20);
      expect(bad.slice(0, 5)).toEqual([]);
    }
    setLanguage('vi');
  });
});

describe('the contrast second question starts again', () => {
  it('first question plain, second says from the same number, both orders', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const bad: string[] = [];
      const firstKeys = new Set<string>();
      let checked = 0;
      for (const { id, seed, item, render } of draws(['word-problem'], 120)) {
        if (id !== 'times-more-vs-times' || item.story.key !== 'contrastStart') continue;
        const steps = playableSteps(item);
        if (steps.length !== 2) continue;
        checked++;
        firstKeys.add(steps[0]?.prompt.key ?? '');
        const [first, second] = steps.map((step) => render(step.prompt));
        const again = lang === 'vi' ? 'Cũng từ số' : 'Starting again from';
        if (first?.includes(again)) bad.push(`s${seed}: first says again "${first}"`);
        if (!second?.includes(again)) bad.push(`s${seed}: second plain "${second}"`);
      }
      expect(checked).toBeGreaterThan(50);
      expect(firstKeys.size).toBeGreaterThan(2);
      expect(bad.slice(0, 5)).toEqual([]);
    }
    setLanguage('vi');
  });
});

describe('mixed-unit wrong ideas explain themselves', () => {
  it('each new bug gets its own sentence, without the answer', () => {
    const cases = [
      {
        bug: 'mixed-swap-parts',
        key: 'lenMixedSwapParts',
        wrong: { a: 5, ua: 'cm', b: 3, ub: 'mm' },
        right: { a: 3, ua: 'cm', b: 5, ub: 'mm' },
        answer: '3 cm 5 mm',
        vi: 'Bạn viết ngược hai phần rồi. Cứ 10 đơn vị nhỏ thì được 1 đơn vị lớn, bạn đếm xem có mấy chục trước nhé.',
        en: 'You swapped the two parts. 10 small units make 1 big unit: count the tens first.',
      },
      {
        bug: 'mixed-place-value',
        key: 'lenMixedPlaceValue',
        wrong: { a: 1, ua: 'm', b: 70, ub: 'cm' },
        right: { a: 1, ua: 'm', b: 7, ub: 'cm' },
        answer: '1 m 7 cm',
        vi: 'Phần lớn đúng rồi. Bạn đọc lại phần còn lẻ: chữ số cuối là số đơn vị, không phải số chục nhé.',
        en: 'The big part is right. Read the rest again: the last digit is ones, not tens.',
      },
    ] as const;
    for (const c of cases) {
      const out = explainWrongAnswer({
        skillId: 'meas-len-mixed',
        tier: 2,
        item: {
          skillId: 'meas-len-mixed',
          tier: 2,
          story: { key: 'lenMixedFromSingle', params: { n: 35, from: 'mm', to: 'cm', to2: 'mm' } },
          steps: [
            {
              kind: 'choice',
              prompt: { key: 'lenPickMixed' },
              options: [
                {
                  id: 'w',
                  label: { key: 'lenMixed', params: c.wrong },
                  correct: false,
                  misconception: c.bug,
                },
                { id: 'r', label: { key: 'lenMixed', params: c.right }, correct: true },
              ],
            },
          ],
          work: [],
        } as PracticeItem,
        stepIndex: 0,
        answer: 'w',
        missNumber: 1,
      });
      expect(out).toEqual({ key: c.key });
      setLanguage('vi');
      expect(twa(c.key)).toBe(c.vi);
      expect(twa(c.key)).not.toContain(c.answer);
      setLanguage('en');
      expect(twa(c.key)).toBe(c.en);
      expect(twa(c.key)).not.toContain(c.answer);
    }
    setLanguage('vi');
  });
});
