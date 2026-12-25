// How much of a level's canvas its question panel covers, for the camera that frames the scene into
// what is left.

type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width'>;

export interface PanelCover {
  coverRight: number;
  coverBottom: number;
}

/** Air (px) between the scene and the panel. */
const GAP = 8;

/**
 * What `panel` takes from `canvas`: nothing while there is none, the strip at the right for a narrow
 * panel standing there, everything from its top edge down for a wide one. A narrow panel may hang
 * from the top or stand on the bottom and grow upwards: on a large iPad a short question leaves half
 * the height free above it, and the scene must not be squeezed into that half.
 */
export function panelCover(canvas: Box, panel: Box | undefined): PanelCover {
  if (!panel) return { coverRight: 0, coverBottom: 0 };
  const narrow = panel.width < canvas.width * 0.6;
  const hangs = panel.top < canvas.top + 120;
  const atTheRight = panel.left > canvas.left + canvas.width * 0.4;
  if (narrow && (hangs || atTheRight))
    return { coverRight: canvas.right - panel.left + GAP, coverBottom: 0 };
  return { coverRight: 0, coverBottom: canvas.bottom - panel.top + GAP };
}
