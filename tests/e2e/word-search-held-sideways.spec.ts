// The word search on a phone held sideways: the whole board, the words to find and every
// button stand in the window at once, asking, after a wrong line, with a hint, done and out
// of tries, on 6x6 and 7x7 boards, beside a notch too. Nothing scrolls, no line of words
// lies on another, the word buttons do not move, and the longest toast covers nothing.
import { type Page, test } from '@playwright/test';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { currentAnswer } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own window sizes');
});

const SIZES = [
  { width: 640, height: 360 },
  { width: 667, height: 375 },
  { width: 700, height: 360 },
  { width: 740, height: 360 },
  { width: 780, height: 360 },
  { width: 800, height: 360 },
  { width: 812, height: 375, notch: 50 },
  { width: 844, height: 390, notch: 47 },
  { width: 896, height: 414 },
  { width: 932, height: 430 },
] as const;
const SLOT = { skillId: 'en-lwb-word-search', kind: 'word-search' } as const;
const TOAST = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

interface Measure {
  faults: string[];
  words: [number, number][];
}

const measure = (page: Page, label: string): Promise<Measure> =>
  page.evaluate((where) => {
    const faults: string[] = [];
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const run = panel.querySelector('.english-run') as HTMLElement;
    const item = run.querySelector('.english-run__item') as HTMLElement;
    for (const [name, el] of [
      ['panel', panel],
      ['run', run],
      ['item', item],
    ] as const) {
      const over = Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth);
      if (over > 1) faults.push(`${where}: ${name} scrolls ${over}px`);
    }
    const inside = (r: DOMRect) =>
      r.left >= -0.5 &&
      r.top >= -0.5 &&
      r.right <= innerWidth + 0.5 &&
      r.bottom <= innerHeight + 0.5;
    for (const cell of run.querySelectorAll('.english-ws-cell')) {
      const r = cell.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5)
        faults.push(`${where}: cell ${Math.round(r.width)}x${Math.round(r.height)}px`);
      if (!inside(r)) faults.push(`${where}: a cell stands out of the window`);
    }
    const words = [...run.querySelectorAll('.english-ws-word')].map((word) => {
      const r = word.getBoundingClientRect();
      if (!inside(r)) faults.push(`${where}: a word button stands out of the window`);
      return [r.left, r.top] as [number, number];
    });
    for (const sel of [
      '.level-leave',
      '.english-parent-unlock',
      '.english-hint',
      '.english-next',
    ]) {
      const button = document.querySelector(sel) as HTMLElement | null;
      if (!button || button.getClientRects().length === 0) continue;
      const r = button.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (hit !== button && !button.contains(hit))
        faults.push(`${where}: ${sel} is covered by ${hit?.tagName}.${hit?.className}`);
    }
    // No line of words lies on another line or on a button it does not belong to.
    const lines: { text: string; r: DOMRect; owner: Element | null }[] = [];
    const walker = document.createTreeWalker(run, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!(n.textContent ?? '').trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects())
        if (r.width > 0 && r.height > 0)
          lines.push({
            text: (n.textContent ?? '').trim().slice(0, 24),
            r,
            owner: (n.parentElement as HTMLElement).closest('button'),
          });
    }
    // The leave button of the level stands beside the panel, in the corner the question leaves free.
    const leave = document.querySelector('.level-leave');
    const [corner, box] = [leave?.getBoundingClientRect(), panel.getBoundingClientRect()];
    if (!corner || (corner.right > box.left && corner.bottom > box.top))
      faults.push(`${where}: the leave button is missing or stands on the panel`);
    const buttons = [...run.querySelectorAll('button'), leave]
      .filter((b) => b !== null)
      .filter((b) => b.getClientRects().length > 0);
    const overlap = (a: DOMRect, b: DOMRect) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
    lines.forEach((line, i) => {
      for (const other of lines.slice(i + 1))
        if (line.owner !== other.owner && overlap(line.r, other.r))
          faults.push(`${where}: "${line.text}" lies on "${other.text}"`);
      for (const button of buttons)
        if (button !== line.owner && overlap(line.r, button.getBoundingClientRect()))
          faults.push(`${where}: "${line.text}" lies on a button`);
    });
    return { faults: [...new Set(faults)], words };
  }, label);

async function solve(page: Page, press: Press): Promise<void> {
  const right = await currentAnswer(page);
  if (right?.kind !== 'word-search') throw new Error('no word-search answer');
  const cells = page.locator('#english-test-run .english-ws-cell');
  for (const word of right.words) {
    await press(cells.nth(word.from));
    await press(cells.nth(word.to));
  }
}

/** A line of three or more letters in one row that is none of the words to find. */
async function wrongLine(page: Page, press: Press): Promise<void> {
  const right = await currentAnswer(page);
  if (right?.kind !== 'word-search') throw new Error('no word-search answer');
  const cells = page.locator('#english-test-run .english-ws-cell');
  const size = Math.round(Math.sqrt(await cells.count()));
  const from = (right.words[0] as { from: number }).from;
  const row = Math.floor(from / size);
  const to = Array.from({ length: size }, (_, c) => row * size + c).find(
    (c) =>
      Math.abs(c - from) >= 2 &&
      !right.words.some((e) => (e.from === from && e.to === c) || (e.to === from && e.from === c)),
  );
  if (to === undefined) throw new Error('no wrong line');
  await press(cells.nth(from));
  await press(cells.nth(to));
}

for (const size of SIZES) {
  const name = `${size.width}x${size.height}`;
  test(`the word search fits a phone held sideways, in every state, ${name}`, async ({
    page,
  }, info) => {
    await pinDraws(page);
    const press = presser(info);
    await enterLookLevel(page, press, 16);
    const faults: string[] = [];
    const cdp = await page.context().newCDPSession(page);
    await page.setViewportSize(size);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets:
        'notch' in size
          ? { left: size.notch, right: size.notch, bottom: 21 }
          : { left: 0, right: 0, bottom: 0 },
    });
    for (const stage of [4, 13]) {
      const at = `${name} stage${stage}`;
      const run = page.locator('#english-test-run .english-run');
      const ask = async () => {
        await askInLevelPanel(page, [SLOT], stage);
        // The helper lifts the test panel over everything; in the real level the
        // leave button stands over the panel, so give the panel its own place back.
        await page.evaluate(() => {
          (document.getElementById('english-test-run') as HTMLElement).style.zIndex = '';
        });
        await expect(run.locator('.english-ws-grid')).toBeVisible();
      };
      await ask();
      const asking = await measure(page, `${at} asking`);
      faults.push(...asking.faults);
      // The longest toast covers no word, cell or button, and starts right of the notch.
      await page.evaluate((text) => {
        const toast = document.getElementById('toast') as HTMLElement;
        toast.textContent = text;
        toast.hidden = false;
      }, TOAST);
      await page.waitForTimeout(700);
      const notch = 'notch' in size ? size.notch : 0;
      const toastFaults = await page.evaluate(
        ([where, notch]) => {
          const toast = document.getElementById('toast') as HTMLElement;
          toast.hidden = false;
          const t = toast.getBoundingClientRect();
          if (t.width === 0) return [`${where}: toast not shown`];
          const out: string[] = [];
          if (t.left < notch)
            out.push(`${where}: toast starts at ${Math.round(t.left)}px, notch ${notch}px`);
          for (const el of document.querySelectorAll(
            '#english-test-run .english-ws-word, #english-test-run .english-ws-cell, #english-test-run button',
          )) {
            const r = el.getBoundingClientRect();
            if (
              Math.min(t.right, r.right) - Math.max(t.left, r.left) > 0 &&
              Math.min(t.bottom, r.bottom) - Math.max(t.top, r.top) > 0
            )
              out.push(
                `${where}: toast ${Math.round(t.left)},${Math.round(t.top)}-${Math.round(t.right)},${Math.round(t.bottom)} covers ${el.className} ${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`,
              );
          }
          toast.hidden = true;

          return [...new Set(out)];
        },
        [`${at} toast`, notch] as const,
      );
      faults.push(...toastFaults);
      // A wrong line, with its remark.
      await wrongLine(page, press);
      await expect(run.locator('.english-feedback')).not.toBeEmpty();
      faults.push(...(await measure(page, `${at} wrong`)).faults);
      // A hint.
      const hint = run.locator('.english-hint');
      await expect(hint).toBeVisible();
      await expect(hint).toBeEnabled();
      await press(hint);
      faults.push(...(await measure(page, `${at} hint`)).faults);
      // Done: every word found, the word buttons where they stood asking.
      await ask();
      await solve(page, press);
      await expect(run.locator('.english-next')).toBeVisible();
      const done = await measure(page, `${at} done`);
      faults.push(...done.faults);
      done.words.forEach(([x, y], i) => {
        const [x0, y0] = asking.words[i] ?? [x, y];
        if (Math.abs(x - x0) > 2 || Math.abs(y - y0) > 2)
          faults.push(`${at}: word ${i} moved ${Math.round(x - x0)},${Math.round(y - y0)}px`);
      });
      // Out of tries.
      await ask();
      for (let i = 0; i < 3; i++) await wrongLine(page, press);
      await expect(run.locator('.english-next')).toBeVisible();
      faults.push(...(await measure(page, `${at} out of tries`)).faults);
    }
    expect(faults).toEqual([]);
  });
}
