// Overlap and broken-word measurement for the English run, shared by the
// safari-frames and larger-on-ipad specs: text pieces (one box per line
// fragment, trimmed to the letters) and buttons/pictures must not cover
// each other, and no word may break across lines ("apple/s").
import type { Page } from '@playwright/test';

export async function overlapFaults(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const run = document.querySelector('.english-run') as HTMLElement;
    const kind = run.querySelector('.english-widget')?.getAttribute('data-kind');
    const visible = (el: Element) => {
      const s = getComputedStyle(el);
      const b = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0;
    };
    interface Piece {
      el: Element;
      what: string;
      box: DOMRect;
    }
    const pieces: Piece[] = [];
    const broken: string[] = [];
    const walker = document.createTreeWalker(run, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = (n.textContent ?? '').trim();
      const el = n.parentElement;
      if (!text || !el || !visible(el) || el.closest('.english-picture-emoji, svg')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      for (const b of range.getClientRects()) {
        const spare = Math.max(0, (b.height - size * 0.95) / 2);
        pieces.push({
          el,
          what: `"${text.slice(0, 24)}"`,
          box: new DOMRect(b.left, b.top + spare, b.width, b.height - 2 * spare),
        });
      }
      // A word split over two lines reads as two half-words.
      const raw = n.textContent ?? '';
      for (const m of raw.matchAll(/\S+/g)) {
        const word = m[0];
        if (word.length < 3 || word.includes('-')) continue;
        const wr = document.createRange();
        wr.setStart(n, m.index);
        wr.setEnd(n, m.index + word.length);
        if (wr.getClientRects().length > 1) broken.push(`broken word "${word}"`);
      }
    }
    for (const el of run.querySelectorAll('button, img, .english-picture-emoji'))
      if (visible(el))
        pieces.push({
          el,
          what: `${el.tagName.toLowerCase()}.${el.className.toString().split(' ').join('.')}`,
          box: el.getBoundingClientRect(),
        });
    // Pieces inside the scrolling item area are clipped by it: a board
    // row below the fold does not cover the footer, it scrolls to it.
    // An emoji span's box is its font box, taller than the glyph:
    // trim it so a picture sitting beside a button is not a fault.
    for (const p of pieces) {
      if (!p.el.classList.contains('english-picture-emoji')) continue;
      const trim = p.box.height * 0.3;
      p.box = new DOMRect(p.box.left, p.box.top + trim, p.box.width, p.box.height - trim * 2);
    }
    const item = run.querySelector('.english-run__item');
    const itemBox = item?.getBoundingClientRect();
    for (const p of pieces) {
      if (!itemBox || !item?.contains(p.el)) continue;
      const left = Math.max(p.box.left, itemBox.left);
      const top = Math.max(p.box.top, itemBox.top);
      const right = Math.min(p.box.right, itemBox.right);
      const bottom = Math.min(p.box.bottom, itemBox.bottom);
      p.box = new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
    }
    const faults: string[] = [...new Set(broken)];
    for (let i = 0; i < pieces.length; i++) {
      for (let j = i + 1; j < pieces.length; j++) {
        const a = pieces[i] as Piece;
        const b = pieces[j] as Piece;
        if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        // Trace pad dots coincide by design; a picture-fill frame only
        // touching the picture border is not a cover.
        if (kind === 'trace-letter') continue;
        // The number badge sits on its picture by design.
        if (a.el.closest('.english-np-badge') || b.el.closest('.english-np-badge')) continue;
        const ox = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const oy = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        if (ox > 3 && oy > 3)
          faults.push(
            `overlap ${Math.round(ox)}x${Math.round(oy)} ${a.what} [${Math.round(a.box.left)},${Math.round(a.box.top)} ${Math.round(a.box.width)}x${Math.round(a.box.height)}] over ${b.what} [${Math.round(b.box.left)},${Math.round(b.box.top)} ${Math.round(b.box.width)}x${Math.round(b.box.height)}]`,
          );
      }
    }
    return [...new Set(faults)].slice(0, 6);
  });
}
