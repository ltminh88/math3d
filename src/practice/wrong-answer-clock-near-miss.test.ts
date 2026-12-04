// Near-miss picks on the clock (Toán P6 review B1): the hour-hand hint only when the
// picked hour is wrong; a minutes-only miss points at the minute hand instead.
import { describe, expect, test } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import type { ClockScene } from '../time/time-scene-types';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';

const opt = (id: string, label: PromptRef, correct: boolean) => ({
  id,
  label,
  correct,
  ...(correct ? {} : { misconception: 'near-miss' as const }),
});
const dig = (h: number, m: number): PromptRef => ({
  key: 'digital',
  params: { h, mm: String(m).padStart(2, '0') },
});
const kem = (h: number, k: number): PromptRef => ({ key: 'kem', params: { h, k } });

function readItem(skillId: string, h: number, m: number, step: ReasoningStep): PracticeItem {
  const scene: ClockScene = { kind: 'clock', h, m, minUnitPx: 28 };
  return { skillId, tier: 2, story: { key: 'clockStory' }, steps: [step], work: [], scene };
}

const explain = (it: PracticeItem, answer: string) =>
  explainWrongAnswer({
    skillId: it.skillId,
    tier: it.tier,
    item: it,
    stepIndex: 0,
    answer,
    missNumber: 1,
  });

describe('clock near-miss hints', () => {
  const step: ReasoningStep = {
    kind: 'choice',
    prompt: { key: 'askClock' },
    options: [
      opt('o0', dig(1, 10), true),
      opt('o1', dig(1, 15), false),
      opt('o2', dig(2, 10), false),
      opt('o3', dig(1, 11), false),
    ],
  };
  const it = readItem('clock-read-5min', 1, 10, step);

  test('1:10 picked as 1:15 points at the minute hand, not the hour hand', () => {
    expect(explain(it, 'o1')).toEqual({ key: 'clockNearMinute' });
  });

  test('1:10 picked as 2:10 points at the hour hand', () => {
    expect(explain(it, 'o2')).toEqual({ key: 'clockNearHour' });
  });

  test('a one-minute miss asks to count the small marks', () => {
    expect(explain(it, 'o3')).toEqual({ key: 'clockNearMinuteOne' });
  });

  test('kém: same hour, wrong minutes → minute hand', () => {
    const kemStep: ReasoningStep = {
      kind: 'choice',
      prompt: { key: 'askClockKem' },
      options: [
        opt('o0', kem(8, 15), true),
        opt('o1', kem(8, 20), false),
        opt('o2', kem(9, 15), false),
      ],
    };
    const k = readItem('clock-read-5min', 7, 45, kemStep);
    expect(explain(k, 'o1')).toEqual({ key: 'clockNearMinute' });
    expect(explain(k, 'o2')).toEqual({ key: 'clockNearHour' });
  });

  test('generated read items: the hour hint only ever goes with a wrong hour', () => {
    for (const skillId of ['clock-read-5min', 'clock-read-minute'])
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill(skillId, mulberry32(seed), tier);
          const s = item.steps[0];
          if (s?.kind !== 'choice') continue;
          const right = s.options.find((o) => o.correct);
          for (const o of s.options.filter((x) => x.misconception === 'near-miss')) {
            const result = explain(item, o.id);
            if (result?.key === 'clockNearHour')
              expect(o.label.params?.h, `${skillId} t${tier} #${seed}`).not.toBe(
                right?.label.params?.h,
              );
          }
        }
  });
});
