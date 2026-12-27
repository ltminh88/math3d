// What stands on a block of stages. The letters of the English stages are wrapped as "Chữ A–D"; the
// maths stages have whole names, and their blocks may have gaps where a stage is still being written.
import { afterAll, describe, expect, it, vi } from 'vitest';
import type { EnglishHomeBlock, EnglishHomeCard } from './english-home-stage-cards';
import { type FakeElement, stubPage } from './home-page-fake-dom';

stubPage();
afterAll(() => vi.unstubAllGlobals());
const { renderEnglishHomeBlock } = await import('./english-home-stage-block');

const card = (stage: number, name: string): EnglishHomeCard => ({
  stage,
  name,
  stars: 1,
  starsText: '★☆☆',
  status: 'completed',
  next: false,
  enterable: true,
  lockHint: false,
});
const block = (...cards: EnglishHomeCard[]): EnglishHomeBlock => ({
  from: 1,
  to: 6,
  passed: 1,
  stars: 1,
  open: true,
  cards,
});
const view = { title: 'Khối 1', expanded: true, onToggle: () => {}, onEnterStage: () => {} };
const render = (...args: Parameters<typeof renderEnglishHomeBlock>) =>
  renderEnglishHomeBlock(...args) as unknown as FakeElement;
const textsOn = (shown: FakeElement) =>
  shown.querySelectorAll('.english-home-card').map((one) => ({
    label: one.getAttribute('aria-label'),
    name: one.children.find(({ tagName }) => tagName === 'strong')?.textContent,
  }));

describe('the name on a stage card', () => {
  it('is the letters of the stage when the page gives no other', () => {
    expect(textsOn(render(block(card(1, 'A–D')), view))).toEqual([
      { label: 'Chữ A–D, 1 sao', name: 'Chữ A–D' },
    ]);
  });

  it('is the name the page gives, for the eye and for the ear', () => {
    const shown = render(block(card(1, 'Đếm đến 5')), { ...view, nameOf: ({ name }) => name });
    expect(textsOn(shown)).toEqual([{ label: 'Đếm đến 5, 1 sao', name: 'Đếm đến 5' }]);
  });
});

describe('the count on a block', () => {
  it('is out of the stages a child can see', () => {
    const shown = render(block(card(1, 'A'), card(2, 'B'), card(4, 'C')), view);
    expect(shown.querySelector('.english-home-block-meta')?.textContent).toBe('1/3 chặng · 1 sao');
  });
});
