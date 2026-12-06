import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { REASONING_SKILLS, reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import type { PromptRef, ReasoningItem } from './reasoning-types';
import { WP_CONTEXT_KEYS } from './word-problem-contexts';

afterEach(() => setLanguage('vi'));

function prompts(item: ReasoningItem): PromptRef[] {
  const out: PromptRef[] = [item.story];
  for (const s of item.steps) {
    out.push(s.prompt);
    if (s.kind === 'choice' || s.kind === 'multi') out.push(...s.options.map((o) => o.label));
    if (s.kind === 'verdict') out.push(s.statement, ...(s.fix ? [s.fix.prompt] : []));
  }
  return out;
}

describe('reasoning strings', () => {
  it('every prompt of every item renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of REASONING_SKILLS)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 0; seed < 40; seed++)
            for (const p of prompts(reasoningItemForSkill(id, mulberry32(seed), tier))) {
              const text = renderPrompt(p);
              expect(text, `${lang} ${p.key}`).not.toMatch(/[{}]|^reasoning\.|\bi:[a-z]/);
              expect(text.length).toBeGreaterThan(0);
            }
    }
  });

  it('translates item nouns', () => {
    const story = { key: 'divRemFloor', params: { total: 29, per: 4, item: 'i:candy' } };
    expect(renderPrompt(story)).toBe('Có 29 cái kẹo. Mình xếp vào các hộp, mỗi hộp 4 cái kẹo.');
    setLanguage('en');
    expect(renderPrompt(story)).toBe('There are 29 sweets, packed 4 to a box.');
  });

  it('every phase-02 context renders fully in vi and en', () => {
    // A context that never renders (missing key, unfilled placeholder) is a broken
    // prompt a child would see, so each one is drawn and rendered in both languages.
    const wanted: Record<string, readonly string[]> = {
      ...WP_CONTEXT_KEYS,
      'div-rem-ceil': ['divRemCeil', 'divRemCeilCamp', 'divRemCeilCinema'],
      // M1: the second situation of each reasoning form renders fully too.
      'div-rem-floor': ['divRemFloor', 'divRemFloorGroups', 'divRemFloorRope'],
      'pattern-add': ['patternNext', 'patternAddStory'],
      'pattern-sub': ['patternNext', 'patternSubStory'],
      'pattern-skip-count': ['patternNext', 'patternSkipStoryUp', 'patternSkipStoryDown'],
      'expr-order': ['exprValue', 'exprCheck'],
      'expr-brackets': [
        'exprValue',
        'exprBracketsStoryMul',
        'exprBracketsStoryDiv',
        'exprBracketsStorySub',
        'exprBracketsStoryMulSub',
      ],
      'choose-all-correct': ['chooseAll', 'chooseAllWords'],
      'expr-choose-sign': [
        'chooseSign',
        'chooseSignTwo',
        'chooseSignStoryAdd',
        'chooseSignStorySub',
        'chooseSignStoryMul',
        'chooseSignStoryDiv',
        'chooseSignTwoStoryAddAdd',
        'chooseSignTwoStoryAddSub',
        'chooseSignTwoStorySubAdd',
        'chooseSignTwoStorySubSub',
        'chooseSignTwoStoryMulAdd',
        'chooseSignTwoStoryMulSub',
        'chooseSignTwoStoryMulMul',
        'chooseSignTwoStoryMulDiv',
        'chooseSignTwoStoryDivAdd',
        'chooseSignTwoStoryDivSub',
        'chooseSignTwoStoryDivMul',
        'chooseSignTwoStoryDivDiv',
      ],
      'unknown-add-sub': ['unknownEq', 'unknownEqFind'],
      'unknown-mul-div': ['unknownEq', 'unknownEqFind'],
      'unknown-add-sub-wp': [
        'unknownWpAddFirst',
        'unknownWpAddSecond',
        'unknownWpSubSecond',
        'unknownWpSubFirst',
        'unknownWpSubPack',
      ],
      'unknown-mul-div-wp': [
        'unknownWpMulBoxes',
        'unknownWpMulEach',
        'unknownWpDivBoxes',
        'unknownWpDivShare',
        'unknownWpMulSum',
      ],
      'expr-from-story': [
        'exprStoryEat',
        'exprStoryBox',
        'exprStoryShare',
        'exprStoryShareFriends',
      ],
    };
    const samples = new Map<string, ReasoningItem>();
    for (const [id, keys] of Object.entries(wanted))
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 2000 && !keys.every((k) => samples.has(`${id}|${k}`)); seed++) {
          const item = reasoningItemForSkill(id, mulberry32(seed), tier);
          samples.set(`${id}|${item.story.key}`, item);
        }
    for (const [id, keys] of Object.entries(wanted))
      for (const key of keys) {
        const item = samples.get(`${id}|${key}`);
        expect(item, `${id} ${key}`).toBeDefined();
        for (const lang of ['vi', 'en'] as const) {
          setLanguage(lang);
          for (const p of prompts(item as ReasoningItem)) {
            const text = renderPrompt(p);
            expect(text, `${lang} ${p.key}`).not.toMatch(/[{}]|^reasoning\.|\bi:[a-z]/);
            expect(text.length).toBeGreaterThan(0);
          }
        }
      }
  });
});
