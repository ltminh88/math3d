// Opening the sticker book on a sideways phone must show a whole first row
// of stickers straight away: the header and tabs used to take ~300 of the
// 342 px, so no sticker was in sight until the child scrolled. Tabs stay
// finger-sized, words stay readable, the close button covers nothing, and
// every button named here is tappable whole (centre and four corners).
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 667, height: 331, side: 0 },
  { width: 750, height: 342, side: 0 },
  { width: 844, height: 340, side: 47 },
  { width: 844, height: 390, side: 0 },
] as const;

async function measure(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const dialog = document.querySelector('#dialog') as HTMLElement | null;
    const content = document.querySelector('#dialog-content') as HTMLElement | null;
    if (!dialog || !content) return ['dialog missing'];
    const dialogBox = dialog.getBoundingClientRect();
    const contentBox = content.getBoundingClientRect();
    const stickers = [...document.querySelectorAll<HTMLElement>('.sticker')];
    if (stickers.length === 0) return ['no stickers'];
    const firstTop = Math.min(...stickers.map((s) => s.getBoundingClientRect().top));
    const firstRow = stickers.filter(
      (s) => Math.abs(s.getBoundingClientRect().top - firstTop) <= 2,
    );
    const head = ['.dialog-eyebrow', 'h2', '.sticker-tabs', '.sticker-count', '.sticker-grid']
      .map((selector) => {
        const el = dialog.querySelector(selector)?.getBoundingClientRect();
        return el ? `${selector} ${Math.round(el.top)}..${Math.round(el.bottom)}` : selector;
      })
      .join(', ');
    let headSaid = false;
    for (const sticker of firstRow) {
      const r = sticker.getBoundingClientRect();
      if (r.top < contentBox.top - 1 || r.bottom > contentBox.bottom + 1) {
        if (!headSaid) problems.push(`head: ${head}`);
        headSaid = true;
        problems.push(
          `first-row sticker ${Math.round(r.top)}..${Math.round(r.bottom)} outside dialog content ${Math.round(contentBox.top)}..${Math.round(contentBox.bottom)}`,
        );
      }
      if (r.bottom > dialogBox.bottom + 1)
        problems.push(`first-row sticker past dialog bottom ${Math.round(dialogBox.bottom)}`);
    }
    const tappable = [
      ...document.querySelectorAll<HTMLElement>('.sticker-tabs button, #dialog .dialog-close'),
      ...firstRow,
    ];
    for (const button of tappable) {
      if (!button.checkVisibility()) continue;
      const r = button.getBoundingClientRect();
      const name = `${button.className.toString().split(' ')[0]} "${(button.textContent ?? '').trim().slice(0, 24)}"`;
      if (button.matches('.sticker-tabs button') && r.height < 44)
        problems.push(`${name} tab ${Math.round(r.height)}px < 44px`);
      const style = getComputedStyle(button);
      const inset = (radius: string) => Math.min(12, Number.parseFloat(radius) * 0.3 + 2);
      const tl = inset(style.borderTopLeftRadius);
      const tr = inset(style.borderTopRightRadius);
      const bl = inset(style.borderBottomLeftRadius);
      const br = inset(style.borderBottomRightRadius);
      const points: [string, number, number][] = [
        ['centre', r.x + r.width / 2, r.y + r.height / 2],
        ['top-left', r.x + tl, r.y + tl],
        ['top-right', r.x + r.width - tr, r.y + tr],
        ['bottom-left', r.x + bl, r.y + r.height - bl],
        ['bottom-right', r.x + r.width - br, r.y + r.height - br],
      ];
      for (const [where, x, y] of points) {
        const hit = document.elementFromPoint(x, y);
        if (!hit || (hit !== button && !button.contains(hit)))
          problems.push(
            `${name} ${where} hit ${hit ? hit.className.toString().split(' ')[0] : 'nothing'}`,
          );
      }
    }
    for (const el of dialog.querySelectorAll<HTMLElement>('*')) {
      if (!el.checkVisibility() || el.closest('svg')) continue;
      const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim());
      if (words && Number.parseFloat(getComputedStyle(el).fontSize) < 13)
        problems.push(
          `"${(el.textContent ?? '').trim().slice(0, 24)}" ${getComputedStyle(el).fontSize} < 13px`,
        );
    }
    const close = dialog.querySelector('.dialog-close')?.getBoundingClientRect();
    if (close) {
      for (const el of dialog.querySelectorAll<HTMLElement>(
        '.sticker-tabs button, .sticker, h2, .sticker-count',
      )) {
        if (!el.checkVisibility()) continue;
        // A heading's box runs the full width; its words are what must
        // stay clear of the close button.
        let r = el.getBoundingClientRect();
        if (!el.matches('button')) {
          const range = document.createRange();
          range.selectNodeContents(el);
          r = range.getBoundingClientRect();
        }
        const ox = Math.min(close.right, r.right) - Math.max(close.left, r.left);
        const oy = Math.min(close.bottom, r.bottom) - Math.max(close.top, r.top);
        if (ox > 1 && oy > 1)
          problems.push(`close button covers "${(el.textContent ?? '').trim().slice(0, 24)}"`);
      }
    }
    return problems;
  });
}

test('the sticker book opens on a whole first row on sideways phones', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test');
  const cdp = await page.context().newCDPSession(page);
  await page.setViewportSize({ width: 750, height: 342 });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => document.getElementById('play')?.click());
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));

  const failures: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize({ width: frame.width, height: frame.height });
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: frame.side, right: frame.side, bottom: frame.side ? 21 : 0 },
    });
    await page.evaluate(() => window.__game?.openStickerBook());
    await waitDialogSettled(page);
    await page.waitForTimeout(300);
    // Every topic page, not just the first: a later page's head can stand
    // taller and cut its first row while page one fits.
    const topics = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.sticker-tabs [data-topic]')].map(
        (tab) => tab.dataset.topic ?? '',
      ),
    );
    for (const topic of topics) {
      await page.evaluate((t) => {
        (
          document.querySelector(`.sticker-tabs [data-topic="${t}"]`) as HTMLElement | null
        )?.click();
      }, topic);
      await page.waitForTimeout(150);
      for (const problem of await measure(page))
        failures.push(`${frame.width}x${frame.height} ${topic}: ${problem}`);
    }
    await page.evaluate(() => {
      const dialog = document.querySelector('#dialog') as HTMLDialogElement | null;
      dialog?.close();
    });
    await page.waitForTimeout(200);
  }
  expect(failures, 'first row, tabs, words and close button').toEqual([]);
});
