// M7 sample dump (recipe step 9): for each of the 8 M7 skills, one old-shape and
// three new-shape questions per tier, rendered in Vietnamese with the answer and
// the rung 2–3 hints of the first step. The test checks every row renders (no raw
// key, no "{" left); with M7_SAMPLE_OUT=<path> it also writes the Markdown table:
//   M7_SAMPLE_OUT=plans/…/reports/m7-sample-dump.md npx vitest run tools/practice/m7-sample-dump.test.ts
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { renderArithmeticPrompt } from '../../src/arithmetic/arithmetic-strings';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { reasoningHint } from '../../src/levels/shared/reasoning-round-hints';
import type { PracticeItem } from '../../src/practice/practice-scene';
import type { PromptRef, ReasoningStep } from '../../src/reasoning/reasoning-types';
import { drawSkillItem } from './pool-counting';

const OLD_KEYS: Readonly<Record<string, readonly string[]>> = {
  'add-sub-mental-round': ['mentalCalc', 'mentalMissing'],
  'add-sub-1000-chain': ['chainCalc'],
  'add-missing-digit': ['missingDigit'],
  'add-sub-number-line': ['numberLineJumps'],
  'add-sub-match': ['matchAddSub'],
  'mul-chain-operators': ['chainCalc'],
  'mul-div-zero-one': ['zeroOneCalc', 'errorMul', 'errorDiv', 'zeroOneMissing'],
  'table-facts-compare': [
    'tableCompare',
    'filterThresholdStory',
    'factorPairStory',
    'gridReadStory',
  ],
};

const TIERS: readonly SkillTier[] = [1, 2, 3];
const r = (ref: PromptRef): string => renderArithmeticPrompt(ref);

function answerOf(step: ReasoningStep): string {
  if (step.kind === 'number') return String(step.answer);
  if (step.kind === 'choice')
    return step.options
      .filter((o) => o.correct)
      .map((o) => r(o.label))
      .join(', ');
  if (step.kind === 'verdict')
    return step.answer ? 'Đúng' : `Sai → ${step.fix ? step.fix.answer : ''}`;
  if (step.kind === 'match')
    return step.left
      .map((l, i) => `${r(l)} → ${r(step.right[step.pairs[i] as number]?.label as PromptRef)}`)
      .join('; ');
  return '?';
}

function wrongOf(step: ReasoningStep): string {
  if (step.kind === 'choice')
    return step.options
      .filter((o) => !o.correct)
      .map((o) => r(o.label))
      .join(', ');
  if (step.kind === 'verdict') return step.answer ? '' : `(lời bạn: ${r(step.statement)})`;
  return '';
}

function row(item: PracticeItem, n: number, isNew: boolean): string {
  const steps = item.steps as ReasoningStep[];
  const text = [
    r(item.story),
    ...steps.map((s) => (s.kind === 'verdict' ? `${r(s.prompt)} ${r(s.statement)}` : r(s.prompt))),
  ].join(' ');
  const answer = steps.map(answerOf).join(' | ');
  const hints = `${reasoningHint(item, 2, 0)} / ${reasoningHint(item, 3, 0)}`;
  return `| ${n} | ${item.tier} | ${isNew ? 'mới' : 'cũ'} | ${text} | ${answer} | ${steps.map(wrongOf).join(' ')} | ${hints} |`;
}

function sample(id: string): string[] {
  const out: string[] = [];
  let n = 0;
  for (const tier of TIERS) {
    const rng = mulberry32(20261207 + tier);
    let old = 0;
    let fresh = 0;
    for (let t = 0; t < 400 && (old < 1 || fresh < 3); t++) {
      const item = drawSkillItem(id, tier, rng);
      const isNew = !OLD_KEYS[id]?.includes(item.story.key);
      if (isNew ? fresh >= 3 : old >= 1) continue;
      if (isNew) fresh++;
      else old++;
      out.push(row(item, ++n, isNew));
    }
  }
  return out;
}

it('renders 4 sample questions per tier for every M7 skill', () => {
  setLanguage('vi');
  const lines = ['# M7 — bảng mẫu (mỗi bậc: 1 câu tình huống cũ + 3 câu tình huống mới)', ''];
  for (const id of Object.keys(OLD_KEYS)) {
    const rows = sample(id);
    expect(rows, id).toHaveLength(12);
    for (const line of rows) expect(line, id).not.toMatch(/\{|\b[a-z]+[A-Z]\w*\b/);
    lines.push(
      `## ${id}`,
      '',
      '| # | Bậc | Tình huống | Câu hỏi | Đáp án | Lựa chọn sai | Gợi ý bậc 2 / 3 |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      ...rows,
      '',
    );
  }
  const path = process.env.M7_SAMPLE_OUT;
  if (path) writeFileSync(path, lines.join('\n'));
}, 60000);
