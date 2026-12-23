// Keeps friends, baskets and the fruit pile in the room the cards leave. A child shares the fruit
// out in the scene, so it has to stay in sight on every screen: the cards are measured instead of
// guessed, for a new round, a turned screen, and a panel that grows with a hint or a remark.
import type { LevelContext } from '../shared/level-types';
import { type Room, roomBetweenCards } from '../shared/room-between-cards';
import type { ForestCamera } from './forest-camera';
import type { ForestCountLabels } from './forest-count-labels';
import type { ForestPanel } from './forest-panel';

/** CSS px per world unit: smaller than this a fruit is a dot. A panel that leaves less room while
 *  it grows covers a part of the clearing instead of shrinking it. */
const LEAST_SCALE = 23;
/** A fact family's panel covers a phone held sideways: the clearing is only its backdrop then. */
const BACKDROP_SCALE = 12;
const WHOLE_CANVAS: Room = { coverLeft: 0, coverTop: 0, coverRight: 0, coverBottom: 0, scale: 0 };

export interface ForestFraming {
  /** A new round, or a panel that comes or goes: the view takes whatever room there is. */
  frame(): void;
  resize(width: number, height: number): void;
}

export function frameForest(
  ctx: LevelContext,
  panel: ForestPanel,
  view: ForestCamera,
  labels: ForestCountLabels,
): ForestFraming {
  let size = { width: 1, height: 1 };

  const room = (): Room => {
    if (panel.panel.hidden) return WHOLE_CANVAS;
    const cards = [panel.panel, panel.guide, panel.progress].concat(
      ...ctx.ui.querySelectorAll<HTMLElement>('.level-leave, .level-zoom'),
    );
    const shown = cards.map((card) => card.getBoundingClientRect()).filter((box) => box.height > 0);
    const left = roomBetweenCards(ctx.canvas.getBoundingClientRect(), shown, view.subject);
    return left.scale < BACKDROP_SCALE ? WHOLE_CANVAS : left;
  };
  const take = ({ coverLeft, coverTop, coverRight, coverBottom }: Room): void => {
    view.setArea({ ...size, coverLeft, coverTop, coverRight, coverBottom });
    labels.place(view.camera);
  };

  const grown = new ResizeObserver(() => {
    const left = room();
    if (left.scale >= LEAST_SCALE) take(left);
  });
  grown.observe(panel.panel);
  grown.observe(panel.guide);
  ctx.disposer.onDispose(() => grown.disconnect());

  return {
    frame: () => take(room()),
    resize(width, height) {
      size = { width, height };
      labels.setSize(width, height);
      take(room());
    },
  };
}
