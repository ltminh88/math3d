// The guide's line and the panel ask one and the same question. Over a missing factor the guide
// used to ask how many plants there are, and the child who answered that was told it was wrong.
// On a low phone the four sums leave their question to the guide alone, so a run that opens with
// them has to hear it with the story.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import type { FieldHud } from './field-hud';
import { mountRoundAnswer } from './field-round-answer';
import type { FieldRound, FieldRoundType } from './field-round-flow';
import { presentQuestionRound } from './field-round-presentation';
import { tf } from './field-strings';

vi.mock('./field-answer-widgets', () => ({
  mountNumberPad: () => ({}),
  mountEquationChoices: () => ({}),
}));

const round = (type: FieldRoundType, missingFactor: number | null = null): FieldRound => ({
  factKey: 'mul:3x4',
  rows: 3,
  cols: 4,
  total: 12,
  type,
  shownOrder: [3, 4],
  missingFactor,
  options: [],
});

/** What the guide says at the start of round `index`, and what the panel asks. */
function lines(asked: FieldRound, index: number) {
  let spoken = '';
  let title = '';
  const hud = {
    body: {},
    speak: (text: string) => {
      spoken = text;
    },
    setPrompt: (text: string) => {
      title = text;
    },
    setTools: () => {},
  } as unknown as FieldHud;
  const ignore = () => {};
  presentQuestionRound(hud, asked, index);
  mountRoundAnswer(hud, asked, { equations: ignore, total: ignore, missing: ignore });
  return { spoken, title };
}

afterEach(() => setLanguage('vi'));

describe.each(['vi', 'en'] as const)('the guide of the field (%s)', (language) => {
  it.each([
    ['the four sums', round('equations')],
    ['a product known by heart', round('recall')],
    ['a missing number of rows', round('missing', 3)],
    ['a missing number of plants in a row', round('missing', 4)],
  ])('asks what the panel asks about %s', (_name, asked) => {
    setLanguage(language);
    const { spoken, title } = lines(asked, 2);
    expect(spoken).toBe(title);
  });

  it('tells the story first, and asks about the sums in the same breath', () => {
    setLanguage(language);
    const [story] = tf('intro').split('! ');
    const { spoken, title } = lines(round('equations'), 0);
    expect(spoken).toContain(`${story}! ${title}`);
    // No longer than the story alone was: three lines on the narrowest phone.
    expect(spoken.length).toBeLessThan(90);
  });

  it('opens every other run with the story, over the question in the panel', () => {
    setLanguage(language);
    for (const asked of [round('recall'), round('missing', 3)])
      expect(lines(asked, 0).spoken).toBe(tf('intro'));
  });
});
