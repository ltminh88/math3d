// Sweep: no expression span may start or end in the middle of a number.
// A grouped number ("4 345" with a narrow no-break space) or a missing-digit
// number ("2??7") cut by a span boundary leaves its head on the line above
// when the span drops whole to the next line. Every maths skill, both
// languages, every prompt the step card can show: the character right before
// and right after each expression span is never a digit, "?" or U+202F.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { SKILL_CATALOG } from '../../learning/skill-catalog';
import type { SkillTier } from '../../learning/skill-tiers';
import { renderPromptFor } from '../../practice/family-prompt-registry';
import { familyOfSkill, itemForSkill } from '../../practice/item-for-skill';
import type { PromptRef, ReasoningItem, ReasoningStep } from '../../reasoning/reasoning-types';
import { splitExpressions } from './expression-spans';

afterEach(() => setLanguage('vi'));

/** Every prompt a rendered item shows: story, each step, option labels, verdict fix. */
function promptsOf(item: ReasoningItem): PromptRef[] {
  const out: PromptRef[] = [item.story];
  for (const step of item.steps) out.push(...promptsOfStep(step));
  return out;
}

function promptsOfStep(step: ReasoningStep): PromptRef[] {
  if (step.kind === 'number') return [step.prompt];
  if (step.kind === 'choice' || step.kind === 'multi')
    return [step.prompt, ...step.options.map((o) => o.label)];
  if (step.kind === 'set-clock') return [step.prompt];
  if (step.kind === 'build-syllable') return [step.prompt];
  if (step.kind === 'order') return [step.prompt, ...step.tiles];
  if (step.kind === 'match') return [step.prompt, ...step.left, ...step.right.map((o) => o.label)];
  return [step.prompt, step.statement, ...(step.fix ? [step.fix.prompt] : [])];
}

const NUMBER_CHAR = /[\d?\u202F]/;

describe('expression spans never cut a number in two', () => {
  it('sweeps every maths skill in both languages', () => {
    const violations: string[] = [];
    let skills = 0;
    let spans = 0;
    for (const entry of SKILL_CATALOG) {
      if (entry.family === 'english') continue;
      let covered = false;
      for (const tier of [1, 2, 3] as SkillTier[]) {
        for (let seed = 1; seed <= 30; seed++) {
          let item: ReasoningItem;
          try {
            item = itemForSkill(entry.id, mulberry32(seed), tier);
          } catch {
            continue; // No generator yet.
          }
          covered = true;
          const render = renderPromptFor(familyOfSkill(entry.id));
          for (const lang of ['vi', 'en'] as const) {
            setLanguage(lang);
            for (const prompt of promptsOf(item)) {
              const text = render(prompt);
              let at = 0;
              for (const part of splitExpressions(text)) {
                const start = at;
                at += part.text.length;
                if (!part.expr) continue;
                spans++;
                const before = text[start - 1] ?? '';
                const after = text[at] ?? '';
                if (NUMBER_CHAR.test(before) || NUMBER_CHAR.test(after))
                  violations.push(
                    `${entry.id} t${tier} seed${seed} ${lang}: "${text}" span "${part.text}"`,
                  );
              }
            }
          }
          setLanguage('vi');
        }
      }
      if (covered) skills++;
    }
    expect(skills).toBeGreaterThan(100);
    expect(spans).toBeGreaterThan(10_000);
    expect(violations.slice(0, 20), `${violations.length} cut numbers`).toEqual([]);
  });
});
