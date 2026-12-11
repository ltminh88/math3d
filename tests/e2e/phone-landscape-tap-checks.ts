// Phone landscape layout checks for a docked English run: nothing scrolls sideways, the
// run's header overlaps nothing below it, and every visible button is the topmost element
// at its centre (after scrolling it into view inside its own scroller, which is allowed).
// Plus the right-answer taps for the LOOK workbook kinds the test seam mounts.
import type { Locator, Page } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';

type Rect = { left: number; top: number; right: number; bottom: number };

/** Sideways overflow (px) of the page, the panel and every element inside it; header overlaps. */
async function layoutFaults(page: Page, panel: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const faults: string[] = [];
    const root = document.scrollingElement as HTMLElement;
    if (root.scrollWidth > root.clientWidth)
      faults.push(`page wide by ${root.scrollWidth - root.clientWidth}`);
    const frame = document.querySelector(sel) as HTMLElement | null;
    if (!frame) return [`no ${sel}`];
    const vw = window.innerWidth;
    for (const el of [frame, ...frame.querySelectorAll<HTMLElement>('*')]) {
      const wide = el.scrollWidth - el.clientWidth;
      const ox = getComputedStyle(el).overflowX;
      if (ox !== 'visible' && el.clientWidth > 0 && wide > 1)
        faults.push(`${el.className} scrolls sideways ${wide}`);
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > vw + 1)
        faults.push(`${el.className} past the right edge ${r.right - vw}`);
    }
    const header = frame.querySelector('.english-run__header');
    const run = frame.querySelector('.english-run');
    if (header && run) {
      const h = header.getBoundingClientRect() as Rect;
      const item = run.querySelector('.english-run__item')?.getBoundingClientRect();
      for (const other of run.querySelectorAll<HTMLElement>(
        ':scope > :not(.english-run__header), .english-widget, .english-widget > *',
      )) {
        const r = other.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        // What shows of a widget part is clipped by the item area it scrolls in.
        const clip = item && other.closest('.english-run__item') ? item : r;
        const o = {
          left: r.left,
          right: r.right,
          top: Math.max(r.top, clip.top),
          bottom: Math.min(r.bottom, clip.bottom),
        };
        if (o.bottom <= o.top) continue;
        const hit = h.left < o.right && o.left < h.right && h.top < o.bottom && o.top < h.bottom;
        if (hit) faults.push(`header overlaps ${other.className}`);
      }
    }
    return faults;
  }, panel);
}

/** Buttons whose centre is not theirs: something covers them, or they sit off screen. */
async function coveredButtons(page: Page, panel: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    const frame = document.querySelector(sel);
    if (!frame) return [`no ${sel}`];
    for (const button of frame.querySelectorAll<HTMLElement>('button')) {
      if (!button.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      // A button that takes no taps by design (a disabled trace dot under the current one).
      if (getComputedStyle(button).pointerEvents === 'none') continue;
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const r = button.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const label = `${button.className} "${(button.textContent ?? '').trim().slice(0, 24)}"`;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
        out.push(`${label} off screen`);
        continue;
      }
      const top = document.elementFromPoint(x, y);
      if (!top || !(top === button || button.contains(top))) {
        out.push(
          `${label} covered by ${top ? (top as HTMLElement).className || top.tagName : 'nothing'}`,
        );
      }
    }
    for (const el of [frame, ...frame.querySelectorAll<HTMLElement>('*')]) el.scrollTop = 0;
    return out;
  }, panel);
}

export async function expectTappable(page: Page, panel: string, where: string): Promise<void> {
  expect(await layoutFaults(page, panel), `${where}: layout`).toEqual([]);
  expect(await coveredButtons(page, panel), `${where}: buttons`).toEqual([]);
  expect(await layoutFaults(page, panel), `${where}: layout after scroll`).toEqual([]);
}

type Press = (target: Locator) => Promise<void>;

/** Answers the current workbook item right (true-false, number-pictures, spell, sentence match, fill, place-sticker, color-by-text, case-pair). */
export async function answerWorkbookRight(page: Page, root: Locator, press: Press): Promise<void> {
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer() ?? null);
  if (!expected) throw new Error('no current answer');
  if (expected.kind === 'true-false') {
    await press(root.locator(`.english-tf-choice[data-tf="${expected.value}"]`));
  } else if (expected.kind === 'number-pictures') {
    for (const index of expected.order) {
      await press(root.locator(`.english-np-picture[data-picture-index="${index}"]`));
    }
    await press(root.locator('.english-np-check'));
  } else if (expected.kind === 'order-words') {
    for (const letter of expected.words) {
      await press(
        root
          .locator('.english-bank .english-tile:not([disabled])')
          .filter({ hasText: new RegExp(`^${letter}$`) })
          .first(),
      );
    }
    await press(root.locator('.english-check'));
  } else if (expected.kind === 'match-pairs') {
    for (const pair of expected.pairs) {
      await press(root.locator('.english-pair-word').filter({ hasText: pair.word }));
      await press(root.locator(`.english-pair-picture[aria-label="${pair.word}"]`));
    }
  } else if (expected.kind === 'place-sticker') {
    await press(root.locator(`.english-ps-sticker[data-sticker-index="${expected.sticker}"]`));
    await press(root.locator(`.english-ps-place[data-place-index="${expected.place}"]`));
    await press(root.locator('.english-ps-check'));
  } else if (expected.kind === 'color-by-text') {
    await press(root.locator(`.english-cbt-swatch[data-color-index="${expected.color}"]`));
    await press(root.locator(`.english-cbt-object[data-object-index="${expected.object}"]`));
    await press(root.locator('.english-cbt-check'));
    await press(root.locator(`.english-vc-option[data-option-index="${expected.index}"]`));
    await press(root.locator('.english-vc-check'));
  } else if (expected.kind === 'case-pair') {
    await press(root.locator(`.english-cp-option[data-option-index="${expected.index}"]`));
    await press(root.locator('.english-cp-check'));
  } else if (expected.kind === 'fill-pattern') {
    await press(root.locator(`.english-choice[data-choice-index="${expected.index}"]`));
  } else {
    throw new Error(`workbook answer: unexpected kind ${expected.kind}`);
  }
  await expect(root.locator('.english-next')).toBeVisible();
}
