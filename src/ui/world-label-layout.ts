// Layout measurements for world labels, kept out of the frame loop: label sizes are
// cached and re-measured only when their text changes or the window resizes, and HUD
// blocker boxes are re-measured only when the HUD changes. The frame loop only reads
// these caches, so no layout read is interleaved with a style write.
import type { Box } from './world-label-box';

/** Bumped on window resize, so cached label sizes are re-measured after rotation. */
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
let hudWatchersReady = false;
let blockerObserver: ResizeObserver | undefined;

export function getBlockerBoxes(): readonly Box[] {
  return blockerBoxes;
}

/**
 * The visible HUD chrome a world label must never cover: the VISIBLE elements inside
 * the HUD panels, not the panels themselves — `.bottom-bar` and `#touch-controls` span
 * the full width, so a label in the empty gap between the joystick and the buttons
 * must stay visible. Plus `#minimap` and `#interact` when shown.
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
  return els;
}

/** Re-measures the blocker boxes and re-observes the current set of elements. */
function refreshBlockers(): void {
  const els = collectBlockerElements();
  blockerBoxes = els.map((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
  blockerObserver?.disconnect();
  for (const el of els) blockerObserver?.observe(el);
}

/**
 * Watches the HUD so the frame loop never reads layout: blockers are re-measured when
 * one resizes, when the HUD structure changes, and on window resize.
 */
export function ensureHudWatchers(): void {
  if (hudWatchersReady) return;
  hudWatchersReady = true;
  blockerObserver = new ResizeObserver(() => refreshBlockers());
  const hud = document.getElementById('hud');
  if (hud) {
    new MutationObserver(() => refreshBlockers()).observe(hud, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden'],
    });
  }
  window.addEventListener('resize', () => {
    labelSizeVersion += 1;
    refreshBlockers();
  });
  refreshBlockers();
}
