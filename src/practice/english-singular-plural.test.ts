import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';
import { renderPromptFor } from './family-prompt-registry';
import { familyOfSkill, itemForSkill } from './item-for-skill';

function prompts(item: ReasoningItem): PromptRef[] {
  const out: PromptRef[] = [item.story];
  for (const s of item.steps) {
    out.push(s.prompt);
    if (s.kind === 'choice' || s.kind === 'multi') out.push(...s.options.map((o) => o.label));
    if (s.kind === 'verdict') out.push(s.statement, ...(s.fix ? [s.fix.prompt] : []));
    if (s.kind === 'order') out.push(...s.tiles);
    if (s.kind === 'match') out.push(...s.left, ...s.right.map((o) => o.label));
  }
  return out;
}

// Hand-written noun lists for this scan, kept apart from the renderer's own
// table so a noun missing there still shows up here.
// Plural nouns a plain count of 1 must never stand in front of, with any
// adjective or comparison word the templates put between count and noun.
// An addend ("400 + 20 + 1 books") is not a plain count and stays plural.
const PLURALS =
  'ones|tens|hundreds|thousands|sweets|dots|mangoes|cakes|bananas|apples|oranges|minutes|books|notebooks|marbles|crayons|pencils|boxes|erasers|groups|balls|flowers|days|months|pieces|hours|angles|chairs|rows|squares|children|friends|parts|pages|chickens|cups|cards|lots|batches|triangles|rectangles|circles|bottles|vases|students|sheets|plates|storybooks|pens|people|turns|digits|cats|dogs|dolls|ducks|cows|pigs|stones|labels|marks|seats';
const ONE_PLURAL = new RegExp(
  `(?<![\\d.,/:A-Za-z])(?<![+×−\\-=] )1 (?:(?:red|blue|yellow|green|more|fewer|right|equal) )?(?:${PLURALS})\\b`,
  'i',
);
// The other direction: strings the renderer must never produce by rewriting
// a correct one — a pluralised ruler mark, a singular after an operator, or
// a singular verb in front of a number larger than one.
const SINGULARS =
  'one|ten|hundred|thousand|sweet|dot|mango|cake|banana|apple|orange|minute|book|notebook|marble|crayon|pencil|box|eraser|group|ball|flower|day|month|piece|hour|angle|chair|row|square|child|friend|part|page|chicken|cup|card|lot|batch|triangle|rectangle|circle|bottle|vase|student|sheet|plate|storybook|pen|person|turn|digit|cat|dog|doll|duck|cow|pig|stone|label|mark|seat';
const WRONGLY_REWRITTEN = new RegExp(
  `\\b0 marks\\b|[+×−\\-=] 1 (?:(?:red|blue|yellow|green|more|fewer|right|equal) )?(?:${SINGULARS})\\b|\\bthere is 1(?:[.,]\\d| \\d{3}\\b)|\\bis there 1(?:[.,]\\d| \\d{3}\\b)`,
  'i',
);
const THERE_ARE_ONE = /\bthere are 1(?![.,]?\d| \d{3}\b)/i;

afterEach(() => setLanguage('vi'));

describe('english singular and plural in word problems', () => {
  it('never renders 1 with a plural, and never rewrites a correct string', () => {
    setLanguage('en');
    const bad: string[] = [];
    for (const skill of SKILL_CATALOG.filter((s) => s.family !== 'english')) {
      const render = renderPromptFor(familyOfSkill(skill.id));
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 250; seed++)
          for (const prompt of prompts(itemForSkill(skill.id, mulberry32(seed), tier))) {
            const text = render(prompt);
            if (ONE_PLURAL.test(text) || WRONGLY_REWRITTEN.test(text) || THERE_ARE_ONE.test(text))
              bad.push(`${skill.id}: ${text}`);
          }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  }, 60000);
});
