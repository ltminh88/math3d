// Pair link lines: the SVG overlay that draws the workbook-style
// connector between a word cell and its picture cell in match-pairs. Lines
// run from the word's right edge to the picture's left edge, so they live in
// the gap between the two columns and never cover a button's face. The
// overlay also owns the drag: pointerdown on a word cell starts it, a move
// past the threshold turns it into a drag, and pointerup drops on the
// picture under the pointer, or nowhere. Positions come from
// getBoundingClientRect and are redrawn when the cells move. Tap stays the
// primary path (WCAG 2.5.7): every cell is a real <button>.
export interface PairLinkHooks {
  isActive(): boolean;
  onDragStart(word: string): void;
  /** Picture key under the pointer, or null when released outside. */
  onDrop(word: string, picture: string | null): void;
}

export interface PairLinkLines {
  link(word: string, picture: string): void;
  flash(word: string, picture: string): void;
  consumeSuppressClick(): boolean;
  destroy(): void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const DRAG_THRESHOLD_PX = 8;
const FLASH_MS = 1500; // long enough for a child to see the red flash
const SUPPRESS_CLICK_MS = 500;

type LineKind = 'link' | 'flash' | 'drag';

interface DrawnLine {
  word: string;
  picture: string | null;
  kind: LineKind;
  endX: number | null;
  endY: number | null;
  el: SVGLineElement;
}

interface DragState {
  word: string;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  line: DrawnLine | null;
}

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
  // A viewport resize can move the cells without resizing anything (the
  // panel recentres): redraw against the new positions too.
  doc.defaultView?.addEventListener('resize', redraw);
  // A pressed cell sits 2px lower (:active transform) and slides back when
  // the match disables it; the line placed at drop follows once that
  // transform transition ends. Cell size never changes, so no resize fires.
  columns.addEventListener('transitionend', redraw);

  /** Shared pointerup/cancel cleanup; only a real drop reports to the matcher. */
  const endDrag = (event: PointerEvent, dropped: boolean): void => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const { word, moved, line } = drag;
    drag = null;
    doc.removeEventListener('pointermove', onPointerMove);
    doc.removeEventListener('pointerup', onPointerUp);
    doc.removeEventListener('pointercancel', onPointerCancel);
    if (line) removeLine(line);
    wordButtons.get(word)?.classList.remove('selected');
    if (!moved || !dropped) return;
    const target = doc.elementFromPoint(event.clientX, event.clientY);
    const picture = target?.closest('[data-pair-picture]') as HTMLElement | null;
    // Swallow the synthesised click only when it lands on the picture or
    // back on the word; released outside, swallowing eats the next tap.
    const wordButton = wordButtons.get(word);
    if (picture || (target && wordButton?.contains(target))) {
      suppressClick = true;
      setTimeout(() => {
        suppressClick = false;
      }, SUPPRESS_CLICK_MS);
    }
    hooks.onDrop(word, picture?.dataset.pairPicture ?? null);
  };
  const onPointerMove = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const moved =
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > DRAG_THRESHOLD_PX;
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
      drag = { word, pointerId, startX: clientX, startY: clientY, moved: false, line: null };
      doc.addEventListener('pointermove', onPointerMove);
      doc.addEventListener('pointerup', onPointerUp);
      doc.addEventListener('pointercancel', onPointerCancel);
    });
  }
  for (const [picture, button] of pictureButtons) {
    button.dataset.pairPicture = picture;
  }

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
      const value = suppressClick;
      suppressClick = false;
      return value;
    },
    destroy() {
      doc.removeEventListener('pointermove', onPointerMove);
      doc.removeEventListener('pointerup', onPointerUp);
      doc.removeEventListener('pointercancel', onPointerCancel);
      resizeObserver.disconnect();
      doc.defaultView?.removeEventListener('resize', redraw);
      columns.removeEventListener('transitionend', redraw);
      for (const timer of flashTimers) clearTimeout(timer);
      svg.remove();
    },
  };
}
