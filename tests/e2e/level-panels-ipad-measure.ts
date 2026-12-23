// The iPad panel spec's own measure: a stricter count of escaped picture parts (parts of a
// drawing outside the drawing's own box). Only level-panels-ipad.spec.ts uses this helper.
import { measurePanelInPage, type SweepMeasure } from './level-states-sweep-drive';

/**
 * The sweep measure with escapedPictureParts counted against each picture's
 * own box. Built as one self-contained function so the spec can serialize it
 * into the page exactly like measurePanelInPage.
 */
export const measureIpadPanelInPage = new Function(
  'level',
  `
  const base = (${measurePanelInPage.toString()});
  const result = base(level);
  const reasoning = document.querySelector('.reasoning-round');
  const panel =
    reasoning && reasoning.getBoundingClientRect().height > 0
      ? reasoning
      : document.querySelector('.' + level + '-panel');
  let escapedPictureParts = 0;
  if (panel) {
    for (const svg of panel.querySelectorAll('svg')) {
      if (!svg.checkVisibility()) continue;
      const box = svg.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      for (const part of svg.querySelectorAll('text, path, rect, circle, line, polygon, image')) {
        if (part.closest('defs, clipPath') || !part.checkVisibility()) continue;
        const r = part.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        if (
          r.left < box.left - 2 ||
          r.right > box.right + 2 ||
          r.top < box.top - 2 ||
          r.bottom > box.bottom + 2
        ) {
          escapedPictureParts += 1;
        }
      }
    }
  }
  result.escapedPictureParts = escapedPictureParts;
  return result;
  `,
) as (level: string) => SweepMeasure;
