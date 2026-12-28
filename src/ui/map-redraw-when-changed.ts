// When the big map is drawn again. It is a still picture with one pulsing circle
// round the child's arrow, so drawing it every frame only heats the machine: it is
// drawn when something in it changes — the frame, the chosen place, the progress,
// the language, a font arriving late — or, for the pulse, at most ten times a
// second, and on a slow machine at most once per five frames, so one whole-map
// draw never follows straight on another. With reduced motion the circle stands
// still and nothing redraws.

import type { MapDrawState } from '../map/map-render';

/** Everything the whole map shows, as one string: a change in it is a redraw. */
export function mapShownAs(
  canvas: HTMLCanvasElement,
  state: MapDrawState,
  language: string,
): string {
  return [
    canvas.clientWidth,
    canvas.clientHeight,
    Math.min(devicePixelRatio || 1, 2),
    state.selected ?? '',
    state.bridge,
    state.questComplete,
    state.player.x,
    state.player.z,
    state.player.facing,
    state.milo.x,
    state.milo.z,
    language,
  ].join('|');
}

export interface MapRedraw {
  /** Whether the map, showing `shownAs` at `now`, is drawn again. */
  due(shownAs: string, now: number): boolean;
  /** The map was drawn showing `shownAs` at `now`. */
  drawn(shownAs: string, now: number): void;
  /** Forget the last draw, so the next frame draws whatever it shows. */
  forget(): void;
}

export function createMapRedraw(): MapRedraw {
  let drawnAs = '';
  let drawnAt = 0;
  let fontsArrived = false;
  let slowest = 0;
  let seenAt = performance.now();
  // This module loads wherever the map overlay does, tests included, where there
  // may be no window at all: no motion query means the circle may pulse.
  const stillCircle =
    typeof matchMedia === 'function'
      ? matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };
  // Place names are written in Nunito: a font arriving after the first draw must
  // not leave them in the fallback until something else changes.
  const fonts = typeof document === 'undefined' ? undefined : document.fonts;
  fonts?.ready
    .then(() => {
      fontsArrived = true;
    })
    .catch(() => {});
  fonts?.addEventListener('loadingdone', () => {
    fontsArrived = true;
  });
  return {
    due(shownAs, now) {
      slowest = Math.max(slowest, now - seenAt);
      seenAt = now;
      // A minute in another app is one very long frame: the circle never waits longer than this.
      const rest = Math.min(2000, Math.max(100, 5 * slowest));
      const pulseDue = !stillCircle.matches && now - drawnAt >= rest;
      return shownAs !== drawnAs || fontsArrived || pulseDue;
    },
    drawn(shownAs, now) {
      drawnAs = shownAs;
      drawnAt = now;
      fontsArrived = false;
      slowest = 0;
    },
    forget() {
      drawnAs = '';
      seenAt = performance.now();
    },
  };
}
