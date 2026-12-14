import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { measurementItemForSkill } from '../../measurement/measurement-item-for-skill';
import { workshopHintStrings } from '../workshop/workshop-hint-strings';
import { reasoningHint } from './reasoning-round-hints';

const hs = workshopHintStrings(defineStrings);

afterEach(() => setLanguage('vi'));

describe('measurement hint that states the step answer', () => {
  it('falls back to the rule when the partial step is 1 × 1 (vi and en)', () => {
    const item = measurementItemForSkill('meas-area-rect', mulberry32(1), 3);
    // Step 1 asks the cut-off square's area; the partial step "Tính 1 × 1"
    // hands over its answer, so rung 3 repeats the rung 2 rule instead.
    expect(reasoningHint(item, 3, 1)).toBe(reasoningHint(item, 2, 1));
    expect(reasoningHint(item, 3, 1)).toBe(hs('h2AreaRect'));
    setLanguage('en');
    expect(reasoningHint(item, 3, 1)).toBe(reasoningHint(item, 2, 1));
    expect(reasoningHint(item, 3, 1)).not.toContain('1 × 1');
  });

  it('falls back to the rule when the thermometer mark step is the reading', () => {
    const item = measurementItemForSkill('meas-temperature', mulberry32(13), 1);
    // "Mỗi vạch nhỏ là 5 độ" and the reading to find is 5 degrees.
    expect(reasoningHint(item, 3, 0)).toBe(reasoningHint(item, 2, 0));
    expect(reasoningHint(item, 3, 0)).toBe(hs('h2Temp'));
  });

  it('keeps the partial step when the answer is already on screen', () => {
    const item = measurementItemForSkill('meas-area-rect', mulberry32(1), 3);
    // Same 1 × 1 step, but the previous step's answer was already 1: the
    // number is on screen, so the specific hint stays.
    const shown = {
      ...item,
      steps: item.steps.map((step, i) =>
        i === 0 && step.kind === 'number' ? { ...step, answer: 1 } : step,
      ),
    };
    expect(reasoningHint(shown, 3, 1)).toContain('1 × 1');
  });
});
