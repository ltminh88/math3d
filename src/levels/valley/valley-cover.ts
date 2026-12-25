// Which canvas edges the valley panel (or the celebration card) covers, so the
// camera can frame the stone board in the part that stays free. A panel docked
// on the right — wide frames, and the narrower dock on short landscape phones —
// covers the right side however wide it is; a bottom sheet covers the bottom.

export interface CoverRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
}

export interface PanelCover {
  coverRight: number;
  coverBottom: number;
}

export function coverFor(
  box: CoverRect,
  canvas: CoverRect,
  shown: boolean,
  done: boolean,
): PanelCover {
  const visible = shown || done;
  const dockedRight =
    visible && box.left > canvas.left + canvas.width * 0.15 && box.top < canvas.top + 140;
  return {
    coverRight: dockedRight ? canvas.right - box.left + 8 : 0,
    coverBottom: visible && !dockedRight ? canvas.bottom - box.top + 8 : 0,
  };
}
