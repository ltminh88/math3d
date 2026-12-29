// The build card: three rows of cards, one tap in each row, and the syllable they join to
// standing big above them as it is spelled out. Tone cards draw the mark itself as svg
// strokes in a dashed box, its name small underneath; không dấu is an empty box.
import { afterAll, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { element, type FakeElement, stubPage } from '../english/home-page-fake-dom';

stubPage();
afterAll(() => vi.unstubAllGlobals());
const { createBuildSyllableStep } = await import('./build-syllable-step');

const step = {
  kind: 'order' as const,
  prompt: { key: '' },
  tiles: ['c', 'b', 'đ', 'a', 'o', 'ư', 'không dấu', 'sắc', 'huyền'].map((word) => ({
    key: 'word',
    params: { word },
  })),
  answer: [0, 3, 7],
  rows: {
    initials: ['c', 'b', 'đ'],
    rhymes: ['a', 'o', 'ư'],
    tones: ['không dấu', 'sắc', 'huyền'],
  },
};

const allText = (node: FakeElement): string =>
  node.textContent + node.children.map(allText).join('');

describe('the build card', () => {
  it('joins the three tapped cards and answers once complete', () => {
    const answered = vi.fn();
    const widget = createBuildSyllableStep(step, answered, document);
    const host = element('host');
    host.append(widget.element as unknown as FakeElement);
    const cards = host.querySelectorAll('.viet1-build-card');
    expect(cards.slice(0, 6).map((card) => card.textContent)).toEqual([
      'c',
      'b',
      'đ',
      'a',
      'o',
      'ư',
    ]);
    // Tone marks are drawn, not typed: không dấu an empty box, the others svg strokes at
    // least 24 px tall, and no dotted circle anywhere.
    const marks = host.querySelectorAll('.viet1-tone-mark');
    expect(marks).toHaveLength(3);
    expect(marks[0]?.children).toHaveLength(0);
    for (const mark of marks.slice(1)) {
      const svg = mark.children[0] as FakeElement;
      expect(svg.tagName).toBe('svg');
      expect(Number(svg.getAttribute('height'))).toBeGreaterThanOrEqual(24);
      expect(svg.children.length).toBeGreaterThan(0);
      expect(svg.children[0]?.getAttribute('d') ?? svg.children[0]?.getAttribute('r')).toBeTruthy();
    }
    expect(allText(host)).not.toContain('◌');
    expect(host.querySelectorAll('.viet1-tone-name').map((name) => name.textContent)).toEqual([
      'không dấu',
      'sắc',
      'huyền',
    ]);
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
    (host.querySelector('.viet1-build-check') as FakeElement).click();
    expect(answered).toHaveBeenCalledExactlyOnceWith([0, 3, 7]);
  });

  it('the done button and row labels follow the page language', () => {
    setLanguage('en');
    try {
      const widget = createBuildSyllableStep(step, vi.fn(), document);
      const host = element('host');
      host.append(widget.element as unknown as FakeElement);
      expect(host.querySelector('.viet1-build-check')?.textContent).toBe('Done');
      expect(
        host.querySelectorAll('.viet1-build-row').map((row) => row.getAttribute('aria-label')),
      ).toEqual(['First sound', 'Rhyme', 'Tone']);
    } finally {
      setLanguage('vi');
    }
  });

  it('a wrong joining is marked on the rows that differ', () => {
    const widget = createBuildSyllableStep(step, vi.fn(), document);
    const host = element('host');
    host.append(widget.element as unknown as FakeElement);
    const cards = host.querySelectorAll('.viet1-build-card');
    cards[1]?.click();
    cards[3]?.click();
    cards[7]?.click();
    widget.markWrong();
    expect(cards[1]?.className).toContain('viet1-build-wrong');
    expect(cards[3]?.className).not.toContain('viet1-build-wrong');
    expect(cards[7]?.className).not.toContain('viet1-build-wrong');
  });

  it('tone marks are drawn in their true shape, big in the 28 px box', () => {
    const strokes: Record<string, string> = {
      huyền: 'M5 5 L18 18',
      sắc: 'M5 18 L18 5',
      hỏi: 'M7.5 8 C8 3.5 16.5 3.5 16.5 8.5 C16.5 13 12 12.5 12 19',
      ngã: 'M4 15 C6 7.5 9.5 8 12 12 C14.5 16 18 16.5 20 9',
    };
    for (const [name, d] of Object.entries(strokes)) {
      const widget = createBuildSyllableStep(
        { ...step, rows: { ...step.rows, tones: [name, 'không dấu', 'nặng'] } },
        vi.fn(),
        document,
      );
      const host = element('host');
      host.append(widget.element as unknown as FakeElement);
      const marks = host.querySelectorAll('.viet1-tone-mark');
      const svg = marks[0]?.children[0] as FakeElement;
      expect(svg.getAttribute('viewBox'), name).toBe('2 2 20 20');
      expect(svg.getAttribute('width'), name).toBe('28');
      expect(svg.getAttribute('height'), name).toBe('28');
      const path = svg.children[0] as FakeElement;
      expect(path.getAttribute('d'), name).toBe(d);
      expect(path.getAttribute('stroke-width'), name).toBe('3');
      expect(path.getAttribute('stroke-linejoin'), name).toBe('round');
      const dot = ((marks[2] as FakeElement).children[0] as FakeElement).children[0] as FakeElement;
      expect(dot.getAttribute('r'), 'nặng').toBe('4.5');
    }
  });
});
