// How an English level frames its 3D scene around the question panel:
// the panel sits on the side (scene recedes to its left), docked at the
// bottom (scene above it), or under an island band on a phone (scene in
// the band, panel below it for the whole run). Pure box arithmetic, so
// the scene lifecycle only reads the live rects and hands them in.

export interface FramingBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface LevelFraming {
  readonly width: number;
  readonly height: number;
  readonly coverRight: number;
  readonly coverBottom: number;
  readonly coverTop: number;
}

/** Whether the panel sits on the side — the 3D scene recedes to its left —
 * rather than docked at the bottom. The old width-ratio check (panel <
 * 60% of the canvas) broke when the asking panel grew to 720 px: on iPad
 * landscape 720 < 1194 × 0.6 = 716.4 is false, so the island was squeezed
 * into the strip above the panel. A panel that starts far enough right
 * leaves a usable 3D strip on its left, whatever its width. */
export function isSidePanel(
  box: { left: number; top: number },
  canvas: { left: number; top: number },
): boolean {
  return box.left > canvas.left + 200 && box.top < canvas.top + 120;
}

/**
 * The area the camera frames into, given the panel's live box. `bandTop`
 * is the phone island band: the panel's top edge in px, held for the
 * whole run so the islet never jumps when a tall round's panel covers it
 * — the camera keeps framing into the band above that edge, below the
 * top bar (leave, zoom, guide chip own the first 64 px).
 */
export function levelFraming(input: {
  readonly size: { width: number; height: number };
  readonly panelBox: FramingBox;
  readonly canvasBox: FramingBox;
  readonly panelShown: boolean;
  readonly bandTop?: number;
  readonly bandMinHeight?: number;
}): LevelFraming {
  const { size, panelBox, canvasBox, panelShown, bandTop, bandMinHeight } = input;
  const wide = panelShown && isSidePanel(panelBox, canvasBox);
  const band =
    bandTop !== undefined && !wide && size.width <= 760 && size.height >= (bandMinHeight ?? 521);
  return {
    ...size,
    coverRight: wide ? canvasBox.right - panelBox.left + 8 : 0,
    coverBottom: band
      ? size.height - bandTop + 8
      : panelShown && !wide
        ? canvasBox.bottom - panelBox.top + 8
        : 0,
    coverTop: band ? 64 : 0,
  };
}
