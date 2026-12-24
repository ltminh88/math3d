// The iPad panel spec's own measures beside the sweep's: parts of a drawing outside the drawing's
// own box, the tallest empty band of a panel, which hides the scene for nothing, how wide its
// picture is, and how much of their row the answers to choose from fill.
import { measurePanelInPage, type SweepRecord } from './level-states-sweep-drive';

export interface IpadRecord extends SweepRecord {
  /** The tallest band of the panel that holds no word, button or picture, in px. */
  emptyBand: number;
  /** The widest picture, in px. */
  picWidth: number;
  /** How much of their row the answers to choose from reach across, up to 1; 1 without any. */
  answersReach: number;
}

type IpadExtras = Pick<IpadRecord, 'emptyBand' | 'picWidth' | 'answersReach'> & {
  escapedPictureParts: number;
};

function ipadExtrasInPage(level: string): IpadExtras {
  const reasoning = document.querySelector('.reasoning-round');
  const panel =
    reasoning && reasoning.getBoundingClientRect().height > 0
      ? reasoning
      : document.querySelector(`.${level}-panel`);
  if (!panel) return { escapedPictureParts: 0, emptyBand: 0, picWidth: 0, answersReach: 1 };
  let escapedPictureParts = 0;
  let picWidth = 0;
  for (const svg of panel.querySelectorAll('svg')) {
    if (!svg.checkVisibility()) continue;
    const box = svg.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) continue;
    picWidth = Math.max(picWidth, box.width);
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
  let answersReach = 1;
  const row = panel.querySelector('.kit-step:last-child .kit-choices');
  const answers = [...(row?.querySelectorAll('button') ?? [])].map((b) =>
    b.getBoundingClientRect(),
  );
  if (row && answers.length > 0) {
    const reach =
      Math.max(...answers.map((r) => r.right)) - Math.min(...answers.map((r) => r.left));
    answersReach = reach / row.getBoundingClientRect().width;
  }
  return { escapedPictureParts, emptyBand, picWidth, answersReach };
}

/** Both measures as the source of one function, which the sweep runs inside the page. */
export const IPAD_MEASURE_SOURCE = `(level) => ({
  ...(${measurePanelInPage.toString()})(level),
  ...(${ipadExtrasInPage.toString()})(level),
})`;
