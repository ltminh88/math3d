// DESIGN TRY-OUT ONLY (not for a PR): screenshots for the island-player and
// shop-preview design question. Stand-in profile, figures placed by URL params.
import { existsSync, mkdirSync } from 'node:fs';
import { type Page, test } from '@playwright/test';
import { expect, pickProfile, waitDialogSettled, waitForStoreBoot } from './legacy-live-save-fixtures';
import { GRADE1_NAME, presser, type Press } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 900_000 });
const OUT = 'design-shots';
const FIT = '&tfit=5.1&tfith=2.7&tfog=30';
const ITEMS = 'avatar-gold-crown,avatar-striped-scarf,avatar-butterfly-wings';

async function boot(page: Page, query: string): Promise<void> {
  await page.goto(`/?${query}`);
  await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await pickProfile(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
}

async function island(page: Page, press: Press, query: string, name: string): Promise<void> {
  if (existsSync(`${OUT}/${name}.png`)) return;
  await boot(page, query);
  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  await page.waitForTimeout(2500);
  const calls = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-draw-calls]')].map((e) => e.dataset),
  );
  console.log(name, JSON.stringify(calls));
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

async function shop(page: Page, press: Press, query: string, name: string): Promise<void> {
  if (existsSync(`${OUT}/${name}.png`)) return;
  await boot(page, query);
  await press(page.locator('#english-home-shop'));
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await press(page.locator('#shop-tab-avatar-outfit'));
  await expect(page.locator('.try-preview')).toBeVisible();
  await page.waitForTimeout(1500);
  const sizes = await page.evaluate(() => {
    const f = document.querySelector('.try-preview')?.getBoundingClientRect();
    const buttons = [...document.querySelectorAll<HTMLElement>('.shop-action,.shop-tab')].map(
      (e) => Math.round(e.getBoundingClientRect().height),
    );
    return {
      frame: f ? [Math.round(f.width), Math.round(f.height)] : null,
      minButtonH: Math.min(...buttons),
      dialogW: Math.round(document.querySelector('#dialog')?.getBoundingClientRect().width ?? 0),
    };
  });
  console.log(name, JSON.stringify(sizes));
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test('design try-out shots', async ({ page }, info) => {
  mkdirSync(OUT, { recursive: true });
  const press = presser(info);
  const project = info.project.name;
  if (project === 'tablet-portrait') {
    await island(page, press, `tp=0&tpath=8&tscale=1${FIT}`, '1-path-map-tablet');
    await island(page, press, `tp=0.25&tscale=0.8&titems=${ITEMS}`, '2-island-mid-outfit-tablet');
    await island(page, press, `tp=0.25&tscale=1&titems=${ITEMS}${FIT}`, '2b-island-mid-outfit-closer');
    await island(page, press, `tp=1&tscale=1${FIT}`, '3-island-flag-tablet');
    await island(page, press, `tp=0.1&tscale=0.8&tp2=0.22&tscale2=1${FIT}`, '4-scale-08-vs-10-tablet');
    await island(page, press, `tp=0.25&tscale=1&tavatar=boy&titems=avatar-blue-cap,avatar-backpack${FIT}`, '5-island-boy-tablet');
    await shop(page, press, `tshop=1&titems=${ITEMS}`, '7-shop-tablet-portrait');
  } else if (project === 'mobile-pixel') {
    await island(page, press, `tp=0.5&tscale=1${FIT}`, '6a-island-back-mobile');
    await island(page, press, `tp=0.25&tscale=1&tband=1${FIT}`, '6d-island-mobile-band');
    await shop(page, press, `tshop=1&titems=${ITEMS}`, '8-shop-mobile');
    await page.setViewportSize({ width: 844, height: 390 });
    await island(page, press, `tp=0.375&tscale=1${FIT}`, '6c-island-low-landscape');
  } else if (project === 'tablet-landscape') {
    await island(page, press, `tp=0.5&tscale=1${FIT}`, '6b-island-back-landscape');
    await island(page, press, `tp=0.5&tscale=1&tcam=0.85${FIT}`, '6e-island-back-high-camera');
    await island(page, press, `tp=0.5&tscale=1&tpalm=1${FIT}`, '6f-island-back-palms-moved');
    await island(page, press, `tp=0.375&tscale=1&tpalm=1${FIT}`, '6g-island-east-palms-moved');
    await shop(page, press, `tshop=1&titems=${ITEMS}`, '9-shop-tablet-landscape');
  }
});
