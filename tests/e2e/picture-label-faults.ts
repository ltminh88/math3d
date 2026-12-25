// Picture-label faults measured in the page: a label cut by the picture's
// edge, two labels closer than 3 px, or a label lying on a drawn stroke.
// Serialized into the page by the two picture-labels specs, so both functions
// stay self-contained. The clock hands crossing numerals and the workshop's
// transparent side hit areas are not faults.
export interface PictureLabelFaults {
  picLabelOverlaps: number;
  picLabelClipped: number;
  picLabelNear: number;
  picLabelOnStroke: number;
  picLabelCharOverlaps: number;
  picLabelBelowMain: number;
  picLabelSample: string;
}

/**
 * Gives the pictures of a level's panel the size the game gives them just before the next paint.
 * Only for a sweep that measures many states inside one task, where that moment never comes; that
 * the game does it by itself is looked at on its own.
 */
export function sizePictureLabelsInPage(level: string): void {
  for (const svg of document.querySelectorAll<SVGSVGElement>(`.${level}-panel svg`)) {
    const { width, height } = svg.getBoundingClientRect();
    const box = svg.viewBox?.baseVal;
    if (width && height && box?.width && box.height)
      svg.style.setProperty(
        '--readable',
        `${10 / Math.min(width / box.width, height / box.height)}px`,
      );
  }
}

export function measurePictureLabelsInPage(level: string): PictureLabelFaults {
  const panel = document.querySelector(
    level === 'dialog' ? '#dialog-content' : `.${level}-panel`,
  ) as HTMLElement | null;
  const out: PictureLabelFaults = {
    picLabelOverlaps: 0,
    picLabelClipped: 0,
    picLabelNear: 0,
    picLabelOnStroke: 0,
    picLabelCharOverlaps: 0,
    picLabelBelowMain: 0,
    picLabelSample: '',
  };
  if (!panel) return out;
  const samples: string[] = [];
  const note = (kind: string, text: string) => {
    if (samples.length < 4) samples.push(`${kind}:${text.slice(0, 28)}`);
  };
  for (const svg of panel.querySelectorAll('svg')) {
    if (!svg.checkVisibility()) continue;
    // Labels may spill past the svg edge into the board's empty room
    // (overflow visible on phones); cut means cut by the board itself.
    const host = panel;
    const hostRect = host.getBoundingClientRect();
    // The panel may scroll; a label inside its full height is not cut.
    const frame =
      level === 'dialog'
        ? hostRect
        : new DOMRect(
            hostRect.left,
            hostRect.top - host.scrollTop,
            hostRect.width,
            Math.max(hostRect.height, host.scrollHeight),
          );
    const svgFrame = svg.getBoundingClientRect();
    if (svgFrame.height < 30 || svgFrame.width < 60) continue;
    const labels = [...svg.querySelectorAll('text')].flatMap((t) => {
      const text = (t.textContent ?? '').trim();
      const style = getComputedStyle(t);
      if (!text || style.display === 'none' || style.visibility === 'hidden') return [];
      // No label smaller than its drawn size on main, at this same size.
      const drawn = t.classList.contains('ds-digit')
        ? 28
        : t.classList.contains('ds-digit--mark')
          ? 19
          : t.classList.contains('ds-note-value')
            ? 20
            : t.classList.contains('ws-label--weight')
              ? 16
              : t.classList.contains('ws-dial-number') || t.classList.contains('ws-dial-unit')
                ? 17
                : t.classList.contains('ws-label--small') || t.classList.contains('ws-label--ruler')
                  ? 14
                  : t.classList.contains('ds-label--small')
                    ? 12
                    : t.classList.contains('ws-label--mm')
                      ? 11
                      : 15;
      if (Number.parseFloat(style.fontSize) < drawn - 0.01) {
        out.picLabelBelowMain += 1;
        note('below-main', text);
      }
      const m = (t as SVGTextElement).getScreenCTM();
      let r = t.getBoundingClientRect();
      if (m) {
        // Glyph boxes, not the font's full ascent: a tick under the empty
        // space above a digit does not cross the digit.
        let x0 = Infinity,
          y0 = Infinity,
          x1 = -Infinity,
          y1 = -Infinity;
        const chars = (t as SVGTextContentElement).getNumberOfChars();
        let prevRight = -Infinity;
        for (let i = 0; i < chars; i++) {
          const e = (t as SVGTextContentElement).getExtentOfChar(i);
          const charLeft = m.a * e.x + m.e;
          const charRight = m.a * (e.x + e.width) + m.e;
          if (prevRight - charLeft > 1) {
            out.picLabelCharOverlaps += 1;
            note('chars', text);
          }
          prevRight = Math.max(prevRight, charRight);
          for (const [x, y] of [
            [e.x, e.y],
            [e.x + e.width, e.y],
            [e.x, e.y + e.height],
            [e.x + e.width, e.y + e.height],
          ] as const) {
            const px = m.a * x + m.c * y + m.e;
            const py = m.b * x + m.d * y + m.f;
            x0 = Math.min(x0, px);
            y0 = Math.min(y0, py);
            x1 = Math.max(x1, px);
            y1 = Math.max(y1, py);
          }
        }
        if (x1 > x0) r = new DOMRect(x0, y0, x1 - x0, y1 - y0);
      }
      return r.width > 0 && r.height > 0
        ? [
            {
              text,
              r,
              digit: t.classList.contains('ds-digit') || t.classList.contains('ds-digit--mark'),
              cls: t.getAttribute('class') ?? '',
            },
          ]
        : [];
    });
    for (const { text, r } of labels) {
      if (
        r.left < frame.left - 1 ||
        r.right > frame.right + 1 ||
        r.top < frame.top - 1 ||
        r.bottom > frame.bottom + 1
      ) {
        out.picLabelClipped += 1;
        note('clip', text);
      }
    }
    labels.forEach((a, i) => {
      for (const b of labels.slice(i + 1)) {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (
          w > 2 &&
          h > 3 &&
          !(/ds-table-line/.test(a.cls) && /ds-table-line/.test(b.cls)) &&
          !(/ds-clock-(number|roman)/.test(a.cls) && /ds-clock-(number|roman)/.test(b.cls)) &&
          !/ws-ruler-unit/.test(a.cls) &&
          !/ws-ruler-unit/.test(b.cls)
        ) {
          out.picLabelOverlaps += 1;
          note('over', `${a.text}|${b.text}`);
          continue;
        }
        const dx = Math.max(0, Math.max(a.r.left - b.r.right, b.r.left - a.r.right));
        const dy = Math.max(0, Math.max(a.r.top - b.r.bottom, b.r.top - a.r.bottom));
        // Column-sum digits, clock numerals, a note's value and unit, a
        // table cell's two lines and thermometer numbers stand close by
        // design at their drawn sizes.
        const drawnClose =
          (a.digit && b.digit) ||
          (/ds-clock-(number|roman)/.test(a.cls) && /ds-clock-(number|roman)/.test(b.cls)) ||
          (/ds-note-(value|unit)/.test(a.cls) && /ds-note-(value|unit)/.test(b.cls)) ||
          (/ds-table-line/.test(a.cls) && /ds-table-line/.test(b.cls)) ||
          (/ws-temp-number/.test(a.cls) && /ws-temp-number/.test(b.cls)) ||
          (/ds-cal-(title|weekday)/.test(a.cls) && /ds-cal-(title|weekday)/.test(b.cls)) ||
          /ws-ruler-unit/.test(a.cls) ||
          /ws-ruler-unit/.test(b.cls) ||
          /ds-solid-dim/.test(a.cls) ||
          /ds-solid-dim/.test(b.cls) ||
          (/ws-place-label/.test(a.cls) && /ws-temp-number/.test(b.cls)) ||
          (/ws-temp-number/.test(a.cls) && /ws-place-label/.test(b.cls)) ||
          (/cm$/.test(a.text) && /^[A-Z]$/.test(b.text)) ||
          (/cm$/.test(b.text) && /^[A-Z]$/.test(a.text));
        if (!drawnClose && Math.hypot(dx, dy) < 3) {
          out.picLabelNear += 1;
          note('near', `${a.text}|${b.text}`);
        }
      }
    });
    // Points along every drawn stroke, in screen px.
    const strokes: { box: DOMRect; points: { x: number; y: number }[]; cls: string }[] = [];
    const shapes = svg.querySelectorAll('path, line, polyline, polygon, rect, circle, ellipse');
    for (const shape of shapes) {
      const cls = shape.getAttribute('class') ?? '';
      if (
        /ws-side__hit|ws-closeup(?!-outline)|ws-ticks|ws-ruler|ws-object|ws-floor|ws-cut|ds-table-head|ds-solid-|hand|ds-clock-(hour|minute)/.test(
          cls,
        )
      )
        continue;
      const style = getComputedStyle(shape);
      if (style.stroke === 'none' || Number.parseFloat(style.strokeWidth) === 0) continue;
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const geo = shape as SVGGeometryElement;
      const m = geo.getScreenCTM();
      if (!m || typeof geo.getTotalLength !== 'function') continue;
      // A path of many subpaths (ticks): sample each subpath alone, or
      // getPointAtLength travels the invisible jumps between them.
      const parts =
        shape.tagName === 'path'
          ? (shape.getAttribute('d') ?? '').split(/(?=M)/).filter(Boolean)
          : [null];
      const points: { x: number; y: number }[] = [];
      for (const part of parts) {
        let el = geo;
        if (part) {
          el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          el.setAttribute('d', part);
        }
        let length = 0;
        try {
          length = el.getTotalLength();
        } catch {
          continue;
        }
        if (!length) continue;
        const steps = Math.min(400, Math.max(2, Math.ceil(length / 3)));
        for (let i = 0; i <= steps; i++) {
          const p = el.getPointAtLength((length * i) / steps);
          points.push({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f });
        }
      }
      strokes.push({ box: shape.getBoundingClientRect(), points, cls });
    }
    for (const { text, r } of labels) {
      const hitStroke = strokes.find(({ box, points }) => {
        // Digits and capitals fill their box only from a fifth below the top: the room over them is
        // empty.
        const empty = /^[\dA-Z]+$/.test(text) ? r.height / 5 : 0;
        // A label wholly inside a drawn shape (a note, a column, the
        // object on a ruler) sits on its fill, not on its outline.
        const inside =
          r.left >= box.left - 1 &&
          r.right <= box.right + 1 &&
          r.top + empty >= box.top - 1 &&
          r.bottom <= box.bottom + 1;
        const top = r.top + Math.max(empty, 1);
        return (
          !inside &&
          points.some(
            (p) => p.x >= r.left + 1 && p.x <= r.right - 1 && p.y >= top && p.y <= r.bottom - 1,
          )
        );
      });
      if (hitStroke) {
        out.picLabelOnStroke += 1;
        note(
          `stroke/${hitStroke.cls}@${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`,
          text,
        );
      }
    }
  }
  out.picLabelSample = samples.join(' ');
  return out;
}
