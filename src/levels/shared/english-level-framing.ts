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

/** The one media query that decides whether the phone island band
 * exists. The panel stylesheet carries the same query in CSS (it cannot
 * import this), and every script reader — the overflow guard, the camera
 * framing — asks matchMedia with this string, so they can never split
 * at a fractional viewport height. */
export function bandMediaQuery(bandMinHeight: number): string {
  return `(max-width: 760px) and (min-height: ${bandMinHeight}px)`;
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
  /** Whether the band media query matches right now, read by the caller
   * from the same matchMedia the panel CSS answers to. The canvas size
   * alone cannot decide it: clientHeight rounds, so at a viewport height
   * in [838.5, 839) the canvas reads 839 while the CSS band is absent,
   * and framing for a band that is not there puts the islet's lower half
   * behind the panel. */
  readonly bandActive?: boolean;
}): LevelFraming {
  const { size, panelBox, canvasBox, panelShown, bandTop, bandActive } = input;
  const wide = panelShown && isSidePanel(panelBox, canvasBox);
  const band = bandTop !== undefined && bandActive === true && !wide;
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

/**
 * Whether the asking panel covers the scene whole, measured from the live
 * boxes: a full-width dock that starts at the guide line (top 140 on a
 * phone) and runs to the bottom. The strip above it still holds the islet
 * and the child (the camera frames them there), and the panel itself is
 * frosted glass, so the scene shows through and around it — this only says
 * a settled scene behind it need not be redrawn; while the child moves or
 * settles, englishSceneWantsRender still draws. The island band (panel top
 * 252), every side panel (tablet, desktop, phone landscape) and the bottom
 * done card leave more scene visible and return false. The margins are the
 * panel's own 12 px phone insets, rounded up.
 */
export function panelCoversScene(panelBox: FramingBox, canvasBox: FramingBox): boolean {
  return (
    panelBox.left - canvasBox.left <= 16 &&
    canvasBox.right - panelBox.right <= 16 &&
    panelBox.top - canvasBox.top <= 160 &&
    canvasBox.bottom - panelBox.bottom <= 16
  );
}

/**
 * Whether drawing the English scene is worth it this frame: always while
 * the done card shows, the child is still moving or settling after a leg
 * (or a reduced-motion teleport has not been drawn), a zoom was just asked
 * for, or the panel is hidden; otherwise only while the panel leaves scene
 * visible. A covered, settled scene skips the draw (the host still owes
 * one frame on resize, context restore or returning to the tab, and
 * drawing resumes the frame the panel uncovers the scene).
 */
export function englishSceneWantsRender(input: {
  readonly panelBox: FramingBox;
  readonly canvasBox: FramingBox;
  readonly panelHidden: boolean;
  readonly done: boolean;
  readonly playerActive: boolean;
  readonly zoomedRecently: boolean;
}): boolean {
  if (input.done || input.playerActive || input.zoomedRecently || input.panelHidden) return true;
  return !panelCoversScene(input.panelBox, input.canvasBox);
}
