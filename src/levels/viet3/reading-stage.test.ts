// What a reading stage changes of the shared run: its two texts, its own card, the text in front of
// the questions, and a screen that does not go dark while the child reads.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { SmallElement } from '../../ui/kit/small-dom-for-tests';
import type { ReadingItem } from '../../viet3/reading-question';
import { STAGE1_STORIES } from '../../viet3/stories-stage1';
import type { LevelContext } from '../shared/level-types';
import type { ReasoningRoundPlan } from '../shared/reasoning-round-slot';

const h = vi.hoisted(() => ({ kept: [] as AbortSignal[], panes: [] as unknown[] }));
vi.mock('../../ui/kit/screen-wake-lock', () => ({
  keepScreenOn: (signal: AbortSignal) => h.kept.push(signal),
}));
vi.mock('./text-pane', () => ({
  createTextPane: (hints: SmallElement) => {
    const element = new SmallElement('section');
    const shown: string[] = [];
    h.panes.push({ hints, element, shown });
    return { element, show: (item: ReadingItem) => shown.push(item.text.title) };
  },
}));

const { readingStage } = await import('./reading-stage');

/** The castle's panel as far as the stage looks at it. */
class Part extends SmallElement {
  readonly front: unknown[] = [];
  before(element: unknown) {
    this.front.push(element);
  }
}
let questions: Part;
let hints: SmallElement;
const life = new AbortController();

function start() {
  const ui = { querySelector: (one: string) => (one === '.numberfort-hint' ? hints : null) };
  return readingStage(
    {
      stage: 1,
      ui,
      disposer: life,
      learning: { stats: () => ({}), rng: mulberry32(3) },
    } as unknown as LevelContext,
    STAGE1_STORIES,
  );
}
const show = (stage: ReturnType<typeof start>, plan: ReasoningRoundPlan) =>
  stage.onRoundShown?.({ closest: () => questions } as unknown as HTMLElement, plan);

beforeEach(() => {
  h.kept.length = 0;
  h.panes.length = 0;
  questions = new Part('div');
  hints = new SmallElement('div');
});

describe('a reading stage', () => {
  it('runs through two texts, four questions in a row about each, on a card of its own', () => {
    const { rounds, cardClass } = start();
    const titles = rounds.map(({ item }) => (item as ReadingItem).text.title);
    expect(titles).toHaveLength(8);
    expect(new Set(titles.slice(0, 4)).size).toBe(1);
    expect(new Set(titles.slice(4)).size).toBe(1);
    expect(titles[4]).not.toBe(titles[0]);
    expect(cardClass).toBe('viet3-reading-card');
  });

  it('puts one text in front of the questions and tells it of each of them', () => {
    const stage = start();
    for (const plan of stage.rounds) show(stage, plan);
    expect(h.panes).toHaveLength(1);
    const [pane] = h.panes as { hints: unknown; element: unknown; shown: string[] }[];
    expect(pane?.hints).toBe(hints);
    expect(questions.front).toEqual([pane?.element]);
    expect(pane?.shown).toEqual(stage.rounds.map(({ item }) => (item as ReadingItem).text.title));
  });

  it('leaves a question without a text to the card alone', () => {
    const stage = start();
    const plan = stage.rounds[0] as ReasoningRoundPlan;
    const { text: _text, told: _told, ...item } = plan.item as ReadingItem;
    show(stage, { ...plan, item });
    expect(h.panes).toEqual([]);
  });

  it('keeps the screen on while reading, and lets go at the card at the end', () => {
    const stage = start();
    expect(h.kept).toHaveLength(1);
    expect(h.kept[0]?.aborted).toBe(false);
    stage.onRunDone?.();
    expect(h.kept[0]?.aborted).toBe(true);
  });

  it('lets the screen go when the child leaves in the middle', () => {
    const leaving = new AbortController();
    const stage = readingStage(
      {
        stage: 1,
        ui: { querySelector: () => hints },
        disposer: leaving,
        learning: { stats: () => ({}), rng: mulberry32(3) },
      } as unknown as LevelContext,
      STAGE1_STORIES,
    );
    expect(stage).toBeDefined();
    leaving.abort();
    expect(h.kept[0]?.aborted).toBe(true);
  });
});
