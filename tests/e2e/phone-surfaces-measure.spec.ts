// Shop, sticker book, settings and the profile picker on tall and notched
// phones: measure and photograph first, fix after the fault list is read.
import { mkdirSync } from 'node:fs';
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'frames are set by hand');
});

const FRAMES = [
  { width: 412, height: 915, side: 0 },
  { width: 440, height: 956, side: 0 },
  { width: 852, height: 393, side: 59 },
] as const;
const SHOTS = `${process.env.HOME}/workspace/item4-shots`;

async function measure(page: Page, side: number): Promise<string[]> {
  return page.evaluate((inset) => {
    const out: string[] = [];
    const dialog = document.querySelector<HTMLElement>('#dialog[open], #profile-picker');
    const content = document.querySelector<HTMLElement>('#dialog-content');
    if (content) out.push(`scroll ${Math.max(0, content.scrollHeight - content.clientHeight)}`);
    if (dialog) {
      const r = dialog.getBoundingClientRect();
      out.push(
        `frame ${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`,
      );
      if (r.left < inset) out.push(`into left inset ${Math.round(inset - r.left)}`);
      if (r.right > innerWidth - inset)
        out.push(`into right inset ${Math.round(r.right - (innerWidth - inset))}`);
      if (inset && r.bottom > innerHeight - 21)
        out.push(`into bottom inset ${Math.round(r.bottom - (innerHeight - 21))}`);
    }
    const root = dialog ?? document.body;
    for (const el of root.querySelectorAll<HTMLElement>('button, [role="tab"]')) {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (r.width > 0 && style.display !== 'none' && (r.width < 43.5 || r.height < 43.5))
        out.push(
          `small button ${el.id || el.className} ${Math.round(r.width)}x${Math.round(r.height)}`,
        );
    }
    for (const el of root.querySelectorAll<HTMLElement>('*')) {
      if (el.closest('svg')) continue;
      const own = [...el.childNodes].some(
        (n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0,
      );
      const r = el.getBoundingClientRect();
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      if (own && r.width > 0 && size > 0 && size < 12.5)
        out.push(`small text ${el.className} ${size}px`);
    }
    return [...new Set(out)];
  }, side);
}

test('measure shop, stickers, settings, profiles', async ({ page }, info) => {
  mkdirSync(SHOTS, { recursive: true });
  const press = presser(info);
  const cdp = await page.context().newCDPSession(page);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  const surfaces: [string, () => Promise<void>][] = [
    [
      'shop',
      async () => {
        await press(page.locator('#open-shop'));
        await expect(page.locator('.shop-panel')).toBeVisible();
      },
    ],
    [
      'stickers',
      async () => {
        if (
          await page
            .locator('#quest-toggle')
            .isVisible()
            .catch(() => false)
        )
          await press(page.locator('#quest-toggle')).catch(() => undefined);
        await press(page.locator('#sticker-book-button'));
        await expect(page.locator('.sticker-grid')).toBeVisible();
      },
    ],
    [
      'settings',
      async () => {
        await press(page.locator('#settings'));
        await expect(page.locator('#toggle-sound')).toBeVisible();
      },
    ],
    [
      'profiles',
      async () => {
        await press(page.locator('#settings'));
        await expect(page.locator('#switch-player')).toBeVisible();
        await press(page.locator('#switch-player'));
        await expect(page.locator('#profile-picker')).toBeVisible();
      },
    ],
  ];
  for (const [name, open] of surfaces) {
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: frame.side, right: frame.side, bottom: frame.side ? 21 : 0 },
      });
      await open();
      await waitDialogSettled(page).catch(() => undefined);
      const faults = await measure(page, frame.side);
      console.log(`${name} ${frame.width}x${frame.height}: ${faults.join('; ')}`);
      await page.screenshot({ path: `${SHOTS}/${name}-${frame.width}x${frame.height}.png` });
      if (name === 'profiles') {
        await press(page.locator('.profile-card.selected')).catch(() => undefined);
      } else {
        await press(page.locator('#close-dialog'));
        await waitDialogSettled(page).catch(() => undefined);
      }
    }
  }
});
