// A windows round is answered on the number pad, whose own display the city hides. The number the
// child types stands in the sum instead, like in the forest and the tower: typing must be seen.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { created, FakeElement, must, stubDom } from '../shared/level-controller-test-harness';
import { CityPanel } from './city-panel';
import type { CityRound } from './city-round-flow';
import { cityStrings } from './city-strings';

const ROUND = {
  kind: 'windows',
  factKey: '6x7',
  table: 6,
  other: 7,
  product: 42,
  houses: [],
  parcels: [],
} as unknown as CityRound;

function mountWindowsRound(): CityPanel {
  const nothing = () => {};
  const panel = new CityPanel(new FakeElement() as never, cityStrings(defineStrings), {
    onChoice: nothing,
    onLight: nothing,
    onHint: nothing,
    onNext: nothing,
    onSubmit: nothing,
  });
  panel.showRound(ROUND, 1, 5, 'Có tất cả bao nhiêu cửa sổ?', '');
  return panel;
}

function press(key: string): void {
  must(
    created.find((node) => node.className.startsWith('kit-pad__key') && node.textContent === key),
    `key ${key}`,
  ).click();
}

describe('the number typed in a windows round', () => {
  beforeEach(() => stubDom());
  afterEach(() => {
    created.length = 0;
    vi.unstubAllGlobals();
  });

  it('stands in the sum in place of the question mark', () => {
    const panel = mountWindowsRound();
    expect(panel.equation.textContent).toBe('6 × 7 = ?');
    press('4');
    expect(panel.equation.textContent).toBe('6 × 7 = 4');
    press('5');
    expect(panel.equation.textContent).toBe('6 × 7 = 45');
    press('⌫');
    expect(panel.equation.textContent).toBe('6 × 7 = 4');
  });

  it('gives its place back to the question mark when the pad is cleared', () => {
    const panel = mountWindowsRound();
    press('4');
    panel.clearPad();
    expect(panel.equation.textContent).toBe('6 × 7 = ?');
  });

  it('no longer changes the sum of a finished round', () => {
    const panel = mountWindowsRound();
    panel.equation.textContent = '6 × 7 = 42';
    panel.setAnswered(true);
    press('9');
    expect(panel.equation.textContent).toBe('6 × 7 = 42');
  });
});
