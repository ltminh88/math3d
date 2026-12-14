// Pair link lines: the SVG overlay that draws the workbook-style
// connector between a word cell and its picture cell in match-pairs. Lines
// run from the word's right edge to the picture's left edge, so they live in
// the gap between the two columns and never cover a button's face. The
// overlay also owns the drag: pointerdown on a word cell starts it, a move
// past the threshold turns it into a drag (a tap stays a tap — the button's
// own click still selects), and pointerup drops on the picture under the
// pointer, or nowhere. Positions come from getBoundingClientRect and are
// redrawn on resize, so a line stays glued to its cells when the iPad
// rotates. Tap stays the primary path (WCAG 2.5.7): every cell is a real
// <button>, so tap and keyboard keep working.
export interface PairLinkHooks {
  /** False once the round is solved/revealed — no new drag starts. */
  isActive(): boolean;
  /** A drag just crossed the movement threshold (the matcher clears its selection). */
  onDragStart(word: string): void;
  /** A drag ended: the picture key under the pointer, or null (released outside). */
  onDrop(word: string, picture: string | null): void;
}

export interface PairLinkLines {
  /** Draw the permanent line for a matched pair. */
  link(word: string, picture: string): void;
  /** Flash a red line for a wrong pair, then remove it. */
  flash(word: string, picture: string): void;
  /** True when the last pointerup on a word was a drag — the matcher swallows that click. */
  consumeSuppressClick(): boolean;
  destroy(): void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const DRAG_THRESHOLD_PX = 8;
// Long enough for a child (and a slow tablet's next assertion) to see
// the red flash before it disappears.
const FLASH_MS = 1500;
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
  // A cell can change size without the columns box changing (the matched
  // styling settling); the line must follow its cells, not only the box.
  for (const button of wordButtons.values()) resizeObserver.observe(button);
  for (const button of pictureButtons.values()) resizeObserver.observe(button);
  // A viewport resize can move the cells without resizing anything (the
  // panel recentres): redraw against the new positions too.
  doc.defaultView?.addEventListener('resize', redraw);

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
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    }, SUPPRESS_CLICK_MS);
    const target = doc.elementFromPoint(event.clientX, event.clientY);
    const picture = target?.closest('[data-pair-picture]') as HTMLElement | null;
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
      for (const timer of flashTimers) clearTimeout(timer);
      svg.remove();
    },
  };
}
