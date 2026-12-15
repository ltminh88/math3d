// A child's finger often slips a little on the glass, and the browser only
// counts a very short travel (about 15px) as a tap that earns a click. A
// slip no farther than this, released back on its own word or picture cell,
// is the tap the child meant — select the cell instead of swallowing it.
export const SLIPPED_TAP_MAX_PX = 32;

// Past this travel a press is a drag or a slip, not a plain tap: the word
// column starts drawing its line, and the picture column stops expecting
// the browser's own click to select the cell.
export const DRAG_THRESHOLD_PX = 8;

interface CellRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** True when a press travelled little and ended back on its own cell. */
export function isSlippedTap(
  travelPx: number,
  point: { x: number; y: number },
  ownCell: CellRect | undefined,
): boolean {
  if (travelPx > SLIPPED_TAP_MAX_PX || !ownCell) return false;
  return (
    point.x >= ownCell.left &&
    point.x <= ownCell.right &&
    point.y >= ownCell.top &&
    point.y <= ownCell.bottom
  );
}

const SUPPRESS_CLICK_MS = 500;

/**
 * One column's click-suppression flag. A drag or slipped tap arms it so the
 * click that may still follow cannot toggle the selection back off; it
 * expires on its own because a longer slip earns no click at all. A fresh
 * press in the same column clears it — that press is a real tap.
 */
export interface SuppressClickFlag {
  arm(): void;
  clear(): void;
  consume(): boolean;
  destroy(): void;
}

export function createSuppressClickFlag(): SuppressClickFlag {
  let value = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    arm() {
      value = true;
      clearTimeout(timer);
      timer = setTimeout(() => {
        value = false;
      }, SUPPRESS_CLICK_MS);
    },
    clear() {
      value = false;
    },
    consume() {
      const armed = value;
      value = false;
      return armed;
    },
    destroy() {
      clearTimeout(timer);
    },
  };
}

export interface PictureSlipHooks {
  isActive(): boolean;
  onSlippedPictureTap?(picture: string): void;
}

export interface PictureSlipTap {
  /** True when the last pointerup on a picture was a slipped tap — swallow its click. */
  consumeSuppressClick(): boolean;
  destroy(): void;
}

/**
 * Picture cells are not drag starts, so this only watches for a short slip
 * released back on the same cell and reports it as the tap it was meant to
 * be. No line is drawn and the selection made before the slip is untouched,
 * so the matcher acts on it exactly as a plain tap would.
 */
export function mountPictureSlipTap(
  pictureButtons: ReadonlyMap<string, HTMLButtonElement>,
  hooks: PictureSlipHooks,
  doc: Document,
): PictureSlipTap {
  let press: { picture: string; pointerId: number; x: number; y: number; max: number } | null =
    null;
  const suppressClick = createSuppressClickFlag();
  const cleanups: (() => void)[] = [];

  const end = (event: PointerEvent, released: boolean): void => {
    if (!press || event.pointerId !== press.pointerId) return;
    const { picture, x, y, max } = press;
    press = null;
    doc.removeEventListener('pointermove', onMove);
    doc.removeEventListener('pointerup', onUp);
    doc.removeEventListener('pointercancel', onCancel);
    if (!released) return;
    const travelPx = Math.max(max, Math.hypot(event.clientX - x, event.clientY - y));
    const button = pictureButtons.get(picture);
    if (travelPx <= DRAG_THRESHOLD_PX || button?.disabled) return;
    if (
      !isSlippedTap(
        travelPx,
        { x: event.clientX, y: event.clientY },
        button?.getBoundingClientRect(),
      )
    )
      return;
    // Swallow the click that may still follow, so it cannot toggle back off.
    suppressClick.arm();
    hooks.onSlippedPictureTap?.(picture);
  };
  const onMove = (event: PointerEvent): void => {
    if (!press || event.pointerId !== press.pointerId) return;
    press.max = Math.max(press.max, Math.hypot(event.clientX - press.x, event.clientY - press.y));
  };
  const onUp = (event: PointerEvent): void => end(event, true);
  const onCancel = (event: PointerEvent): void => end(event, false);

  for (const [picture, button] of pictureButtons) {
    const onDown = (event: PointerEvent): void => {
      suppressClick.clear();
      if (!hooks.isActive() || button.disabled || press) return;
      press = {
        picture,
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        max: 0,
      };
      doc.addEventListener('pointermove', onMove);
      doc.addEventListener('pointerup', onUp);
      doc.addEventListener('pointercancel', onCancel);
    };
    button.addEventListener('pointerdown', onDown);
    cleanups.push(() => button.removeEventListener('pointerdown', onDown));
  }

  return {
    consumeSuppressClick() {
      return suppressClick.consume();
    },
    destroy() {
      doc.removeEventListener('pointermove', onMove);
      doc.removeEventListener('pointerup', onUp);
      doc.removeEventListener('pointercancel', onCancel);
      for (const cleanup of cleanups) cleanup();
      suppressClick.destroy();
    },
  };
}
