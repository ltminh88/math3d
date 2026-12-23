// The guide's line and the panel ask one and the same question. Over a missing factor the guide
// used to ask how many plants there are, and the child who answered that was told it was wrong.
// A run opened with a call to plant again, over plots that stood full already, and on a low phone
// the panel leaves the question of the four sums to the guide alone. A plot that is planted is
// not to be planted again: the four lines that told how kept the room the plot needs there.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import type { LevelContext } from '../shared/level-types';
import type { FieldHud } from './field-hud';
import type { ProjectedLabels } from './field-projected-labels';
import { mountRoundAnswer } from './field-round-answer';
import { type FieldRound, type FieldRoundType, startRound } from './field-round-flow';
import { presentBuildRound, presentQuestionRound, showRoundHint } from './field-round-presentation';
import { tf } from './field-strings';
import { createGrid } from './planting-grid';
import type { GridView } from './planting-grid-view';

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

const ignore = () => {};

/** Round `index` up to its question, and after that with a hint: what guide and panel say. */
function lines(asked: FieldRound, index: number) {
  const said = { guide: '', panel: '', guideUnderHint: '' };
  const hud = {
    body: {},
    speak: (text: string) => {
      said.guide = text;
    },
    setPrompt: (text: string) => {
      said.panel = text;
    },
    setTools: ignore,
    setHint: ignore,
  } as unknown as FieldHud;
  const present = asked.type === 'build' ? presentBuildRound : presentQuestionRound;
  present(hud, asked, index);
  mountRoundAnswer(hud, asked, { equations: ignore, total: ignore, missing: ignore });
  const { guide } = said;
  showRoundHint(
    {
      ctx: { audio: { hint: ignore }, announce: ignore } as unknown as LevelContext,
      view: { worldOf: () => null, setRowHighlight: ignore } as unknown as GridView,
      hud,
      labels: { set: ignore } as unknown as ProjectedLabels,
      rotate: () => Promise.resolve(),
    },
    startRound(asked),
    createGrid(asked.rows, asked.cols, true),
  );
  return { ...said, guide, guideUnderHint: said.guide };
}

const ASKED_AT_ONCE: [string, FieldRound][] = [
  ['the four sums', round('equations')],
  ['a product known by heart', round('recall')],
  ['a missing number of rows', round('missing', 3)],
  ['a missing number of plants in a row', round('missing', 4)],
];

afterEach(() => setLanguage('vi'));

describe.each(['vi', 'en'] as const)('the guide of the field (%s)', (language) => {
  it.each(ASKED_AT_ONCE)('asks what the panel asks about %s', (_name, asked) => {
    setLanguage(language);
    const { guide, panel } = lines(asked, 2);
    expect(panel).not.toBe('');
    expect(guide).toBe(panel);
  });

  it.each(ASKED_AT_ONCE)('tells the story and asks about %s in one breath', (_name, asked) => {
    setLanguage(language);
    const { guide, panel } = lines(asked, 0);
    expect(guide).toBe(tf('intro', { question: panel }));
    expect(guide.endsWith(panel)).toBe(true);
    expect(guide.length).toBeGreaterThan(panel.length + 20);
    // Three lines on a phone 360 px wide.
    expect(guide.length).toBeLessThan(90);
  });

  it('asks about the plot once it is planted, in the first round too', () => {
    setLanguage(language);
    for (const index of [0, 2]) {
      const { guide, panel } = lines(round('build'), index);
      expect(panel).toBe(tf('totalPrompt'));
      expect(guide).toBe(panel);
    }
  });

  it.each(ASKED_AT_ONCE)('leaves the story out once a hint is open over %s', (_name, asked) => {
    setLanguage(language);
    const { guideUnderHint, panel } = lines(asked, 0);
    expect(guideUnderHint).toBe(panel);
  });
});
