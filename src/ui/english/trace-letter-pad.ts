// Trace-letter pad (expansion Phase 3A): the child traces a printed letter
// along a grey guide, starting at each stroke's numbered green dot. The
// checker is pure — the pad only feeds it pointer points and draws ink.
// The run's miss budget never fires for trace (checkAnswer is always
// correct), so "3 misses → auto-demo" is pad-internal: after three failed
// attempts at a stroke the pad plays the demo for that stroke. The demo
// only shows the way — the child still traces the stroke to finish it.
// R246 (3): a demo-assisted finish IS reported — the pad calls
// hooks.onHintUsed when the demo shows a stroke (Gợi ý, 3 misses, or a tap
// on a dot), so the run records it as hint-assisted (no first try, no
// Leitner box up, no sticker). Tapping a dot only opens after the child
// has missed once or asked for a hint: a fresh round cannot be passed by
// tapping alone.
import type { TraceGlyph } from '../../english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../english/content/trace-glyphs-upper';
import { createTraceChecker, type TraceProgress } from '../../english/engine/trace-letter-check';
import { sampleTraceStroke, type TracePoint } from '../../english/engine/trace-stroke-geometry';
import type { TraceLetterItem } from '../../english/english-types';
import { tei } from './english-strings';
import {
  type EnglishWidget,
  type EnglishWidgetHooks,
  type EnglishWidgetOptions,
  renderGloss,
  widgetRoot,
} from './english-widget-layout';
import { buildTracePadView } from './trace-letter-pad-view';

const MISSES_BEFORE_DEMO = 3;

export function mountTraceLetterPad(
  item: TraceLetterItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  const doc = options.doc ?? document;
  const glyph = (item.case === 'lower' ? TRACE_GLYPHS_LOWER : TRACE_GLYPHS_UPPER)[item.letter] as
    | TraceGlyph
    | undefined;
  if (!glyph) throw new Error(`trace-letter-pad: no glyph for ${item.letter}`);
  const checker = createTraceChecker(glyph);
  const { root, body, gloss } = widgetRoot(item, tei('cueTrace'), doc, options);
  const view = buildTracePadView(glyph, doc);
  body.append(view.pad);
  // Bring the current stroke's start dot into view: the run panel is
  // shorter than the pad, so scrolling the pad's top would still leave a
  // start dot clipped whenever it sits low (the 'A' first stroke starts
  // at viewBox y=75). The caller attaches the widget root only after this
  // mount returns, so scrolling now would be a no-op on a detached tree —
  // defer to the next frame, when the pad is in the document and laid out.
  requestAnimationFrame(() => view.dots[0]?.scrollIntoView({ block: 'nearest' }));

  let done = false;
  let demoPlaying = false;
  let misses = 0;
  let missCountedThisDrag = false;
  // R246 (3): tapping the dots opens only after a miss or a hint.
  let tapOpen = false;
  let strokeIndex = 0;
  let activePointer: number | null = null;
  let captured = false;
  let downClient: { x: number; y: number } | null = null;
  const abort = new AbortController();
  const signal = { signal: abort.signal };

  const runDemo = (index: number): Promise<void> => {
    demoPlaying = true;
    return view.playDemo(index).finally(() => {
      demoPlaying = false;
    });
  };

  const finish = (): void => {
    done = true;
    view.lock();
    options.speak?.onSpeak();
    hooks.onAttempt({ kind: 'trace-letter' });
    hooks.onSolved();
  };

  /** Feed one point to the checker, draw it, and handle the result. */
  const feedPoint = (p: TracePoint, fromDrag = false): TraceProgress => {
    // R246 (4): defence in depth — once the pad is done (destroyed or
    // finished) no point may feed the checker or finish the letter.
    if (done) return { hint: null, strokeDone: false, allDone: false, strokeIndex };
    const result = checker.addPoint(p);
    view.addInkPoint(strokeIndex, p);
    if (result.hint === 'start' || result.hint === 'direction') {
      // R246 (2): one miss per drag — a fast drag used to count a miss per
      // point (3 in ~50 ms) and auto-demo mid-drag. A tap-filled point
      // (fromDrag false) never counts: it is the demo's own doing.
      if (fromDrag && !missCountedThisDrag) {
        missCountedThisDrag = true;
        misses++;
        // R246 (3): one miss opens the tap path — the child has tried.
        tapOpen = true;
        if (misses >= MISSES_BEFORE_DEMO) {
          misses = 0;
          activePointer = null;
          // R246 (3): the auto-demo shows the stroke, so it is a hint.
          hooks.onHintUsed?.();
          void runDemo(strokeIndex);
        }
      }
      view.pulseDot(strokeIndex);
    }
    strokeIndex = result.strokeIndex;
    if (result.strokeDone) {
      view.markStrokeDone(result.strokeIndex - 1);
      misses = 0;
      missCountedThisDrag = false;
      // R246 (1): the stroke is done but the finger is still down — end the
      // drag here, or the tail points feed the NEXT stroke's checker as
      // 'start' hints (3 of them auto-demo and discard 0.9 s of input).
      activePointer = null;
      captured = false;
      downClient = null;
      // The next stroke's start dot may sit outside the short run panel —
      // bring it into view so the child (and the next drag) finds it.
      if (!result.allDone) view.dots[result.strokeIndex]?.scrollIntoView({ block: 'nearest' });
    }
    if (result.allDone) finish();
    return result;
  };

  const toViewBox = (e: PointerEvent): TracePoint => {
    const rect = view.svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100,
      y: ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100,
    };
  };

  view.pad.addEventListener(
    'pointerdown',
    (e) => {
      if (done || demoPlaying || activePointer !== null) return;
      // A pointerdown on the current stroke's dot starts a drag there (the
      // dot sits on the start point); any other button is not a drag start.
      const btn = (e.target as Element | null)?.closest('button');
      if (btn && btn !== view.dots[strokeIndex]) return;
      e.preventDefault();
      // A new press is a new attempt: the per-drag miss flag resets here,
      // so a wrong start dot still counts once (R246 (2)).
      missCountedThisDrag = false;
      const result = feedPoint(toViewBox(e), true);
      // A drag starts only when the point was accepted (start dot, resume,
      // or a point on the path) — a miss leaves the pad waiting for the dot.
      // Pointer capture is deferred until the pointer has moved (8 px, the
      // drag threshold pair-link-lines uses): capturing at pointerdown would
      // retarget the pointerup to the svg, so a tap on the dot would never
      // reach the button's click and the tap alternative would break.
      // A press that completes a stroke does not start a drag either (R246
      // (1)): the next stroke needs a fresh press at its own dot.
      if (!done && result.hint === null && !result.strokeDone) {
        activePointer = e.pointerId;
        downClient = { x: e.clientX, y: e.clientY };
        captured = false;
      }
    },
    signal,
  );
  view.pad.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId !== activePointer || done || demoPlaying) return;
      e.preventDefault();
      feedPoint(toViewBox(e), true);
      if (!captured && downClient) {
        const moved = Math.hypot(e.clientX - downClient.x, e.clientY - downClient.y);
        if (moved > 8) {
          captured = true;
          try {
            view.svg.setPointerCapture(e.pointerId);
          } catch {
            // Pointer already released — the drag ends on pointerup anyway.
          }
        }
      }
    },
    signal,
  );
  view.pad.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerId === activePointer) {
        activePointer = null;
        captured = false;
        downClient = null;
      }
    },
    signal,
  );
  view.pad.addEventListener(
    'pointercancel',
    (e) => {
      if (e.pointerId !== activePointer) return;
      activePointer = null;
      captured = false;
      downClient = null;
      checker.resetStroke();
      view.clearInk(strokeIndex);
      misses = 0;
    },
    signal,
  );

  /** Tap/keyboard alternative (Q7, WCAG 2.5.7): tap the dots in order. */
  const tapDot = async (i: number): Promise<void> => {
    // R246 (3): tapping only opens after a miss or a hint — a fresh round
    // cannot be passed by tapping the dots in order.
    if (done || demoPlaying || i !== strokeIndex || !tapOpen) return;
    hooks.onHintUsed?.();
    await runDemo(i);
    if (done) return;
    for (const p of sampleTraceStroke(glyph.strokes[i]?.d ?? '')) feedPoint(p);
  };
  for (let i = 0; i < view.dots.length; i++) {
    view.dots[i]?.addEventListener('click', () => void tapDot(i), signal);
  }

  return {
    element: root,
    revealAnswer(): void {
      if (done) return;
      // The run never reveals a trace round (the budget cannot miss), but a
      // revealed pad must still show the whole letter and lock the input.
      view.revealAll();
      done = true;
    },
    helpOnce(): void {
      if (done || demoPlaying) return;
      // R246 (3): the rung-2 demo is a hint (the run already records it
      // through its own budget — this call is idempotent there), and asking
      // for it opens the tap path.
      tapOpen = true;
      hooks.onHintUsed?.();
      void runDemo(strokeIndex);
    },
    showGloss(): void {
      renderGloss(gloss, options, doc);
    },
    destroy(): void {
      // R246 (4): leaving mid-demo must not record the answer — mark the
      // pad done (the tapDot continuation stops at its `done` guard) and
      // cancel the demo animation (its await resolves at once).
      done = true;
      view.cancelDemo();
      abort.abort();
      root.remove();
    },
  };
}
