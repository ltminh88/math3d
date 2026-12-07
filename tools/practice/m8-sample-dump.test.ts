// M8 sample table for the PR and the reviewer: per skill and tier, two items of
// today's shape and three of the new one, rendered in Vietnamese with the answer
// and hint rungs 2-3. Runs only with M8_DUMP=1:
//   M8_DUMP=1 npx vitest run tools/practice/m8-sample-dump.test.ts
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { arithmeticItemForSkill } from '../../src/arithmetic/arithmetic-item-for-skill';
import { renderArithmeticPrompt } from '../../src/arithmetic/arithmetic-strings';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { reasoningHint } from '../../src/levels/shared/reasoning-round-hints';
import type { PracticeItem } from '../../src/practice/practice-scene';
import type { ReasoningStep } from '../../src/reasoning/reasoning-types';

const OUT =
  process.env.M8_DUMP_OUT ??
  'plans/261206-1000-question-bank-plus-50-percent/reports/m8-arithmetic-b-samples.md';
const NEW_KEYS = new Set(['checkFindDividend', 'divDigitsFirst', 'divRemPick', 'reduceTimesOp']);
const SKILLS = [
  'mul-3d-1d',
  'mul-4d-1d',
  'mul-5d-1d',
  'div-3d-1d',
  'div-4d-1d',
  'div-5d-1d',
  'div-2d-1d-remainder',
  'div-3d-1d-remainder',
  'div-4d-1d-remainder',
  'div-5d-1d-remainder',
  'div-reduce-times',
];

function stepText(step: ReasoningStep): string {
  const prompt = renderArithmeticPrompt(step.prompt);
  if (step.kind === 'number') return `${prompt} → **${step.answer}**`;
  if (step.kind !== 'choice') return `${prompt} (${step.kind})`;
  const options = step.options.map((o) => {
    const label = renderArithmeticPrompt(o.label);
    return o.correct ? `**${label}**` : label;
  });
  return `${prompt} [${options.join(' · ')}]`;
}

function row(item: PracticeItem): string {
  const steps = item.steps.map(stepText).join(' / ');
  const hints = `${reasoningHint(item, 2, 0)} ‖ ${reasoningHint(item, 3, 0)}`;
  const shape = NEW_KEYS.has(item.story.key) ? 'mới' : 'cũ';
  return `| ${shape} | ${renderArithmeticPrompt(item.story)} | ${steps} | ${hints} |`;
}

describe.skipIf(!process.env.M8_DUMP)('M8 sample dump', () => {
  it('writes the sample table', () => {
    setLanguage('vi');
    const lines = ['# M8 — bảng mẫu (tiếng Việt)', ''];
    for (const id of SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[]) {
        const old: PracticeItem[] = [];
        const fresh: PracticeItem[] = [];
        for (let seed = 1; seed < 400 && (old.length < 2 || fresh.length < 3); seed++) {
          const item = arithmeticItemForSkill(id, mulberry32(seed * 7919), tier);
          const bucket = NEW_KEYS.has(item.story.key) ? fresh : old;
          if (bucket.length < (bucket === old ? 2 : 3)) bucket.push(item);
        }
        lines.push(
          `## ${id} — bậc ${tier}`,
          '',
          '| Dạng | Đề | Bước (đáp án in đậm) | Gợi ý bậc 2 ‖ bậc 3 |',
          '|---|---|---|---|',
        );
        lines.push(...[...old, ...fresh].map(row), '');
      }
    writeFileSync(OUT, `${lines.join('\n')}\n`);
    expect(lines.length).toBeGreaterThan(SKILLS.length * 3);
  });
});
