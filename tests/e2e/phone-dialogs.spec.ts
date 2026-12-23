// Shop, sticker book, settings and profile picker on phones: readable text,
// finger-sized controls, and no card under a notch. Long lists may scroll.
import { mkdirSync, writeFileSync } from 'node:fs';
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs, presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'frames are set by hand');
});

const FRAMES = [
  { width: 375, height: 553, side: 0 },
  { width: 390, height: 664, side: 0 },
  { width: 412, height: 915, side: 0 },
  { width: 440, height: 956, side: 0 },
  { width: 667, height: 331, side: 0 },
  { width: 740, height: 360, side: 0 },
  { width: 844, height: 340, side: 59 },
] as const;
const SHOTS = `${process.env.HOME}/workspace/phone-dialogs-shots`;

async function faults(page: Page, surface: string, side: number): Promise<string[]> {
  return page.evaluate(
    ({ name, inset }) => {
      const out: string[] = [];
      const root = document.querySelector<HTMLElement>(
        name === 'profiles' ? '#profile-picker' : '#dialog[open]',
      );
      if (!root) return ['surface missing'];
      const content = document.querySelector<HTMLElement>('#dialog-content');
      const scroll = content ? Math.max(0, content.scrollHeight - content.clientHeight) : 0;
      if (name === 'settings' && innerHeight <= 520 && scroll > 300)
        out.push(`settings scroll ${scroll}`);
      const frame = root.querySelector<HTMLElement>('.profile-picker-panel') ?? root;
      const fr = frame.getBoundingClientRect();
      if (fr.left < inset - 0.5) out.push(`frame into left inset ${Math.round(inset - fr.left)}`);
      if (fr.right > innerWidth - inset + 0.5)
        out.push(`frame into right inset ${Math.round(fr.right - (innerWidth - inset))}`);
      if (inset && fr.bottom > innerHeight - 21 + 0.5)
        out.push(`frame into bottom inset ${Math.round(fr.bottom - (innerHeight - 21))}`);
      if (fr.top < -0.5 || fr.bottom > innerHeight + 0.5) out.push('frame off screen');
      for (const el of root.querySelectorAll<HTMLElement>('button, [role="tab"]')) {
        if (el.classList.contains('switch')) continue; // hit area grows in touch-hit-areas.css
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.width < 43.5 || r.height < 43.5))
          out.push(
            `small button ${el.id || el.className} ${Math.round(r.width)}x${Math.round(r.height)}`,
          );
        if (inset && r.width > 0 && (r.left < inset - 0.5 || r.right > innerWidth - inset + 0.5))
          out.push(`button into inset ${el.id || el.className}`);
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
      for (const el of root.querySelectorAll<HTMLElement>('.sticker-name')) {
        if (el.scrollWidth > el.clientWidth + 1) out.push(`sticker name clipped ${el.textContent}`);
      }
      return [...new Set(out)];
    },
    { name: surface, inset: side },
  );
}

for (const lang of ['vi', 'en'] as const) {
  test.describe(lang, () => {
    test.use({ locale: lang === 'vi' ? 'vi-VN' : 'en-US' });
    for (const name of ['shop', 'stickers', 'settings', 'profiles'] as const) {
      test(`phone ${name} ${lang}`, async ({ page }, info) => {
        mkdirSync(SHOTS, { recursive: true });
        const press = presser(info);
        const cdp = await page.context().newCDPSession(page);
        await page.addInitScript((language) => {
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
        }, lang);
        await openAs(page, GRADE3_NAME);
        await press(page.locator('#play'));
        await expect(page.locator('body')).toHaveClass(/playing/);
        await page.setViewportSize({ width: 412, height: 915 });
        if (name === 'shop') {
          await press(page.locator('#open-shop'));
          await expect(page.locator('.shop-panel')).toBeVisible();
        } else if (name === 'stickers') {
          if (
            !(await page
              .locator('#sticker-book-button')
              .isVisible()
              .catch(() => false))
          )
            await press(page.locator('#quest-toggle'));
          await press(page.locator('#sticker-book-button'));
          await expect(page.locator('.sticker-grid')).toBeVisible();
        } else {
          await press(page.locator('#settings'));
          await expect(page.locator('#toggle-sound')).toBeVisible();
          if (name === 'profiles') {
            await press(page.locator('#switch-player'));
            await expect(page.locator('#profile-picker')).toBeVisible();
          }
        }
        await waitDialogSettled(page).catch(() => undefined);
        const bad: string[] = [];
        for (const frame of FRAMES) {
          await page.setViewportSize(frame);
          await cdp.send('Emulation.setSafeAreaInsetsOverride', {
            insets: { left: frame.side, right: frame.side, bottom: frame.side ? 21 : 0 },
          });
          await page.waitForTimeout(120);
          for (const fault of await faults(page, name, frame.side))
            bad.push(`${name} ${frame.width}x${frame.height}: ${fault}`);
          if (
            process.env.PHONE_DIALOG_SHOTS &&
            ['375x553', '667x331', '844x340'].includes(`${frame.width}x${frame.height}`)
          ) {
            if (name === 'stickers')
              await page.evaluate(() => {
                const content = document.querySelector('#dialog-content');
                if (content) content.scrollTop = 700;
              });
            const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
            writeFileSync(
              `${SHOTS}/${lang}-${name}-${frame.width}x${frame.height}.png`,
              Buffer.from(shot.data, 'base64'),
            );
          }
        }
        expect(bad).toEqual([]);
      });
    }
  });
}
