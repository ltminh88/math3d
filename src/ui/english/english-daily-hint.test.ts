import { describe, expect, it, vi } from 'vitest';
import type { EnglishItem, EnglishItemKind } from '../../english/english-types';
import { dailyHintStep } from './english-daily-hint';
import { ENGLISH_KIND_TRAITS } from './english-kind-traits';
import { runHintStep } from './english-run-hint';

const itemFor = (kind: EnglishItemKind, skillId = 'en-test'): EnglishItem =>
  ({ kind, skillId, source: 'own' }) as EnglishItem;

describe('dailyHintStep', () => {
  it('says the same line as the island run for every kind and rung', () => {
    for (const kind of Object.keys(ENGLISH_KIND_TRAITS) as EnglishItemKind[]) {
      for (const rung of [1, 2]) {
        for (const did of [true, false]) {
          const dailyWidget = { helpOnce: vi.fn(() => did) };
          const runWidget = { helpOnce: vi.fn(() => did) };
          expect(dailyHintStep(itemFor(kind), rung, dailyWidget)).toEqual(
            runHintStep(itemFor(kind), rung, runWidget),
          );
          expect(dailyWidget.helpOnce).toHaveBeenCalledTimes(runWidget.helpOnce.mock.calls.length);
        }
      }
    }
  });

  it('covers the spelling and sentence-match variants too', () => {
    const variants = [
      itemFor('order-words', 'en-lwb-spell'),
      itemFor('match-pairs', 'en-lwb-sentence-match'),
    ];
    for (const item of variants) {
      for (const rung of [1, 2]) {
        expect(dailyHintStep(item, rung, { helpOnce: () => true })).toEqual(
          runHintStep(item, rung, { helpOnce: () => true }),
        );
      }
    }
  });

  it('trace-letter: the second hint says a stroke was shown, not an answer removed', () => {
    const trace = itemFor('trace-letter', 'en-trace-lower');
    expect(dailyHintStep(trace, 1, { helpOnce: () => true })).toEqual({
      placed: false,
      message: 'hintEncourage',
    });
    expect(dailyHintStep(trace, 2, { helpOnce: () => true })).toEqual({
      placed: true,
      message: 'hintStrokeShown',
    });
    expect(runHintStep(trace, 2, { helpOnce: () => true }).message).toBe('hintStrokeShown');
  });
});
