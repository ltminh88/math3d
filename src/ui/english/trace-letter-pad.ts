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
// tapping alone. Pointer input lives in trace-letter-pad-input.ts (R260).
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
import { attachTracePadInput, type TracePadState } from './trace-letter-pad-input';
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

  // Drag state shared with the input module (one object, read both sides).
  const S: TracePadState = {
    done: false,
    demoPlaying: false,
    misses: 0,
    missCountedThisDrag: false,
    strokeIndex: 0,
    activePointer: null,
    captured: false,
    downClient: null,
  };
  // R246 (3): tapping the dots opens only after a miss or a hint.
  let tapOpen = false;
  // R285/R286: total failed drags across the whole letter (S.misses resets
  // per stroke) — the round turns this into the reward tier: 0 = full,
  // 1 = half, 2+ = none. A demo still reports through onHintUsed as well.
  let totalMisses = 0;
  const abort = new AbortController();
  const signal = { signal: abort.signal };

  const runDemo = (index: number): Promise<void> => {
    S.demoPlaying = true;
    return view.playDemo(index).finally(() => {
      S.demoPlaying = false;
    });
  };

  const finish = (): void => {
    S.done = true;
    view.lock();
    options.speak?.autoSpeak();
    hooks.onAttempt({ kind: 'trace-letter', misses: totalMisses });
    hooks.onSolved();
  };

  /** Feed one point to the checker, draw it, and handle the result. */
  const feedPoint = (p: TracePoint, fromDrag = false): TraceProgress => {
    // R246 (4): defence in depth — once the pad is done (destroyed or
    // finished) no point may feed the checker or finish the letter.
    if (S.done)
      return { hint: null, strokeDone: false, allDone: false, strokeIndex: S.strokeIndex };
    const result = checker.addPoint(p);
    view.addInkPoint(S.strokeIndex, p);
    if (result.hint === 'start' || result.hint === 'direction') {
      // R246 (2): one miss per drag — a fast drag used to count a miss per
      // point (3 in ~50 ms) and auto-demo mid-drag. A tap-filled point
      // (fromDrag false) never counts: it is the demo's own doing.
      if (fromDrag && !S.missCountedThisDrag) {
        S.missCountedThisDrag = true;
        S.misses++;
        totalMisses++;
        // R246 (3): one miss opens the tap path — the child has tried.
        tapOpen = true;
        if (S.misses >= MISSES_BEFORE_DEMO) {
          S.misses = 0;
          S.activePointer = null;
          // R246 (3): the auto-demo shows the stroke, so it is a hint.
          hooks.onHintUsed?.();
          void runDemo(S.strokeIndex);
        }
      }
      view.pulseDot(S.strokeIndex);
    }
    S.strokeIndex = result.strokeIndex;
    if (result.strokeDone) {
      view.markStrokeDone(result.strokeIndex - 1);
      S.misses = 0;
      S.missCountedThisDrag = false;
      // R246 (1): the stroke is done but the finger is still down — end the
      // drag here, or the tail points feed the NEXT stroke's checker as
      // 'start' hints (3 of them auto-demo and discard 0.9 s of input).
      S.activePointer = null;
      S.captured = false;
      S.downClient = null;
      // The next stroke's start dot may sit outside the short run panel —
      // bring it into view so the child (and the next drag) finds it.
      if (!result.allDone) view.dots[result.strokeIndex]?.scrollIntoView({ block: 'nearest' });
    }
    if (result.allDone) finish();
    return result;
  };

  attachTracePadInput({ view, checker, state: S, feedPoint, signal: abort.signal });

  /** Tap/keyboard alternative (Q7, WCAG 2.5.7): tap the dots in order. */
  const tapDot = async (i: number): Promise<void> => {
    // R246 (3): tapping only opens after a miss or a hint — a fresh round
    // cannot be passed by tapping the dots in order.
    if (S.done || S.demoPlaying || i !== S.strokeIndex || !tapOpen) return;
    hooks.onHintUsed?.();
    await runDemo(i);
    if (S.done) return;
    for (const p of sampleTraceStroke(glyph.strokes[i]?.d ?? '')) feedPoint(p);
  };
  for (let i = 0; i < view.dots.length; i++) {
    view.dots[i]?.addEventListener('click', () => void tapDot(i), signal);
  }

  return {
    element: root,
    revealAnswer(): void {
      if (S.done) return;
      // The run never reveals a trace round (the budget cannot miss), but a
      // revealed pad must still show the whole letter and lock the input.
      view.revealAll();
      S.done = true;
    },
    helpOnce(): boolean {
      if (S.done || S.demoPlaying) return false;
      // R246 (3): the rung-2 demo is a hint (the run already records it
      // through its own budget — this call is idempotent there), and asking
      // for it opens the tap path.
      tapOpen = true;
      hooks.onHintUsed?.();
      void runDemo(S.strokeIndex);
      return true;
    },
    showGloss(): void {
      renderGloss(gloss, options, doc);
    },
    destroy(): void {
      // R246 (4): leaving mid-demo must not record the answer — mark the
      // pad done (the tapDot continuation stops at its `done` guard) and
      // cancel the demo animation (its await resolves at once).
      S.done = true;
      view.cancelDemo();
      abort.abort();
      root.remove();
    },
  };
}
