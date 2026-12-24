// "Bạn đặt tính lại 42 148 +" over "47 401" reads as two numbers. The step cards keep every sum in
// one piece; the lines around them (the remark, the hint, the story, the question of a level
// without cards) have to do the same in all the levels.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import { CavePanel } from '../cave/cave-panel';
import { renderCityHint } from '../city/city-hint-view';
import { CityPanel } from '../city/city-panel';
import { renderHint as renderForestHint } from '../forest/forest-hints';
import { ForestPanel } from '../forest/forest-panel';
import { renderGardenHint } from '../garden/garden-hints';
import { GardenPanel } from '../garden/garden-panel';
import { MarketPanel } from '../market/market-panel';
import { NumberfortPanel } from '../numberfort/numberfort-panel';
import { renderHint as renderTowerHint } from '../tower/tower-hints';
import { TowerPanel } from '../tower/tower-panel';
import { ValleyPanel } from '../valley/valley-panel';
import { WorkshopPanel } from '../workshop/workshop-panel';
import { FakeElement, stubDom } from './level-controller-test-harness';

const SUM = '42\u202F148 + 47\u202F401,';
const SENTENCE = `Bạn đặt tính lại ${SUM} tính từng hàng từ phải sang trái nhé.`;
/** Every text of a level is the sentence above. */
const strings = (() => SENTENCE) as never;

const line = (host: unknown) => host as FakeElement;
const sums = (host: unknown) =>
  line(host)
    .children.filter(({ className }) => className === 'kit-expr')
    .map(({ textContent }) => textContent);

beforeEach(stubDom);
afterEach(() => vi.unstubAllGlobals());

const PANELS = {
  cave: CavePanel,
  city: CityPanel,
  forest: ForestPanel,
  garden: GardenPanel,
  market: MarketPanel,
  numberfort: NumberfortPanel,
  tower: TowerPanel,
  valley: ValleyPanel,
  workshop: WorkshopPanel,
};
const mount = <P>(Panel: new (root: never, strings: never, handlers: never) => P): P =>
  new Panel(new FakeElement() as never, strings, {} as never);

describe('a sum in a line around the question', () => {
  for (const [level, Panel] of Object.entries(PANELS))
    it(`is one piece in the remark: ${level}`, () => {
      const panel = mount(Panel as never) as CavePanel;
      panel.setFeedback(SENTENCE, 'gentle');
      expect(sums(panel.feedback)).toEqual([SUM]);
      expect(panel.feedback.textContent).toBe(SENTENCE);
      expect(panel.feedback.className).toBe('feedback gentle');
    });

  it('is one piece in the hint of the levels with step cards', () => {
    for (const Panel of [CavePanel, MarketPanel, NumberfortPanel, WorkshopPanel]) {
      const panel = mount(Panel as never) as CavePanel;
      panel.showHint(2, SENTENCE);
      expect(sums(panel.hintArea), Panel.name).toEqual([SUM]);
    }
    const valley = mount(ValleyPanel);
    valley.showHint(SENTENCE, 2, false);
    expect(sums(valley.hintArea)).toEqual([SUM]);
    const area = new FakeElement();
    renderGardenHint(area as never, strings, 1, itemForSkill('pattern-add', mulberry32(1), 1), 0);
    expect(sums(area.children[0])).toEqual([SUM]);
  });

  it('is one piece in the hint of the levels with a scene', () => {
    const area = new FakeElement();
    renderCityHint(area as never, strings, { key: 'hintFive', params: {}, rung: 2 } as never);
    expect(sums(area.children[0]), 'city').toEqual([SUM]);
    renderForestHint(area as never, strings, 1, { kind: 'share' } as never);
    expect(sums(area.children[0]), 'forest').toEqual([SUM]);
    renderTowerHint(area as never, strings, 1, { eq: { x: 3, op: '×', y: 4, z: 12 } } as never);
    expect(sums(area.children[0]), 'tower').toEqual([SUM]);
  });

  it('is one piece in the story and the question', () => {
    const valley = mount(ValleyPanel);
    valley.showRound(0, 5, 'midpoint', SENTENCE, SENTENCE);
    expect(sums(valley.prompt)).toEqual([SUM]);
    expect(sums(valley.story)).toEqual([SUM]);
    const city = mount(CityPanel);
    const round = { kind: 'deliver', table: 6, other: 7, product: 42, houses: [] };
    city.showRound(round as never, 0, 5, SENTENCE, '');
    expect(sums(city.prompt)).toEqual([SUM]);
  });
});
