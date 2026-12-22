// A hint has to fit the question on screen. Some skills ask several kinds of question but had one
// rule for all of them: "10 : ? = 2" got the rule for a missing factor, three digital times to put
// in order got "look at the short hand", "which solid is a sphere?" got a line about cubes.
import { describe, expect, it } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { TIME_SKILLS } from '../../time/time-item-for-skill';
import { valleyStrings, valleyText } from '../valley/valley-strings';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const vs = valleyStrings(defineStrings);

const items = (id: string): PracticeItem[] =>
  TIERS.flatMap((tier) =>
    Array.from({ length: 120 }, (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier)),
  );

/** The code of the question on the child's step. */
const asks = (item: PracticeItem, index = 0): string => {
  const step = playableSteps(item)[index];
  if (!step) throw new Error(`${item.skillId}: no step ${index}`);
  return step.prompt.key;
};

/** Checks rung 2 of every item against the rule its question needs, and that each rule was met. */
function expectRules(id: string, ruleOf: (item: PracticeItem) => string | null): void {
  const met = new Set<string>();
  for (const item of items(id)) {
    const rule = ruleOf(item);
    if (rule === null) continue;
    met.add(rule);
    expect(reasoningHint(item, 2, 0), JSON.stringify(item.story)).toBe(rule);
  }
  expect(met.size, `${id}: every kind of question came up`).toBeGreaterThan(1);
}

describe('hints fit the question', () => {
  it('a missing number in a division gets the rule for the number that is missing', () => {
    expectRules('unknown-mul-div', (item) => {
      const text = String(item.story.params?.text);
      if (asks(item) === 'askPart') return trr('lookOtherSide');
      if (text.startsWith('? : ')) return trr('lookFindDividend');
      if (text.includes(' : ? ')) return trr('lookFindDivisor');
      return trr('lookUnknown');
    });
    const twoSteps = items('unknown-mul-div').find((item) => asks(item) === 'askPart');
    expect(reasoningHint(twoSteps as PracticeItem, 2, 1)).toBe(trr('lookUnknown'));
  });

  it('a missing starting time counts back from the end, the others count on', () => {
    expectRules('clock-elapsed-minutes', (item) =>
      trr(asks(item) === 'askStartTime' ? 'lookElapsedBack' : 'lookElapsed'),
    );
  });

  it('the 24-hour questions say when to add 12, the plain ones read the hands', () => {
    for (const item of items('clock-sang-chieu-24h'))
      expect([2, 3].map((rung) => reasoningHint(item, rung, 0))).toEqual([
        trr('look24h'),
        trr('plan24h'),
      ]);
    expectRules('roman-clock-hour', (item) =>
      trr(item.story.key === 'roman24Story' ? 'look24h' : 'lookClock'),
    );
  });

  it('"minutes to" names the hour that is coming', () => {
    const kem = [...items('clock-read-5min'), ...items('clock-read-minute')].filter(
      (item) => asks(item) === 'askClockKem',
    );
    expect(kem.length).toBeGreaterThan(20);
    for (const item of kem)
      expect([2, 3].map((rung) => reasoningHint(item, rung, 0))).toEqual([
        trr('lookKem'),
        trr('planKemRead'),
      ]);
  });

  it('setting a clock is not reading one', () => {
    for (const item of items('time-set-clock')) {
      const kem = asks(item) === 'askSetClockKem';
      expect(reasoningHint(item, 2, 0)).toBe(trr(kem ? 'lookKem' : 'lookClock'));
      expect(reasoningHint(item, 3, 0)).toBe(trr(kem ? 'planKemSet' : 'planSetClock'));
    }
  });

  it('weeks and years are not converted with minutes and hours', () => {
    expectRules('time-unit-convert', (item) =>
      trr(/_(wd|ym)$/.test(item.story.key) ? 'lookWeekYear' : 'lookTimeUnit'),
    );
  });

  it('digital times have no hands to look at', () => {
    for (const item of items('times-order-digital')) {
      expect(reasoningHint(item, 2, 0)).toBe(trr('lookDigitalOrder'));
      expect(reasoningHint(item, 3, 0)).toBe(trr('planDigitalOrder'));
    }
  });

  it('the length of a month is not counted day by day: no calendar is shown', () => {
    // February is the one month the knuckles do not tell; its year decides.
    const february = (item: PracticeItem) => item.story.params?.m === 2;
    expectRules('months-days-count', (item) =>
      trr(february(item) ? 'lookFebruary' : 'lookMonthLength'),
    );
    for (const item of items('months-days-count')) {
      expect(item.scene).toBeUndefined();
      expect(reasoningHint(item, 3, 0)).toBe(
        trr(february(item) ? 'planLeapYear' : 'planMonthLength'),
      );
    }
  });

  it('time hints stay short enough for the market panel of a low landscape phone', () => {
    // Measured there: 78 letters fill the hint column, 98 made the panel scroll by 5-9 px.
    const long = new Set<string>();
    for (const id of TIME_SKILLS)
      for (const item of items(id))
        for (const rung of [2, 3]) {
          const text = reasoningHint(item, rung, 0);
          if (text.length > 79) long.add(`${text.length} ${text}`);
        }
    expect([...long]).toEqual([]);
  });

  it('a sum with only + and − goes from left to right; a mixed one keeps the order rule', () => {
    for (const item of items('add-sub-1000-chain'))
      if (item.story.key === 'chainCalc')
        expect(reasoningHint(item, 2, 0)).toBe(trr('lookLeftToRight'));
    for (const item of items('mul-chain-operators'))
      expect(reasoningHint(item, 2, 0)).toBe(trr('lookExpr'));
  });

  it('each solid gets its own description', () => {
    const rules: Record<string, string> = {
      pickSolid_cube: 'defCube',
      pickAllCubes: 'defCube',
      // The solid may be either one, so the hint has to tell a box from a cube.
      askSolidName: 'defCubeOrBox',
      pickSolid_box: 'defBox',
      pickSolid_cylinder: 'defCylinder',
      pickAllSolid_cylinder: 'defCylinder',
      pickSolid_sphere: 'defSphere',
      pickAllSolid_sphere: 'defSphere',
    };
    expectRules('geo-solid-identify', (item) => valleyText(vs, rules[asks(item)] as string));
  });

  it('a vertex, a side and the sides of a rectangle get their own rule', () => {
    const rules: Record<string, string> = {
      askVertexOf: 'defVertex',
      askSideOf: 'defSide',
      askSideCD: 'def_rect',
      askSideDA: 'def_rect',
    };
    expectRules('geo-shape-classify', (item) => {
      const rule = rules[asks(item)];
      return rule ? valleyText(vs, rule) : null;
    });
  });
});
