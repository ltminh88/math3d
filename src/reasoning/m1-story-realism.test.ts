// Blocking realism test for the M1 reasoning stories (R322): with 8 forms ×
// 3 tiers × 2000 seeds, render every story in Vietnamese and check:
// (a) a named child's own things are at most 40 (shop/class/library things may
// be more — those forms have no named owner, so the check does not apply);
// (b) the giver is never the receiver; (c) a "whole group" count matches any
// friend count mentioned earlier in the same story; (d) no story ends with
// "còn lại 0". Only story items are checked (bare items have no story text).
// R323 adds: the brackets MulSub TOTAL c*(a+b) is the child's own (at most
// 40); the DivMul story shares into boxes first, then buys more (no friends
// at all); a two-blank Mul story opens with at most 10 boxes.
// Scope notes: div-rem has no named owner ("Có … Mình xếp…"); pattern-skip
// terms are running counts, not things a child owns; expr-order and
// choose-all worded statements have no named owner; the brackets Mul story
// has no owner either. This test also guards M2–M5.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { termsOf } from './m1-test-helpers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import type { PromptRef, ReasoningItem } from './reasoning-types';

const FORMS = [
  'div-rem-floor',
  'pattern-add',
  'pattern-sub',
  'pattern-skip-count',
  'expr-order',
  'expr-brackets',
  'choose-all-correct',
  'expr-choose-sign',
  // R328 B2: the expr-from-story bag/box stories (exprStoryEat/Box) — not an
  // M1 form, but its animal-in-a-bag case is the reviewer's B2 example.
  'expr-from-story',
] as const;
const TIERS: SkillTier[] = [1, 2, 3];
const SEEDS = 2000;

const OPS = ['Add', 'Sub', 'Mul', 'Div'] as const;
const TWO_KEYS = OPS.flatMap((a) => OPS.map((b) => `chooseSignTwoStory${a}${b}`));
const STORY_KEYS: Record<string, readonly string[]> = {
  'div-rem-floor': ['divRemFloor', 'divRemFloorGroups', 'divRemFloorRope'],
  'pattern-add': ['patternAddStory'],
  'pattern-sub': ['patternSubStory'],
  'pattern-skip-count': ['patternSkipStoryUp', 'patternSkipStoryDown'],
  'expr-order': ['exprCheck'],
  'expr-brackets': [
    'exprBracketsStoryMul',
    'exprBracketsStoryDiv',
    'exprBracketsStorySub',
    'exprBracketsStoryMulSub',
  ],
  'choose-all-correct': ['chooseAllWords'],
  'expr-choose-sign': [
    'chooseSignStoryAdd',
    'chooseSignStorySub',
    'chooseSignStoryMul',
    'chooseSignStoryDiv',
    ...TWO_KEYS,
  ],
  'expr-from-story': ['exprStoryEat', 'exprStoryBox', 'exprStoryShare', 'exprStoryShareFriends'],
};

type P = Record<string, string | number>;
const params = (item: ReasoningItem): P => (item.story.params ?? {}) as P;
const num = (item: ReasoningItem, key: string): number => Number(params(item)[key]);
const answerOf = (item: ReasoningItem): number | undefined =>
  item.steps.find((s) => s.kind === 'number')?.answer;

/** Every rendered prompt of an item (story, steps, options, verdicts). */
function allPrompts(item: ReasoningItem): PromptRef[] {
  const out: PromptRef[] = [item.story];
  for (const s of item.steps) {
    out.push(s.prompt);
    if (s.kind === 'choice' || s.kind === 'multi') out.push(...s.options.map((o) => o.label));
    if (s.kind === 'verdict') out.push(s.statement, ...(s.fix ? [s.fix.prompt] : []));
  }
  return out;
}

function checkStory(skillId: string, item: ReasoningItem, text: string): void {
  const key = item.story.key;
  const where = `${skillId} ${key}`;
  // (d) No story ends with "còn lại 0" — checked on the story here, and on
  // every rendered prompt by the caller.
  expect(text, where).not.toMatch(/còn lại 0/);
  // (c) A "whole group" count must match any friend count said earlier in
  // the same story (R322 B1: "cho 4 bạn … Cả nhóm có 6 bạn").
  const whole = text.match(/Cả nhóm có (\d+) bạn/);
  if (whole) {
    const before = text.slice(0, text.indexOf('Cả nhóm'));
    for (const m of before.matchAll(/(\d+) bạn/g))
      expect(Number(m[1]), where).toBe(Number(whole[1]));
  }
  // (b) The giver is never the receiver.
  if (skillId === 'expr-brackets') {
    expect(String(params(item).who), where).not.toBe('Bình');
    if (key === 'exprBracketsStorySub' || key === 'exprBracketsStoryMulSub')
      expect(text, where).not.toMatch(/Bạn Bình[^.]*cho Bình/);
  }
  if (key === 'chooseSignStoryAdd' || key === 'chooseSignStorySub')
    expect(String(params(item).who1), where).not.toBe(String(params(item).who2));
  // R328 B2: bags and boxes hold no animals.
  if (key === 'exprStoryEat' || key === 'exprStoryBox')
    expect(text, where).not.toMatch(/con gà|con cá/);
  // (a) A named child's own things are at most 40.
  if (skillId === 'pattern-add') expect(Math.max(...termsOf(item)), where).toBeLessThanOrEqual(30);
  if (skillId === 'pattern-sub') expect(termsOf(item)[0] as number, where).toBeLessThanOrEqual(30);
  if (skillId === 'expr-brackets') {
    const value = answerOf(item);
    if (key === 'exprBracketsStorySub') {
      expect(num(item, 'a'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'b'), where).toBeLessThanOrEqual(30);
      expect(num(item, 'c'), where).toBeLessThanOrEqual(30);
      expect(value, where).toBeGreaterThanOrEqual(1);
    } else if (key === 'exprBracketsStoryDiv') {
      expect(num(item, 'a'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'b'), where).toBeLessThanOrEqual(40);
      expect(value, where).toBeGreaterThanOrEqual(1);
      expect(value, where).toBeLessThanOrEqual(40);
    } else if (key === 'exprBracketsStoryMulSub') {
      // R323 R4-B2: the child OWNS the total c*(a+b) — at most 40 marbles
      // (the gift alone was already capped; the total reached 100).
      expect(num(item, 'c') * (num(item, 'a') + num(item, 'b')), where).toBeLessThanOrEqual(40);
      expect(num(item, 'd'), where).toBeLessThanOrEqual(40);
      expect(value, where).toBeGreaterThanOrEqual(1);
    }
  }
  if (skillId === 'expr-choose-sign') {
    if (key === 'chooseSignStoryAdd' || key === 'chooseSignStorySub') {
      expect(num(item, 'a'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'c'), where).toBeLessThanOrEqual(40);
    } else if (key === 'chooseSignStoryMul') {
      expect(num(item, 'a'), where).toBeLessThanOrEqual(20);
    } else if (key === 'chooseSignStoryDiv') {
      expect(num(item, 'c'), where).toBeLessThanOrEqual(20);
    } else {
      // Two blanks: the intermediate amount and the answer are the child's.
      expect(num(item, 'r'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'target'), where).toBeLessThanOrEqual(40);
      // R322 B1: the DivMul story counts boxes now, never a second group.
      // R323 R4-B1: the boxes are shared first, then bought — no friends
      // are mentioned at all, so a child cannot answer r + z.
      if (key === 'chooseSignTwoStoryDivMul') {
        expect(text, where).not.toContain('Cả nhóm');
        expect(text, where).not.toContain('bạn');
        expect(text, where).toContain('mua');
      }
      // R323 nit: a two-blank Mul story opens with at most 10 boxes.
      if (key.startsWith('chooseSignTwoStoryMul'))
        expect(num(item, 'x'), where).toBeLessThanOrEqual(10);
    }
  }
}

describe('M1 story realism (R322, R323)', () => {
  for (const skillId of FORMS) {
    for (const tier of TIERS) {
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        setLanguage('vi');
        const keys = STORY_KEYS[skillId] as readonly string[];
        const stories: ReasoningItem[] = [];
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = reasoningItemForSkill(skillId, mulberry32(seed), tier);
          if (keys.includes(item.story.key)) stories.push(item);
        }
        // A story form that vanished would make this test vacuous.
        expect(stories.length, `${skillId} tier ${tier}`).toBeGreaterThanOrEqual(100);
        for (const item of stories) {
          checkStory(skillId, item, renderPrompt(item.story));
          for (const p of allPrompts(item))
            expect(renderPrompt(p), `${skillId} ${item.story.key}`).not.toMatch(/còn lại 0/);
        }
        setLanguage('vi');
      });
    }
  }
});
