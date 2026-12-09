// The deploy's Content-Security-Policy and security headers (public/vercel.json) against the real
// built app: a preview server sends exactly those headers, the walk covers the main screens and
// an offline reload under the service worker, and no screen may trigger a single CSP violation.
import { type Page, test } from '@playwright/test';
import { readSecurityHeaders } from '../../tools/deploy/security-headers-config';
import {
  type HeaderedPreview,
  startHeaderedPreview,
  watchCspViolations,
} from './csp-headered-preview';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const HEADERS = readSecurityHeaders();
const STALL_FRONT = { x: -7, z: -1.9 };
const Z_STAGE = 47;
// The policy does not depend on the viewport: one desktop and one tablet run are enough.
const PROJECTS = ['desktop-chromium', 'tablet-portrait'];

let server: HeaderedPreview;

test.beforeAll(async () => {
  test.skip(!PROJECTS.includes(test.info().project.name), 'viewport-independent');
  server = await startHeaderedPreview();
});

test.afterAll(async () => {
  await server?.close();
});

async function boot(page: Page, path = '/'): Promise<void> {
  const response = await page.goto(`${server.origin}${path}`);
  expect(response?.headers()['content-security-policy']).toBe(HEADERS['Content-Security-Policy']);
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
}

async function closeDialog(page: Page): Promise<void> {
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
}

test('every path carries the headers and the policy blocks injected script and images', async ({
  page,
  request,
}) => {
  const violations = await watchCspViolations(page);
  for (const path of ['/', '/sw.js', '/manifest.webmanifest', '/khong-co-trang-nay']) {
    const response = await request.get(`${server.origin}${path}`);
    expect(response.ok(), path).toBe(true);
    for (const [key, value] of Object.entries(HEADERS))
      expect(response.headers()[key.toLowerCase()], `${key} on ${path}`).toBe(value);
  }
  await boot(page);
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.name = "injected"';
    document.head.append(script);
    const image = document.createElement('img');
    image.src = 'https://example.invalid/pixel.png';
    document.body.append(image);
  });
  await expect.poll(() => violations.join('\n')).toContain('script-src-elem');
  await expect.poll(() => violations.join('\n')).toContain('img-src');
  expect(await page.evaluate(() => window.name)).not.toBe('injected');
});

test('math side: welcome, map, walk, settings, sticker book, daily, shop and a level', async ({
  page,
}) => {
  const violations = await watchCspViolations(page);
  await boot(page);
  await expect(page.locator('#welcome')).toBeVisible();
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await expect(page.locator('#hud')).toBeVisible();

  await page.locator('#open-map').click();
  await expect(page.locator('#world-map .map-region').first()).toBeVisible();
  await page.locator('#close-map').click();
  await expect(page.locator('#world-map')).toBeHidden();

  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(600);
  await page.keyboard.up('ArrowUp');

  await page.locator('#settings').click();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await closeDialog(page);

  await page.locator('#sticker-book-button').click();
  await expect(page.locator('#dialog-title')).toHaveText('Sổ dán hình');
  await closeDialog(page);

  await page.locator('#open-daily').click();
  await expect(page.locator('#dialog-content')).toContainText('Luyện tập hôm nay');
  await closeDialog(page);

  await page.evaluate(({ x, z }) => window.__game?.teleport(x, z), STALL_FRONT);
  await expect(page.locator('#interact')).toContainText('Ghé cửa hàng');
  await page.locator('#interact').click();
  await expect(page.locator('#dialog-title')).toHaveText('Cửa hàng của làng');
  await closeDialog(page);

  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Cánh Đồng Phép Tính');
  await page.locator('#interact').click();
  await page.waitForFunction(() => window.__field?.state().phase !== undefined);
  await expect(page.locator('.field-speech')).toContainText('VLM');
  await page.waitForTimeout(1000);
  expect(violations).toEqual([]);
});

test('English side: the home and an island stage with pictures and sound', async ({ page }) => {
  const violations = await watchCspViolations(page);
  await boot(page);
  await page.locator('#play-english').click();
  await expect(page.locator('#english-home')).toBeVisible();
  await page.locator('.english-home-card[data-stage="1"]').click();
  await expect(page.locator('.english-run')).toBeVisible();
  const choice = page.locator('.english-choice-grid .english-choice').first();
  if (await choice.isVisible()) await choice.click();
  // The Z stage draws some words as SVG data-URI pictures; seeds pick the first round's words.
  const svgPicture = page.locator('img.english-picture-img[src^="data:image/svg"]');
  for (let seed = 1; seed <= 12 && (await svgPicture.count()) === 0; seed++) {
    await page.evaluate(([stage, s]) => window.__game?.island.start(stage, s), [
      Z_STAGE,
      seed,
    ] as const);
    await expect(page.locator('#english-test-run .english-run')).toBeVisible();
  }
  await expect(svgPicture.first()).toBeVisible();
  await page.waitForTimeout(1000);
  expect(violations).toEqual([]);
});

test('offline reload under the service worker keeps the policy and stays clean', async ({
  page,
  context,
}) => {
  const violations = await watchCspViolations(page);
  await boot(page, '/?pwa=1');
  await page.waitForFunction(() => navigator.serviceWorker.ready, null, { timeout: 60_000 });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, {
    timeout: 30_000,
  });
  await context.setOffline(true);
  const offline = await page.reload();
  expect(offline?.headers()['content-security-policy']).toBe(HEADERS['Content-Security-Policy']);
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.locator('#open-map').click();
  await expect(page.locator('#world-map')).toBeVisible();
  expect(violations).toEqual([]);
});
