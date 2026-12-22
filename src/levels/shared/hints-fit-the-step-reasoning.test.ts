// Each step gets the hint for its own question where the old ladder allows it:
// judging a claim before fixing it, and Roman numerals at rung 3.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

afterEach(() => setLanguage('vi'));

const find = (id: string, tier: SkillTier, ok: (item: PracticeItem) => boolean): PracticeItem => {
  for (let seed = 1; seed <= 200; seed++) {
    const item = itemForSkill(id, mulberry32(seed), tier);
    if (ok(item)) return item;
  }
  throw new Error(`${id}: no matching item`);
};

const asks = (item: PracticeItem): string[] => playableSteps(item).map((step) => step.prompt.key);

describe('hints fit the step', () => {
  it('division with remainder keeps the shared divide rule on both steps', () => {
    const ceil = find('div-rem-ceil', 1, (it) => asks(it).join() === 'askFull,askNeed');
    expect(reasoningHint(ceil, 2, 0)).toBe(trr('lookDiv'));
    expect(reasoningHint(ceil, 3, 1)).toBe(trr('planCeil'));
    const floor = find('div-rem-floor', 1, (it) => playableSteps(it).length === 2);
    expect(reasoningHint(floor, 2, 0)).toBe(trr('lookDiv'));
    expect(reasoningHint(floor, 3, 0).startsWith(trr('planFloor'))).toBe(true);
    expect(reasoningHint(floor, 2, 1)).toBe(trr('lookDiv'));
    expect(reasoningHint(floor, 3, 1).startsWith(trr('planFloor'))).toBe(true);
  });

  it('judges the claim first, then works out the fixing number', () => {
    const item = find('tf-explain', 1, (it) => playableSteps(it).length === 2);
    expect(asks(item)[0]).toBe('isItTrue');
    expect(reasoningHint(item, 2, 0)).toBe(trr('lookClaim'));
    expect(reasoningHint(item, 3, 0)).toBe(trr('planClaim'));
    expect(reasoningHint(item, 2, 1)).toBe(trr('lookClaimFix'));
    expect(reasoningHint(item, 3, 1)).toBe(trr('planClaimFix'));
  });

  it('reads Roman numerals at rung 3 and sets the long hand first', () => {
    const roman = find('roman-clock-hour', 1, (it) => asks(it)[0] === 'askClock');
    expect(reasoningHint(roman, 2, 0)).toBe(trr('lookClock'));
    expect(reasoningHint(roman, 3, 0)).toBe(trr('planRomanClock'));
    const set = find(
      'time-set-clock',
      1,
      (it) => asks(it)[0] === 'askSetClock' || asks(it)[0] === 'askSetClockHour',
    );
    expect(reasoningHint(set, 2, 0)).toBe(trr('lookClock'));
    expect(reasoningHint(set, 3, 0)).toBe(trr('planSetClock'));
  });

  it('keeps every new rung under 80 characters in both languages', () => {
    const keys = [
      'lookPattern',
      'planPattern',
      'planClaim',
      'lookClaimFix',
      'planClaimFix',
      'planUnknown',
      'planClock',
      'planRomanClock',
      'planSetClock',
      'planLeftToRight',
    ] as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const key of keys) expect(trr(key).length, `${lang} ${key}`).toBeLessThan(80);
    }
  });
});
