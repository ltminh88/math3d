// Every value-check scene by its neutral code, and the one wrapper that turns a code into
// the svg a board button shows. The drawings are the game's own; the pack never carries a
// picture, and no code, comment or string here says what a unit is about.
import { SCENES_U1_U2 } from './value-check-scenes-u1-u2';
import { SCENES_U3_U5 } from './value-check-scenes-u3-u5';
import { SCENES_U6_U7 } from './value-check-scenes-u6-u7';
import { SCENES_U9_U10 } from './value-check-scenes-u9-u10';
import { SCENES_U11 } from './value-check-scenes-u11';

/** Scene code → its drawing, in a 200×150 box. */
export const VALUE_CHECK_SCENE_ART: Readonly<Record<string, () => string>> = {
  ...SCENES_U1_U2,
  ...SCENES_U3_U5,
  ...SCENES_U6_U7,
  ...SCENES_U9_U10,
  ...SCENES_U11,
};

/**
 * One scene as an svg. The button around it carries the name a child or a screen reader
 * hears ("Hình 2"), so the drawing itself is hidden from assistive tech and its code never
 * reaches the page.
 */
export function valueCheckSceneSvg(code: string): string {
  const draw = VALUE_CHECK_SCENE_ART[code];
  if (!draw) throw new Error(`value-check: no drawing for scene ${code}`);
  return `<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false">${draw()}</svg>`;
}
