// The names on the stage cards of the Vietnamese page, as the child reads and hears them.
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { type FakeElement, stubPage } from './home-page-fake-dom';

vi.mock('../active-learner', () => ({ activeLearner: () => 'grade1' }));
vi.mock('../progress-sync', () => ({
  connectedStore: () => ({ getSnapshot: () => ({ levelProgress: {} }) }),
}));
stubPage();
afterAll(() => vi.unstubAllGlobals());
afterEach(() => setLanguage('vi'));
const { renderEnglishHomeBlock } = await import('./english-home-stage-block');
const { homeSubjectPage } = await import('./home-subject-pages');

const namesOnCards = (): (string | undefined)[] => {
  const { blocks, nameOf } = homeSubjectPage('vietnamese');
  const view = { title: '', expanded: true, onToggle: () => {}, onEnterStage: () => {}, nameOf };
  return blocks.flatMap((block) =>
    (renderEnglishHomeBlock(block, view) as unknown as FakeElement)
      .querySelectorAll('.english-home-card')
      .map((card) => card.children.find(({ tagName }) => tagName === 'strong')?.textContent),
  );
};

describe('the Vietnamese stage cards', () => {
  it('bear the names of the stages alone, without the word of the English alphabet', () => {
    expect(namesOnCards().slice(0, 8)).toEqual([
      'A, B, C',
      'M, N, G',
      'R, S, T',
      'Lá khô',
      'Vần n và m',
      'Vần i, y, o, u',
      'Vần c, t, p',
      'Vần nh, ch, ng',
    ]);
  });

  it('do so in English as well', () => {
    setLanguage('en');
    for (const name of namesOnCards()) expect(name).not.toMatch(/^Letters/);
    expect(namesOnCards()[4]).toBe('Rhymes in n and m');
  });
});
