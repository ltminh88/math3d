// Keeps the street, or the building whose windows are counted, in the room the cards leave: the
// cards are measured instead of guessed, for a new round, a turned screen, and a panel that grows
// with a hint or a remark.
import type { LevelContext } from '../shared/level-types';
import { createRoomChooser, type Room, roomInLevel } from '../shared/room-between-cards';
import type { CityCamera } from './city-camera';
import type { CityLabels } from './city-labels';
import type { CityPanel } from './city-panel';

const WHOLE_CANVAS: Room = { coverLeft: 0, coverTop: 0, coverRight: 0, coverBottom: 0, scale: 0 };

export interface CityFraming {
  /**
   * The subject, a card or the panel changed. A fresh frame (a new round) chooses its
   * room anew; a panel growing with a hint, or a turned screen, keeps its side.
   */
  frame(fresh?: boolean): void;
  resize(width: number, height: number): void;
  /** `card` (the celebration) stands in the panel's place from now on. */
  setCard(card: HTMLElement): void;
}

export function frameCity(
  ctx: LevelContext,
  panel: CityPanel,
  view: CityCamera,
  labels: CityLabels,
): CityFraming {
  let size = { width: 1, height: 1 };
  let main: HTMLElement = panel.panel;
  const chooser = createRoomChooser();

  const frame = (fresh = true): void => {
    const room = main.hidden
      ? WHOLE_CANVAS
      : roomInLevel(ctx, [main, panel.guide, panel.progress], view.subject, chooser, fresh);
    const { coverLeft, coverTop, coverRight, coverBottom } = room;
    view.setArea({ ...size, coverLeft, coverTop, coverRight, coverBottom });
    labels.place(view.camera);
  };

  const grown = new ResizeObserver(() => frame(false));
  grown.observe(panel.panel);
  grown.observe(panel.guide);
  ctx.disposer.onDispose(() => grown.disconnect());

  return {
    frame,
    resize(width, height) {
      size = { width, height };
      labels.setSize(width, height);
      frame(false);
    },
    setCard(card) {
      main = card;
      // It pops in scaled, so it is measured again when it has its size.
      card.addEventListener('animationend', () => frame(), { once: true });
      frame();
    },
  };
}
