// The iPad panel spec's own measures beside the sweep's: parts of a drawing outside the drawing's
// own box, and the tallest empty band of a panel, which hides the scene for nothing.
import { measurePanelInPage, type SweepRecord } from './level-states-sweep-drive';

export interface IpadRecord extends SweepRecord {
  /** The tallest band of the panel that holds no word, button or picture, in px. */
  emptyBand: number;
}

function ipadExtrasInPage(level: string): { escapedPictureParts: number; emptyBand: number } {
  const reasoning = document.querySelector('.reasoning-round');
  const panel =
    reasoning && reasoning.getBoundingClientRect().height > 0
      ? reasoning
      : document.querySelector(`.${level}-panel`);
  if (!panel) return { escapedPictureParts: 0, emptyBand: 0 };
  let escapedPictureParts = 0;
  for (const svg of panel.querySelectorAll('svg')) {
    if (!svg.checkVisibility()) continue;
    const box = svg.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) continue;
    for (const part of svg.querySelectorAll('text, path, rect, circle, line, polygon, image')) {
      if (part.closest('defs, clipPath') || !part.checkVisibility()) continue;
      const r = part.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const outside =
        r.left < box.left - 2 ||
        r.right > box.right + 2 ||
        r.top < box.top - 2 ||
        r.bottom > box.bottom + 2;
      if (outside) escapedPictureParts += 1;
    }
  }
  const filled = [...panel.querySelectorAll('*')].flatMap((el) => {
    if (el.parentElement?.closest('svg') || !el.checkVisibility()) return [];
    const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim());
    if (!words && !el.matches('svg, button, .kit-pad__display, .kit-clock-setter__face')) return [];
    const r = el.getBoundingClientRect();
    return r.height > 0 ? [r] : [];
  });
  filled.sort((a, b) => a.top - b.top);
  const { top, bottom } = panel.getBoundingClientRect();
  let emptyBand = 0;
  let reached = top;
  for (const r of filled) {
    emptyBand = Math.max(emptyBand, r.top - reached);
    reached = Math.max(reached, r.bottom);
  }
  emptyBand = Math.round(Math.max(emptyBand, bottom - reached));
  return { escapedPictureParts, emptyBand };
}

/** Both measures as the source of one function, which the sweep runs inside the page. */
export const IPAD_MEASURE_SOURCE = `(level) => ({
  ...(${measurePanelInPage.toString()})(level),
  ...(${ipadExtrasInPage.toString()})(level),
})`;
