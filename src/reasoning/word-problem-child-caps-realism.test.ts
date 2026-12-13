// What one named child (6–8 years old) holds in the reasoning word problems reads like
// real life: no live animal in any story (a child or a class never owns, gives, shares,
// pools, buys or packs one); every amount one child holds, makes, receives or ends with,
// derived amounts included, stays within the cap of its thing — small things, books and
// flowers 40, big fruit 20 (40 when the child picks them), cakes and balls 10; and children
// make cakes, never sweets. Every expectation is written by hand. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import {
  inLanguage,
  nounOf,
  num,
  STORY_SKILLS,
  sweep,
  whereOf,
} from './realism-sweep-test-helpers';
import { renderPrompt } from './reasoning-strings';
import type { ReasoningItem } from './reasoning-types';

const CAP: Readonly<Record<string, number>> = {
  'i:marble': 40,
  'i:candy': 40,
  'i:pencil': 40,
  'i:eraser': 40,
  'i:crayon': 40,
  'i:notebook': 40,
  'i:colouredPaper': 40,
  'i:book': 40,
  'i:flower': 40,
  'i:chair': 40,
  'i:apple': 20,
  'i:orange': 20,
  'i:mango': 20,
  'i:banana': 20,
  'i:cake': 10,
  'i:ball': 10,
};
const BIG_FRUIT = ['i:apple', 'i:orange', 'i:mango', 'i:banana'];

/** The cap of a noun in a story; a child who picks big fruit ("hái được") may pick 40. */
const capOf = (noun: string, key: string): number | undefined =>
  key.includes('Harvest') && BIG_FRUIT.includes(noun) ? 40 : CAP[noun];

type Held = (p: (k: string) => number) => number[];
const times: Held = (p) => [p('a'), p('a') * p('n')];
const divide: Held = (p) => [p('a'), p('a') / p('n')];
const more: Held = (p) => [p('a'), p('a') + p('d')];
const less: Held = (p) => [p('a'), p('a') - p('d')];
const packedRest: Held = (p) => [p('a') + p('b') * p('c'), p('b') * p('c')];

/** Story key → every amount one named child holds, makes, receives or ends with. */
const HELD: Readonly<Record<string, Held>> = {
  ...Object.fromEntries(
    ['', 'Chairs', 'Cakes', 'Harvest'].flatMap((s) => [
      [`wpTimesThenAdd${s}`, times],
      [`wpTimesThenSub${s}`, times],
    ]),
  ),
  ...Object.fromEntries(
    ['', 'Harvest', 'Make', 'Pack'].flatMap((s) => [
      [`wpDivideThenAdd${s}`, divide],
      [`wpDivideThenSub${s}`, divide],
    ]),
  ),
  ...Object.fromEntries(
    ['', 'Harvest', 'Make'].flatMap((s) => [
      [`wpMoreThenTotal${s}`, more],
      [`wpLessThenTotal${s}`, less],
    ]),
  ),
  wpUnitThenTimesPack: (p) => [p('total')],
  unknownWpAddFirst: (p) => [p('a'), p('s')],
  unknownWpAddSecond: (p) => [p('a'), p('s')],
  unknownWpSubSecond: (p) => [p('s'), p('a')],
  unknownWpSubFirst: (p) => [p('a') + p('b'), p('a'), p('b')],
  unknownWpSubPack: packedRest,
  unknownWpSubBags: packedRest,
  unknownWpMulBoxes: (p) => [p('p')],
  unknownWpMulEach: (p) => [p('p')],
  unknownWpDivBoxes: (p) => [p('p')],
  unknownWpDivShare: (p) => [p('n') * p('q'), p('q')],
  unknownWpMulSum: (p) => [p('a'), p('b')],
  unknownWpMulTeacher: (p) => [p('a'), p('b')],
  exprStoryShareFriends: (p) => [p('a'), p('b'), (p('a') + p('b')) / p('n')],
  chooseSignStoryAdd: (p) => [p('a'), p('b'), p('c')],
  chooseSignStorySub: (p) => [p('a'), p('b'), p('c')],
  // Two blanks: (x, y, r) is the first-computed group, z the other number, target the answer.
  chooseSignTwoStoryAddAdd: (p) => [p('x'), p('r'), p('target')],
  chooseSignTwoStoryAddSub: (p) => [p('x'), p('r'), p('target')],
  chooseSignTwoStorySubAdd: (p) => [p('x'), p('r'), p('target')],
  chooseSignTwoStorySubSub: (p) => [p('x'), p('r'), p('target')],
  chooseSignTwoStoryMulAdd: (p) => [p('r'), p('target')],
  chooseSignTwoStoryMulSub: (p) => [p('r'), p('target')],
  // The answer counts the whole group, not one child.
  chooseSignTwoStoryMulMul: (p) => [p('r')],
  chooseSignTwoStoryMulDiv: (p) => [p('r'), p('target')],
  chooseSignTwoStoryDivAdd: (p) => [p('r'), p('target')],
  chooseSignTwoStoryDivSub: (p) => [p('r'), p('target')],
  // r is one box of the shared things; the child buys z such boxes.
  chooseSignTwoStoryDivMul: (p) => [p('target')],
  chooseSignTwoStoryDivDiv: (p) => [p('r'), p('target')],
  chooseSignTwoStoryAddMul: (p) => [p('z'), p('r'), p('target')],
  chooseSignTwoStorySubMul: (p) => [p('z'), p('r'), p('target')],
  chooseSignTwoStoryAddDiv: (p) => [p('z'), p('r'), p('target')],
  chooseSignTwoStorySubDiv: (p) => [p('z'), p('x'), p('target')],
};

const CHILD_SKILLS = [
  'wp-times-then-add',
  'wp-times-then-sub',
  'wp-divide-then-add',
  'wp-divide-then-sub',
  'wp-more-less-then-total',
  'wp-unit-then-times',
  'unknown-add-sub-wp',
  'unknown-mul-div-wp',
  'expr-from-story',
  'expr-choose-sign',
];

function checkHeld(item: ReasoningItem): void {
  const held = HELD[item.story.key];
  if (!held) return;
  const noun = nounOf(item);
  const cap = capOf(noun, item.story.key);
  const where = whereOf(item);
  expect(cap, `${where}: ${noun} has no cap`).toBeDefined();
  for (const amount of held((k) => num(item, k))) {
    expect(Number.isInteger(amount), `${where}: ${amount}`).toBe(true);
    expect(amount, `${where}: one child holds ${amount} ${noun}`).toBeLessThanOrEqual(cap ?? 0);
  }
}

describe('what one named child holds in a reasoning word problem', () => {
  it('no story names a live animal', () => {
    for (const id of STORY_SKILLS)
      for (const item of sweep(id))
        expect(['i:fish', 'i:chicken'], whereOf(item)).not.toContain(nounOf(item));
  });

  for (const id of CHILD_SKILLS)
    it(`${id}: every amount one child holds fits the cap of its thing`, () => {
      const checked = sweep(id).filter((item) => HELD[item.story.key]);
      expect(checked.length, `${id} child stories`).toBeGreaterThan(500);
      for (const item of checked) checkHeld(item);
    });

  it('children make cakes, never sweets', () => {
    let made = 0;
    for (const id of STORY_SKILLS)
      for (const item of sweep(id)) {
        const vi = inLanguage('vi', () => renderPrompt(item.story));
        if (!/làm được/.test(vi)) continue;
        made++;
        expect(nounOf(item), whereOf(item)).toBe('i:cake');
      }
    expect(made).toBeGreaterThan(500);
  });
});
