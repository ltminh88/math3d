// Layout measurements for world labels, kept out of the frame loop: label sizes are
// cached and re-measured only when their text changes, the window resizes, or the
// web font finishes loading, and HUD blocker boxes are re-measured only when the HUD
// changes. The frame loop only reads these caches, so no layout read is interleaved
// with a style write.
import type { Box } from './world-label-box';

/** Bumped on window resize and when the web font loads, so cached label sizes are re-measured. */
let labelSizeVersion = 0;

/** Last measured size per label, with the text it was measured for. */
const labelSizes = new WeakMap<
  HTMLElement,
  { w: number; h: number; version: number; text: string }
>();

/**
 * A label's size, measured only when its text changed or the window resized. A hidden
 * label reports 0x0, so when its text changed while hidden it is unhidden for the same
 * synchronous read (no paint happens in between, so it never flashes) and restored.
 */
export function labelSize(label: HTMLElement): { w: number; h: number } {
  const text = label.textContent ?? '';
  const cached = labelSizes.get(label);
  if (cached && cached.version === labelSizeVersion && cached.text === text) {
    return { w: cached.w, h: cached.h };
  }
  const wasHidden = label.hidden;
  if (wasHidden) label.hidden = false;
  const size = { w: label.offsetWidth, h: label.offsetHeight };
  if (wasHidden) label.hidden = true;
  labelSizes.set(label, { ...size, version: labelSizeVersion, text });
  return size;
}

/** Cached boxes of the visible HUD chrome. Read by the frame loop; never measured there. */
let blockerBoxes: Box[] = [];
/** Elements the ResizeObserver is currently watching. */
let observedBlockers: HTMLElement[] = [];
let blockerObserver: ResizeObserver | undefined;
let hudWatchersReady = false;

export function getBlockerBoxes(): readonly Box[] {
  return blockerBoxes;
}

/** Cached size of the window: reading it from the window can make the browser lay the page out. */
let viewport = { width: 0, height: 0 };

export const viewportSize = (): Readonly<typeof viewport> => viewport;

const measureViewport = (): void => {
  viewport = { width: window.innerWidth, height: window.innerHeight };
};

/**
 * The visible HUD chrome a world label must never cover: the VISIBLE elements inside
 * the HUD panels, not the panels themselves — `.bottom-bar` and `#touch-controls` span
 * the full width, so a label in the empty gap between the joystick and the buttons
 * must stay visible. Plus `#minimap` and `#interact` when shown, and the visible
 * children of the top bar (brand, area card, top-right buttons) — the top bar sits
 * outside `#hud` but above the labels (z-index 6), so a label must never hide behind it.
 */
function collectBlockerElements(): HTMLElement[] {
  const hud = document.getElementById('hud');
  if (!hud) return [];
  const els: HTMLElement[] = [];
  const add = (el: Element | null) => {
    if (!el) return;
    const h = el as HTMLElement;
    if (!h.hidden && h.offsetWidth > 0 && h.offsetHeight > 0) els.push(h);
  };
  for (const sel of ['.hud-left', '.bottom-bar', '#touch-controls']) {
    const panel = hud.querySelector(sel);
    if (panel) for (const child of panel.children) add(child);
  }
  add(hud.querySelector('#minimap'));
  add(hud.querySelector('#interact'));
  const topbar = document.querySelector('.topbar');
  if (topbar) for (const child of topbar.children) add(child);
  return els;
}

function boxesEqual(a: readonly Box[], b: readonly Box[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((box, i) => {
    const other = b[i];
    return (
      other !== undefined &&
      box.x === other.x &&
      box.y === other.y &&
      box.w === other.w &&
      box.h === other.h
    );
  });
}

/**
 * Re-measures the blocker boxes. Only elements that joined or left are (un)observed:
 * re-observing an already-observed element fires a fresh initial notification, which
 * would call this again on every frame (and Chrome reports a ResizeObserver loop).
 * When no box moved, the cached boxes are left alone.
 */
function refreshBlockers(): void {
  const els = collectBlockerElements();
  for (const el of observedBlockers) {
    if (!els.includes(el)) blockerObserver?.unobserve(el);
  }
  for (const el of els) {
    if (!observedBlockers.includes(el)) blockerObserver?.observe(el);
  }
  observedBlockers = els;
  const boxes = els.map((el) => {
    const r = el.getBoundingClientRect();
    // A rect measured mid-animation is scaled down (the area card arrives at
    // scale 0.85), so reserve the full layout size around the same centre;
    // without a transform the offset size equals the rect and nothing changes.
    const w = Math.max(r.width, el.offsetWidth);
    const h = Math.max(r.height, el.offsetHeight);
    return { x: r.x + (r.width - w) / 2, y: r.y + (r.height - h) / 2, w, h };
  });
  if (!boxesEqual(boxes, blockerBoxes)) blockerBoxes = boxes;
}

/** The HUD chrome that can be a blocker, watched inside `#hud`. World labels are
 * children of `#hud` itself. The top bar is watched separately (it sits outside
 * `#hud`) in `ensureHudWatchers`. */
const WATCHED_CHROME = ['.hud-left', '.bottom-bar', '#touch-controls', '#minimap', '#interact'];

/**
 * Watches the HUD so the frame loop never reads layout: blockers are re-measured when
 * one resizes, when the HUD structure changes, and on window resize. Only the chrome
 * elements are watched — world labels are children of `#hud`, so watching `#hud`
 * would re-measure on every label hide/show (distance fade, hysteresis, and the
 * unhide-to-measure in `labelSize`).
 */
export function ensureHudWatchers(): void {
  if (hudWatchersReady) return;
  hudWatchersReady = true;
  blockerObserver = new ResizeObserver(() => refreshBlockers());
  const hud = document.getElementById('hud');
  if (hud) {
    const mutationObserver = new MutationObserver(() => refreshBlockers());
    for (const sel of WATCHED_CHROME) {
      const target = hud.querySelector(sel);
      if (target) {
        mutationObserver.observe(target, {
          childList: true,
          subtree: true,
          attributes: true,
          // Collapsing the quest card only toggles a class, which moves the
          // buttons after it without resizing them — so .hud-left must also watch
          // class changes, or their boxes would stay at the old position. The
          // other chrome panels only need hidden.
          attributeFilter: sel === '.hud-left' ? ['hidden', 'class'] : ['hidden'],
        });
      }
    }
    // The top bar sits outside #hud, so it is watched separately with the same
    // options as the other panels: the area card toggles hidden when play starts.
    const topbar = document.querySelector('.topbar');
    if (topbar) {
      mutationObserver.observe(topbar, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden'],
      });
    }
    // A blocker measured mid-animation keeps the wrong box: the area card's
    // arrive animation scales it to 0.85, and a transform fires neither
    // ResizeObserver nor the hidden mutation, so nothing else would re-measure
    // it. Re-measure when an animation inside the chrome ends (it bubbles).
    hud.addEventListener('animationend', () => refreshBlockers());
    topbar?.addEventListener('animationend', () => refreshBlockers());
  }
  measureViewport();
  window.addEventListener('resize', () => {
    labelSizeVersion += 1;
    measureViewport();
    refreshBlockers();
  });
  // A label measured with the fallback font keeps the wrong width until the next
  // resize; invalidate the size cache once the web font has loaded.
  const fonts = document.fonts;
  if (fonts) {
    fonts.ready
      .then(() => {
        labelSizeVersion += 1;
      })
      .catch(() => {});
    fonts.addEventListener('loadingdone', () => {
      labelSizeVersion += 1;
    });
  }
  refreshBlockers();
}
