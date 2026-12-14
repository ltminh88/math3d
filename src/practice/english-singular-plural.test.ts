import { afterEach, describe, expect, it } from 'vitest';
import { applyEnglishSingularPlural } from '../i18n/english-singular-plural';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { tf } from '../levels/field/field-strings';
import { renderMeasurementPrompt } from '../measurement/measurement-strings';
import { renderNumbersPrompt } from '../numbers/numbers-strings';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';
import { renderPromptFor } from './family-prompt-registry';
import { familyOfSkill, itemForSkill } from './item-for-skill';
import { twa } from './wrong-answer-strings';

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
// Nouns the first lists missed, kept on their own lines so those lists stay
// untouched; boxes is here again because "such" is a between word the first
// scan does not know ("1 such boxes").
const MORE_PLURALS =
  'cars|bags|crates|eggs|grapes|cookies|seeds|coins|stars|pairs|sides|weeks|years|seconds|boxes';
const MORE_SINGULARS =
  'car|bag|crate|egg|grape|cookie|seed|coin|star|pair|side|week|year|second|box';
const BETWEEN_WORDS = 'red|blue|yellow|green|more|fewer|right|equal|such';
const ONE_PLURAL_MORE = new RegExp(
  `(?<![\\d.,/:A-Za-z])(?<![+×−\\-=] )1 (?:(?:${BETWEEN_WORDS}) )?(?:${MORE_PLURALS})\\b`,
  'i',
);
const WRONGLY_REWRITTEN_MORE = new RegExp(
  `[+×−\\-=] 1 (?:(?:${BETWEEN_WORDS}) )?(?:${MORE_SINGULARS})\\b`,
  'i',
);

afterEach(() => setLanguage('vi'));

describe('english singular and plural in word problems', () => {
  it('writes the balance, full-car and ten-thousands counts correctly at the source', () => {
    setLanguage('en');
    for (const [item, plural] of [
      ['i:shareCandy', 'sweets'],
      ['i:shareGrape', 'grapes'],
      ['i:shareCookie', 'cookies'],
      ['i:shareEgg', 'eggs'],
    ] as const)
      expect(renderMeasurementPrompt({ key: 'balanceShare', params: { count: 2, item } })).toBe(
        `The balance is level: 2 ${plural} of equal weight on one side, weights on the other.`,
      );
    expect(twa('remCeilNeedRoundedDown', { q: 1, r: 1 })).toBe(
      'You found 1 car completely full, and 1 child is still left, so one more car is needed.',
    );
    expect(twa('remCeilNeedRoundedDown', { q: 2, r: 3 })).toBe(
      'You found 2 cars completely full, and 3 children are still left, so one more car is needed.',
    );
    expect(
      renderNumbersPrompt({ key: 'matchParts5', params: { a: 1, b: 1, c: 1, d: 1, e: 1 } }),
    ).toBe(
      'The number has 1 in the ten thousands place, 1 in the thousands place, 1 in the hundreds place, 1 in the tens place and 1 in the ones place. Write it.',
    );
    expect(
      renderNumbersPrompt({ key: 'matchParts5', params: { a: 2, b: 2, c: 2, d: 2, e: 2 } }),
    ).toBe(
      'The number has 2 in the ten thousands place, 2 in the thousands place, 2 in the hundreds place, 2 in the tens place and 2 in the ones place. Write it.',
    );
  });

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

  // The scan below cannot prove these nouns are in the renderer's table:
  // 250 seeds may never put a count of 1 in front of them. Call the renderer
  // directly for each one, so dropping a noun from the table turns this red.
  it('uses the singular for every remaining noun when called directly', () => {
    const pairs: Array<[string, string]> = [
      ['cars', 'car'],
      ['bags', 'bag'],
      ['crates', 'crate'],
      ['eggs', 'egg'],
      ['grapes', 'grape'],
      ['cookies', 'cookie'],
      ['seeds', 'seed'],
      ['coins', 'coin'],
      ['stars', 'star'],
      ['pairs', 'pair'],
      ['sides', 'side'],
      ['weeks', 'week'],
      ['years', 'year'],
      ['seconds', 'second'],
      ['boxes', 'box'],
      ['windows', 'window'],
      ['floors', 'floor'],
      ['items', 'item'],
      ['spoonfuls', 'spoonful'],
      ['degrees', 'degree'],
      ['millilitres', 'millilitre'],
      ['tries', 'try'],
    ];
    for (const [plural, singular] of pairs) {
      expect(applyEnglishSingularPlural(`has 1 ${plural}`)).toBe(`has 1 ${singular}`);
      expect(applyEnglishSingularPlural(`has 2 ${plural}`)).toBe(`has 2 ${plural}`);
    }
  });

  it('never renders 1 with the remaining plurals either', () => {
    setLanguage('en');
    const bad: string[] = [];
    for (const skill of SKILL_CATALOG.filter((s) => s.family !== 'english')) {
      const render = renderPromptFor(familyOfSkill(skill.id));
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 250; seed++)
          for (const prompt of prompts(itemForSkill(skill.id, mulberry32(seed), tier))) {
            const text = render(prompt);
            if (ONE_PLURAL_MORE.test(text) || WRONGLY_REWRITTEN_MORE.test(text))
              bad.push(`${skill.id}: ${text}`);
          }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  }, 60000);

  it('uses the singular after a sentence colon in real strings', () => {
    setLanguage('en');
    expect(twa('moneyTotalFallback', { count: 1 })).toBe(
      'Work out the total: 1 item times the price of each one.',
    );
    expect(twa('moneyTotalFallback', { count: 2 })).toBe(
      'Work out the total: 2 items times the price of each one.',
    );
    expect(tf('rotated', { rows: 1, cols: 5 })).toBe('Plot turned: 1 row of 5');
    expect(tf('rotated', { rows: 2, cols: 5 })).toBe('Plot turned: 2 rows of 5');
  });
});
