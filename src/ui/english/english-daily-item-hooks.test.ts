import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EnglishItem } from '../../english/english-types';
import { StepMissBudget } from '../../levels/shared/step-miss-budget';
import { englishDailyHooks } from './english-daily-item-hooks';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('englishDailyHooks finish', () => {
  it('labels the Next button before it is shown and measured', () => {
    // The button starts empty and is shorter empty than labelled, so
    // measuring it before the label lands scrolls too little and leaves
    // part of it clipped. Record the label at measure time.
    const measuredLabels: string[] = [];
    const nextButton = {
      hidden: true,
      textContent: '',
      parentElement: null,
      getBoundingClientRect() {
        measuredLabels.push(this.textContent);
        return { top: 660, bottom: 710, left: 200, right: 344 };
      },
      scrollIntoView: () => {},
      append: () => {},
      focus: () => {},
    };
    vi.stubGlobal('document', {
      defaultView: {
        innerHeight: 640,
        innerWidth: 360,
        matchMedia: () => ({ matches: false }),
      },
      createElement: () => ({
        className: '',
        textContent: '',
        addEventListener: () => {},
        remove: () => {},
      }),
    });
    const hooks = englishDailyHooks({
      item: { kind: 'match-pairs' } as EnglishItem,
      skillId: 'en-words-a-d',
      isLast: false,
      fingerprint: 1,
      budget: new StepMissBudget(),
      startedAt: performance.now(),
      hintButton: { disabled: false } as HTMLButtonElement,
      nextButton: nextButton as unknown as HTMLButtonElement,
      say: () => {},
      clearLive: () => {},
      widget: () => null,
      cb: { onAnswered: () => {}, onNext: () => {}, onLeave: () => {} },
    });
    hooks.onSolved();
    expect(nextButton.hidden).toBe(false);
    expect(measuredLabels.length).toBeGreaterThan(0);
    expect(measuredLabels.every((label) => label.length > 0)).toBe(true);
  });
});
