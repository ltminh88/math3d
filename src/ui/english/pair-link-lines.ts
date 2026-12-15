// Pair link lines: the SVG overlay drawing the workbook-style connector between a
// word cell and its picture cell, in the gap between the columns so it never covers
// a button's face. The overlay also owns the drag: pointerdown on a word cell starts
// it, a move past the threshold turns it into a drag, and pointerup drops on the
// picture under the pointer, or nowhere. A short slip released back on its own word
// or picture cell counts as the tap it was meant to be and selects it instead. Positions
// come from getBoundingClientRect, redrawn when cells move. Tap stays the primary
// path (WCAG 2.5.7): every cell is a real <button>.

import { isSlippedTap, mountPictureSlipTap } from './pair-link-slip';
import type {
  DragState,
  DrawnLine,
  LineKind,
  PairLinkHooks,
  PairLinkLines,
} from './pair-link-types';

export type { PairLinkHooks, PairLinkLines } from './pair-link-types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const DRAG_THRESHOLD_PX = 8;
const FLASH_MS = 1500; // long enough for a child to see the red flash
const SUPPRESS_CLICK_MS = 500;

export function mountPairLinks(
  columns: HTMLElement,
  wordButtons: ReadonlyMap<string, HTMLButtonElement>,
  pictureButtons: ReadonlyMap<string, HTMLButtonElement>,
  hooks: PairLinkHooks,
  doc: Document,
): PairLinkLines {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'english-pair-links');
  svg.setAttribute('aria-hidden', 'true');
  columns.appendChild(svg);

  const lines: DrawnLine[] = [];
  const flashTimers: ReturnType<typeof setTimeout>[] = [];
  let suppressClick = false;
  let suppressTimer: ReturnType<typeof setTimeout> | undefined;
  let drag: DragState | null = null;

  const newLine = (word: string, picture: string | null, kind: LineKind): DrawnLine => {
    const el = doc.createElementNS(SVG_NS, 'line');
    el.setAttribute('class', kind === 'link' ? '' : kind);
    svg.appendChild(el);
    const line: DrawnLine = { word, picture, kind, endX: null, endY: null, el };
    lines.push(line);
    return line;
  };

  const place = (line: DrawnLine): void => {
    const wordButton = wordButtons.get(line.word);
    if (!wordButton) return;
    const col = columns.getBoundingClientRect();
    const from = wordButton.getBoundingClientRect();
    const x1 = from.right - col.left;
    const y1 = from.top + from.height / 2 - col.top;
    let x2 = line.endX === null ? x1 : line.endX - col.left;
    let y2 = line.endY === null ? y1 : line.endY - col.top;
    if (line.endX === null && line.picture !== null) {
      const to = pictureButtons.get(line.picture)?.getBoundingClientRect();
      if (!to) return;
      x2 = to.left - col.left;
      y2 = to.top + to.height / 2 - col.top;
    }
    line.el.setAttribute('x1', String(x1));
    line.el.setAttribute('y1', String(y1));
    line.el.setAttribute('x2', String(x2));
    line.el.setAttribute('y2', String(y2));
  };

  const redraw = (): void => {
    for (const line of lines) place(line);
  };
  const removeLine = (line: DrawnLine): void => {
    line.el.remove();
    const at = lines.indexOf(line);
    if (at >= 0) lines.splice(at, 1);
  };

  const resizeObserver = new ResizeObserver(redraw);
  resizeObserver.observe(columns);
  // A viewport resize can move cells without resizing anything: redraw too.
  doc.defaultView?.addEventListener('resize', redraw);
  // A pressed cell sits 2px lower (:active) and slides back when disabled; the
  // line placed at drop follows once that transform transition ends.
  const onTransitionEnd = (event: TransitionEvent): void => {
    if (event.propertyName === 'transform') redraw();
  };
  columns.addEventListener('transitionend', onTransitionEnd);

  /** Shared pointerup/cancel cleanup; only a real drop reports to the matcher. */
  const endDrag = (event: PointerEvent, dropped: boolean): void => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const { word, moved, line } = drag;
    const travelPx = Math.max(
      drag.maxTravelPx,
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY),
    );
    drag = null;
    doc.removeEventListener('pointermove', onPointerMove);
    doc.removeEventListener('pointerup', onPointerUp);
    doc.removeEventListener('pointercancel', onPointerCancel);
    if (line) removeLine(line);
    wordButtons.get(word)?.classList.remove('selected');
    if (!moved || !dropped) return;
    // Still swallow the click after this release, so a slipped tap below
    // is not toggled straight back off by it.
    suppressClick = true;
    clearTimeout(suppressTimer);
    suppressTimer = setTimeout(() => {
      suppressClick = false;
    }, SUPPRESS_CLICK_MS);
    const own = wordButtons.get(word)?.getBoundingClientRect();
    if (
      !wordButtons.get(word)?.disabled &&
      isSlippedTap(travelPx, { x: event.clientX, y: event.clientY }, own)
    ) {
      hooks.onSlippedTap?.(word);
      return;
    }
    const target = doc.elementFromPoint(event.clientX, event.clientY);
    const picture = target?.closest('[data-pair-picture]') as HTMLElement | null;
    hooks.onDrop(word, picture?.dataset.pairPicture ?? null);
  };
  const onPointerMove = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const travelPx = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    drag.maxTravelPx = Math.max(drag.maxTravelPx, travelPx);
    const moved = travelPx > DRAG_THRESHOLD_PX;
    if (!drag.moved && !moved) return;
    if (!drag.moved) {
      drag.moved = true;
      hooks.onDragStart(drag.word);
      wordButtons.get(drag.word)?.classList.add('selected');
      drag.line = newLine(drag.word, null, 'drag');
    }
    if (drag.line) {
      drag.line.endX = event.clientX;
      drag.line.endY = event.clientY;
      place(drag.line);
    }
  };
  const onPointerUp = (event: PointerEvent): void => endDrag(event, true);
  const onPointerCancel = (event: PointerEvent): void => endDrag(event, false);

  for (const [word, button] of wordButtons) {
    button.addEventListener('pointerdown', (event: PointerEvent) => {
      suppressClick = false;
      if (!hooks.isActive() || button.disabled || drag) return;
      const { clientX, clientY, pointerId } = event;
      drag = {
        word,
        pointerId,
        startX: clientX,
        startY: clientY,
        moved: false,
        maxTravelPx: 0,
        line: null,
      };
      doc.addEventListener('pointermove', onPointerMove);
      doc.addEventListener('pointerup', onPointerUp);
      doc.addEventListener('pointercancel', onPointerCancel);
    });
  }
  const pictureSlip = mountPictureSlipTap(pictureButtons, hooks, doc);

  return {
    link(word, picture) {
      if (lines.some((l) => l.kind === 'link' && l.word === word)) return;
      place(newLine(word, picture, 'link'));
    },
    flash(word, picture) {
      const line = newLine(word, picture, 'flash');
      place(line);
      flashTimers.push(setTimeout(() => removeLine(line), FLASH_MS));
    },
    consumeSuppressClick() {
      const value = suppressClick || pictureSlip.consumeSuppressClick();
      suppressClick = false;
      return value;
    },
    destroy() {
      doc.removeEventListener('pointermove', onPointerMove);
      doc.removeEventListener('pointerup', onPointerUp);
      doc.removeEventListener('pointercancel', onPointerCancel);
      resizeObserver.disconnect();
      doc.defaultView?.removeEventListener('resize', redraw);
      columns.removeEventListener('transitionend', onTransitionEnd);
      pictureSlip.destroy();
      for (const timer of flashTimers) clearTimeout(timer);
      clearTimeout(suppressTimer);
      svg.remove();
    },
  };
}
