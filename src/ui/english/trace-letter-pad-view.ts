// Trace-letter pad view (expansion Phase 3A): the pad's DOM — grey guides,
// the demo path, ink polylines and the numbered start-dot buttons — plus the
// small paint operations on them. The tracing rules live in the pure
// checker; the mount wires pointer events to it.
import './trace-letter-pad.css';
import type { TraceGlyph } from '../../english/content/trace-glyphs-lower';
import { sampleTraceStroke, type TracePoint } from '../../english/engine/trace-stroke-geometry';
import { tei } from './english-strings';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Upcoming start dots whose number would sit on the current dot's
 * number: starts are pad percentages, so the 44 px dot diameter is
 * measured against the pad width on screen. Their numbers hide until
 * their turn (P starts both strokes at one point). */
export function dotNumbersToHide(
  starts: readonly (readonly [number, number])[],
  current: number,
  padWidthPx: number,
): Set<number> {
  const hidden = new Set<number>();
  const at = starts[current];
  if (!at) return hidden;
  starts.forEach((start, i) => {
    if (i <= current) return;
    const dx = ((start[0] - at[0]) / 100) * padWidthPx;
    const dy = ((start[1] - at[1]) / 100) * padWidthPx;
    if (Math.hypot(dx, dy) < 44) hidden.add(i);
  });
  return hidden;
}

export interface TracePadView {
  readonly pad: HTMLDivElement;
  readonly svg: SVGSVGElement;
  readonly dots: readonly HTMLButtonElement[];
  playDemo(index: number): Promise<void>;
  /** R246 (4): stops a running demo (destroy leaves mid-demo). */
  cancelDemo(): void;
  addInkPoint(stroke: number, p: TracePoint): void;
  clearInk(stroke: number): void;
  markStrokeDone(stroke: number): void;
  pulseDot(stroke: number): void;
  revealAll(): void;
  lock(): void;
}

export function buildTracePadView(glyph: TraceGlyph, doc: Document): TracePadView {
  const pad = doc.createElement('div');
  pad.className = 'trace-pad';
  pad.dataset.tracePad = '';
  pad.dataset.traceLetter = glyph.letter;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'trace-pad__svg');
  svg.setAttribute('aria-hidden', 'true');
  pad.append(svg);
  const el = <T extends Element>(tag: string, attrs: Record<string, string>): T => {
    const n = doc.createElementNS(SVG_NS, tag) as unknown as T;
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  for (let i = 0; i < glyph.strokes.length; i++) {
    const guide = el<SVGPathElement>('path', {
      d: glyph.strokes[i]?.d ?? '',
      class: 'trace-guide',
    });
    guide.dataset.traceGuide = String(i);
    svg.append(guide);
  }
  const demo = el<SVGPathElement>('path', { d: '', class: 'trace-demo' });
  demo.dataset.traceDemo = '';
  svg.append(demo);
  const inks: SVGPolylineElement[] = [];
  const newInk = (i: number): void => {
    const ink = el<SVGPolylineElement>('polyline', { points: '', class: 'trace-ink' });
    ink.dataset.traceInk = String(i);
    svg.append(ink);
    inks[i] = ink;
  };
  newInk(0);
  const dots: HTMLButtonElement[] = glyph.strokes.map((stroke, i) => {
    const dot = doc.createElement('button');
    dot.type = 'button';
    dot.className = i === 0 ? 'trace-dot trace-dot--current' : 'trace-dot';
    dot.dataset.traceDot = String(i);
    dot.textContent = String(i + 1);
    dot.setAttribute('aria-label', tei('traceDot', { n: String(i + 1) }));
    dot.style.left = `${stroke.start[0]}%`;
    dot.style.top = `${stroke.start[1]}%`;
    dot.disabled = i !== 0;
    pad.append(dot);
    return dot;
  });

  let currentDot = 0;
  const refreshDotNumbers = (): void => {
    const hidden = dotNumbersToHide(
      glyph.strokes.map((stroke) => stroke.start),
      currentDot,
      pad.clientWidth,
    );
    dots.forEach((dot, i) => {
      dot.classList.toggle('trace-dot--number-hidden', hidden.has(i));
    });
  };
  refreshDotNumbers();
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(refreshDotNumbers).observe(pad);
  }

  // R246 (4): the running demo animation, so destroy() can cancel it —
  // leaving mid-demo must not let the demo's continuation finish the
  // letter (the tapDot await resolves when the animation is cancelled).
  let demoAnimation: Animation | null = null;

  const playDemo = async (index: number): Promise<void> => {
    demo.setAttribute('d', glyph.strokes[index]?.d ?? '');
    let len = 0;
    try {
      len = demo.getTotalLength();
    } catch {
      len = 0;
    }
    if (len > 0 && typeof demo.animate === 'function') {
      demo.style.strokeDasharray = String(len);
      demo.style.strokeDashoffset = String(len);
      try {
        demoAnimation = demo.animate(
          [{ strokeDashoffset: String(len) }, { strokeDashoffset: '0' }],
          {
            duration: 900,
            easing: 'linear',
          },
        );
        await demoAnimation.finished;
      } catch {
        // Aborted (widget destroyed mid-demo) — fall through.
      } finally {
        demoAnimation = null;
      }
    }
    demo.setAttribute('d', '');
    demo.style.strokeDasharray = '';
    demo.style.strokeDashoffset = '';
  };

  return {
    pad,
    svg,
    dots,
    playDemo,
    /** R246 (4): stops a running demo (destroy leaves mid-demo). */
    cancelDemo(): void {
      demoAnimation?.cancel();
      demoAnimation = null;
    },
    addInkPoint(stroke, p) {
      const ink = inks[stroke];
      if (!ink) return;
      const pts = ink.getAttribute('points') ?? '';
      ink.setAttribute('points', pts ? `${pts} ${p.x},${p.y}` : `${p.x},${p.y}`);
    },
    clearInk(stroke) {
      inks[stroke]?.setAttribute('points', '');
    },
    markStrokeDone(stroke) {
      const dot = dots[stroke];
      if (dot) {
        dot.classList.add('trace-dot--done');
        dot.classList.remove('trace-dot--current');
        dot.textContent = '✓';
        dot.disabled = true;
      }
      inks[stroke]?.classList.add('trace-ink--done');
      const next = dots[stroke + 1];
      if (next) {
        next.disabled = false;
        next.classList.add('trace-dot--current');
        newInk(stroke + 1);
      }
      currentDot = stroke + 1;
      refreshDotNumbers();
    },
    pulseDot(stroke) {
      const dot = dots[stroke];
      if (!dot) return;
      dot.classList.remove('trace-dot--pulse');
      void dot.offsetWidth; // Re-adding the class restarts the pulse.
      dot.classList.add('trace-dot--pulse');
    },
    revealAll() {
      currentDot = glyph.strokes.length;
      refreshDotNumbers();
      for (let i = 0; i < glyph.strokes.length; i++) {
        if (!inks[i]) newInk(i);
        const ink = inks[i];
        const pts = sampleTraceStroke(glyph.strokes[i]?.d ?? '');
        ink?.setAttribute('points', pts.map((p) => `${p.x},${p.y}`).join(' '));
        ink?.classList.add('trace-ink--done');
        const dot = dots[i];
        if (dot) {
          dot.classList.add('trace-dot--done');
          dot.classList.remove('trace-dot--current');
          dot.textContent = '✓';
          dot.disabled = true;
        }
      }
    },
    lock() {
      for (const dot of dots) dot.disabled = true;
    },
  };
}
