// M8 digit-count options: "1 chữ số" / "1 digit" — the English label is singular for
// one and plural otherwise, while the Vietnamese one reads the same for every count.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

function digitLabels(): string[] {
  for (let seed = 0; seed < 400; seed++) {
    const item = arithmeticItemForSkill('div-3d-1d', mulberry32(seed), 2);
    const step = item.steps[0];
    if (item.story.key === 'divDigitsFirst' && step?.kind === 'choice')
      return step.options.map((o) => renderArithmeticPrompt(o.label));
  }
  throw new Error('no divDigitsFirst item');
}

describe('M8 digit-count labels', () => {
  afterEach(() => setLanguage('vi'));

  it('en: 1 digit, 2 digits, 3 digits', () => {
    setLanguage('en');
    expect(digitLabels().sort()).toEqual(['1 digit', '2 digits', '3 digits']);
  });

  it('vi: 1 chữ số, 2 chữ số, 3 chữ số', () => {
    setLanguage('vi');
    expect(digitLabels().sort()).toEqual(['1 chữ số', '2 chữ số', '3 chữ số']);
  });
});
