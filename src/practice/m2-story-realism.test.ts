// Blocking realism test for the M2 word-problem / money / data stories (R325):
// with 11 forms × 3 tiers × 2000 seeds, render every story in Vietnamese and
// check: (a) a named child's own things are at most 40; (b) the giver is never
// the receiver; (c) a "whole group" count matches any friend count mentioned
// earlier in the same story; (d) no story ends with "còn lại 0"; (e) R328 B2:
// nothing lined up in rows or packed into boxes/bags is an animal;
// (f) R328 B1: no "chia hết" wording in the div stories — the groups form
// packs into bags with a capacity ("mỗi túi đựng được…").
// Only story items are checked (bare items have no story text).
// Scope notes: money amounts are đồng, not things — only the bought-item counts
// are capped; tally / table / chance stories name no child (class, group and bag
// counts may be larger — the table cells reach 99, class totals 120 — except
// the table-fill-missing classes form (R328 B4): one class has at most 35
// children in an activity, so the grade total is at most 70); the T3
// unknown stories hide the total as a sum of two children's counts, so each
// child's share is capped. The mul-2d-1d-wp pair range is the old one (R328 B6):
// the owner is a collective (class, shop, library) exactly when the total is
// over 40, and a named child otherwise; T3 pairs always total over 40. The bare
// mul-2d-1d T3 also keeps two carries.
import { describe, expect, it } from 'vitest';
import { renderArithmeticPrompt } from '../arithmetic/arithmetic-strings';
import { MUL_WP_COLLECTIVE_REFS, MUL_WP_OWNER_ITEMS } from '../arithmetic/mul-div-word-problems';
import type { DataItem } from '../data/data-scene-types';
import { renderDataPrompt } from '../data/data-strings';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { renderMoneyPrompt } from '../money/money-strings';
import { renderPrompt as renderReasoningPrompt } from '../reasoning/reasoning-strings';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';

const FORMS = [
  'mul-2d-1d-wp',
  'div-2d-1d-wp',
  'money-change-back',
  'money-pick-notes',
  'money-wp',
  'tally-count',
  'table-fill-missing',
  'chance-bag',
  'unknown-add-sub-wp',
  'unknown-mul-div-wp',
  'table-max-min',
] as const;
const TIERS: SkillTier[] = [1, 2, 3];
const SEEDS = 2000;

type P = Record<string, string | number>;
const params = (item: ReasoningItem): P => (item.story.params ?? {}) as P;
const num = (item: ReasoningItem, key: string): number => Number(params(item)[key]);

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

const render = (skillId: string, prompt: PromptRef): string => {
  if (skillId === 'unknown-add-sub-wp' || skillId === 'unknown-mul-div-wp')
    return renderReasoningPrompt(prompt);
  if (skillId.startsWith('money-')) return renderMoneyPrompt(prompt);
  if (
    skillId === 'tally-count' ||
    skillId === 'table-fill-missing' ||
    skillId === 'chance-bag' ||
    skillId === 'table-max-min'
  )
    return renderDataPrompt(prompt);
  return renderArithmeticPrompt(prompt);
};

function checkStory(skillId: string, item: ReasoningItem, text: string): void {
  const key = item.story.key;
  const where = `${skillId} ${key}`;
  // (d) No story ends with "còn lại 0".
  expect(text, where).not.toMatch(/còn lại 0/);
  // (c) A "whole group" count must match any friend count said earlier in
  // the same story (no M2 story says it today — the check guards the future).
  const whole = text.match(/Cả nhóm có (\d+) bạn/);
  if (whole) {
    const before = text.slice(0, text.indexOf('Cả nhóm'));
    for (const m of before.matchAll(/(\d+) bạn/g))
      expect(Number(m[1]), where).toBe(Number(whole[1]));
  }
  // (b) The giver is never the receiver (unknown stories name both children).
  if (key.startsWith('unknownWp')) {
    expect(String(params(item).who1), where).not.toBe(String(params(item).who2));
  }
  // (e) R328 B2: rows, boxes and bags hold no animals — the rendered story
  // must name no chicken or fish.
  const CONTAINER_KEYS = [
    'wpMulRows',
    'wpDivGroups',
    'wpDivBoxes',
    'unknownWpMulTeacher',
    'unknownWpMulBoxes',
    'unknownWpMulEach',
    'unknownWpDivBoxes',
    'unknownWpSubBags',
    'unknownWpSubPack',
  ];
  if (CONTAINER_KEYS.includes(key)) expect(text, where).not.toMatch(/con gà|con cá/);
  // (a) A named child's own things are at most 40.
  if (skillId === 'mul-2d-1d-wp') {
    const total = num(item, 'per') * num(item, 'n');
    const owner = String(params(item).name);
    // R328 B6: the old pair range is kept; the owner is a collective exactly
    // when the total is over 40 (a named child never owns more than 40).
    expect(total, where).toBeLessThanOrEqual(99);
    if (total > 40) expect(MUL_WP_COLLECTIVE_REFS, where).toContain(owner);
    else expect(MUL_WP_COLLECTIVE_REFS, where).not.toContain(owner);
    // R331 NB1: the owner decides the items — a library holds books, a class
    // holds school supplies; no fruit, candy, marbles or balls in a library.
    const itemKey = String(params(item).item);
    if (total > 40) {
      expect(MUL_WP_OWNER_ITEMS[owner], `${where}: ${owner} owns ${itemKey}`).toContain(itemKey);
    }
    // R331 NB1: no capitalised collective mid-sentence — the ask says "Hỏi
    // thư viện/cửa hàng/lớp 3A có…", and the English ask says "does the
    // library/the shop/class 3A…". The story itself starts with the owner,
    // so its capital is correct.
    const ask = render(skillId, item.steps[0]?.prompt as PromptRef);
    expect(ask, where).not.toMatch(/Hỏi (Cửa hàng|Thư viện|Lớp)/);
    expect(ask, where).not.toMatch(/o:/);
    setLanguage('en');
    const askEn = render(skillId, item.steps[0]?.prompt as PromptRef);
    expect(askEn, where).not.toMatch(/does (The library|The shop|Class)/);
    expect(askEn, where).not.toMatch(/o:/);
    setLanguage('vi');
  }
  if (skillId === 'div-2d-1d-wp') {
    expect(num(item, 'a'), where).toBeLessThanOrEqual(40);
    // (f) R328 B1: the groups form packs into bags with a capacity.
    if (key === 'wpDivGroups') expect(text, where).toMatch(/túi/);
  }
  if (skillId === 'money-change-back' || skillId === 'money-wp') {
    // Money is đồng; only the bought-item counts are capped.
    for (const k of ['count', 'count1', 'count2'])
      if (params(item)[k] !== undefined) expect(num(item, k), where).toBeLessThanOrEqual(40);
  }
  if (skillId === 'chance-bag') {
    // R328 B5: the picture must match the text — pencils for the pencil
    // story, marbles for the marble story.
    const scene = (item as DataItem).scene;
    if (scene?.kind === 'bag') {
      expect(scene.contents, where).toBe(key === 'pencilStory' ? 'pencil' : 'marble');
    } else {
      throw new Error(`${where}: expected a bag scene`);
    }
  }
  if (skillId === 'table-fill-missing' && key === 'tableStoryClasses') {
    // R328 B4: one class has at most 35 children in an activity, so the
    // grade total (both classes) is at most 70. The numbers live in the
    // scene, not in the story text.
    const scene = (item as DataItem).scene;
    if (scene?.kind === 'data-table') {
      for (const r of [0, 1])
        for (const v of scene.rows[r] ?? [])
          if (v !== null) expect(v, where).toBeLessThanOrEqual(35);
      for (const v of scene.rows[2] ?? []) if (v !== null) expect(v, where).toBeLessThanOrEqual(70);
    } else {
      throw new Error(`${where}: expected a data-table scene`);
    }
  }
  if (skillId === 'unknown-add-sub-wp') {
    if (key === 'unknownWpSubBags' || key === 'unknownWpSubPack') {
      // T3: the child starts with the given amount plus the packed remainder.
      expect(num(item, 'a') + num(item, 'b') * num(item, 'c'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'b') * num(item, 'c'), where).toBeLessThanOrEqual(40);
    } else if (key === 'unknownWpSubFirst') {
      // The start total is the unknown itself: given a + remaining b.
      expect(num(item, 'a') + num(item, 'b'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'b'), where).toBeLessThanOrEqual(40);
    } else {
      expect(num(item, 'a'), where).toBeLessThanOrEqual(40);
      expect(num(item, 's'), where).toBeLessThanOrEqual(40);
    }
  }
  if (skillId === 'unknown-mul-div-wp') {
    if (key === 'unknownWpMulTeacher' || key === 'unknownWpMulSum') {
      // T3: each child owns one share of the hidden total.
      expect(num(item, 'a'), where).toBeLessThanOrEqual(40);
      expect(num(item, 'b'), where).toBeLessThanOrEqual(40);
    } else if (key === 'unknownWpDivShare') {
      expect(num(item, 'n') * num(item, 'q'), where).toBeLessThanOrEqual(40);
    } else {
      expect(num(item, 'p'), where).toBeLessThanOrEqual(40);
    }
  }
}

describe('M2 story realism (R325)', () => {
  for (const skillId of FORMS) {
    for (const tier of TIERS) {
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 30000 }, () => {
        setLanguage('vi');
        const seen = new Set<string>();
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = itemForSkill(skillId, mulberry32(seed), tier) as ReasoningItem;
          seen.add(item.story.key);
          checkStory(skillId, item, render(skillId, item.story));
          for (const p of allPrompts(item)) {
            const promptText = render(skillId, p);
            expect(promptText, `${skillId} ${item.story.key}`).not.toMatch(/còn lại 0/);
            // R328 B1: "chia hết" reads as "divisible by" — banned from the
            // div word problems (the ask lives in a step prompt, not the story).
            if (skillId === 'div-2d-1d-wp')
              expect(promptText, `${skillId} ${item.story.key}`).not.toMatch(/chia hết/);
          }
        }
        // A story form that vanished would make this test vacuous.
        expect(seen.size, `${skillId} tier ${tier}`).toBeGreaterThanOrEqual(2);
        setLanguage('vi');
      });
    }
  }
});
