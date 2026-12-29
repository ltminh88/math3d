// The build card: three rows of cards, one tap in each row, and the syllable they join to
// standing big above them as it is spelled out. Tone cards draw the mark big on a dashed box
// with its name small underneath; the ngang card says không dấu.
import { afterAll, describe, expect, it, vi } from 'vitest';
import { element, type FakeElement, stubPage } from '../english/home-page-fake-dom';

stubPage();
afterAll(() => vi.unstubAllGlobals());
const { renderBuildCard } = await import('./build-syllable-card');

const build = {
  initial: 'c',
  rhyme: 'a',
  tone: 'sac' as const,
  initials: ['c', 'b', 'đ'],
  rhymes: ['a', 'o', 'ư'],
  tones: ['ngang', 'sac', 'huyen'] as const,
};

describe('the build card', () => {
  it('joins the three tapped cards and answers once complete', () => {
    const host = element('host');
    const answered = vi.fn();
    renderBuildCard(host as unknown as HTMLElement, build, answered);
    const cards = host.querySelectorAll('.viet1-build-card');
    expect(cards.slice(0, 6).map((card) => card.textContent)).toEqual([
      'c',
      'b',
      'đ',
      'a',
      'o',
      'ư',
    ]);
    expect(host.querySelectorAll('.viet1-tone-mark').map((mark) => mark.textContent)).toEqual([
      '◌',
      '◌́',
      '◌̀',
    ]);
    expect(host.querySelectorAll('.viet1-tone-name').map((name) => name.textContent)).toEqual([
      'không dấu',
      'sắc',
      'huyền',
    ]);
    // The shared order helpers play it: tiles in the bank, named by their tile, then done.
    const bank = host.querySelector('.kit-order__bank') as FakeElement;
    expect(bank).toBeTruthy();
    const tiles = bank.querySelectorAll('.kit-order__tile');
    expect(tiles).toHaveLength(9);
    expect(tiles.map((tile) => tile.dataset.tile)).toEqual([
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
    ]);
    expect(tiles.map((tile) => tile.getAttribute('aria-label'))).toEqual([
      'c',
      'b',
      'đ',
      'a',
      'o',
      'ư',
      'không dấu',
      'sắc',
      'huyền',
    ]);
    expect(host.querySelector('.kit-order__done')).toBeTruthy();
    const shown = () => host.querySelector('.viet1-build-shown')?.textContent;
    cards[0]?.click();
    expect(shown()).toBe('c');
    cards[3]?.click();
    expect(shown()).toBe('ca');
    expect(answered).not.toHaveBeenCalled();
    cards[7]?.click();
    expect(shown()).toBe('cá');
    const check = host.querySelector('.viet1-build-check') as FakeElement;
    check.click();
    expect(answered).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('a wrong joining answers false', () => {
    const host = element('host');
    const answered = vi.fn();
    renderBuildCard(host as unknown as HTMLElement, build, answered);
    const cards = host.querySelectorAll('.viet1-build-card');
    cards[1]?.click();
    cards[3]?.click();
    cards[7]?.click();
    (host.querySelector('.viet1-build-check') as FakeElement).click();
    expect(answered).toHaveBeenCalledExactlyOnceWith(false);
  });
});
