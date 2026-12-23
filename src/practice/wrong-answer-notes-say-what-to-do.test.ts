// Notes after a wrong answer that sent the child the wrong way, or did the last step for them.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { numberStep, reasoningItem, ref } from '../reasoning/reasoning-distractors';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const note = (item: ReturnType<typeof reasoningItem>, stepIndex: number, answer: number) =>
  explainWrongAnswer({ skillId: item.skillId, tier: 1, item, stepIndex, answer, missNumber: 1 });

describe('notes after a wrong answer', () => {
  it('a digit box is not always in the ones column', () => {
    expect(twa('digitStepWholeSum')).not.toContain('đơn vị');
    setLanguage('en');
    expect(twa('digitStepWholeSum')).not.toMatch(/\bones\b/);
  });

  it('too few cars: says who has no seat, not how many cars to add', () => {
    const story = ref('divRemCeil', { total: 23, per: 5 });
    const steps = [numberStep(ref('askFull', { per: 5 }), 4), numberStep(ref('askNeed'), 5)];
    const said = note(reasoningItem('div-rem-ceil', 1, story, steps, [4, 5]), 1, 4);
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      expect(twa(said?.key as never, said?.params)).not.toMatch(/\d|thêm một xe|one more car/);
    }
  });

  it('what is left of a set: take the part away, do not divide again', () => {
    const story = ref('wpShare', { item: 'i:marble', count: 12, n: 3 });
    const steps = [numberStep(ref('askWpGive'), 4), numberStep(ref('askWpLeft'), 8)];
    const said = note(reasoningItem('fraction-wp', 3, story, steps, [4, 8]), 1, 7);
    expect(twa(said?.key as never, said?.params)).toMatch(/trừ/);
    expect(twa(said?.key as never, said?.params)).not.toMatch(/chia/);
    setLanguage('en');
    expect(twa(said?.key as never, said?.params)).toMatch(/away/);
  });
});
