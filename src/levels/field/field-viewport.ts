// What the cards of the field leave free of its canvas, measured from the page.
import type { FieldViewport } from './field-stage';

/** What the HUD covers of the canvas: speech line on top, panel below (portrait) or right. */
export function measureFieldViewport(
  canvas: HTMLElement,
  hud: { speech: HTMLElement; panel: HTMLElement },
  width: number,
  height: number,
): FieldViewport {
  const area = canvas.getBoundingClientRect();
  const speech = hud.speech.getBoundingClientRect();
  const panel = hud.panel.getBoundingClientRect();
  const below = panel.width > area.width * 0.6;
  return {
    width,
    height,
    top: Math.max(0, speech.bottom - area.top),
    bottom: below ? Math.max(0, area.bottom - panel.top) : 0,
    right: below ? 0 : Math.max(0, area.right - panel.left),
  };
}
