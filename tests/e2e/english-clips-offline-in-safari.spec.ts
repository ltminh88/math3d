// A heard English clip stays playable offline. The audio element asks by
// Range and a 206 is never stored, so the player also fetches the clip whole
// (the 200 the service worker caches) and later Range requests are sliced
// from that copy — Safari insists on the 206 answer. This spec taps the real
// "🔊 Nghe" button, waits for a clip in the cache, then copies it inside the
// cache to an address the server does not have and asks that address by
// Range and by element: only the cache can answer. No network is switched
// off (Playwright's offline switch blocks even service-worker answers in
// WebKit, which would prove nothing there).
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

test('tapping Nghe caches the clip whole; the cache answers Range requests', async ({
  page,
}, info) => {
  test.skip(
    !['desktop-chromium', 'ipad-safari'].includes(info.project.name),
    'one Chromium and one WebKit project',
  );
  const press = presser(info);
  await page.goto('/?pwa=1');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => navigator.serviceWorker.ready, null, { timeout: 60_000 });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, {
    timeout: 30_000,
  });
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);

  await page.evaluate(() => window.__game?.island.start(10, 38));
  await expect(page.locator('.english-widget')).toBeVisible();
  await press(page.locator('button:has-text("Nghe")').first());

  const clip = await page.waitForFunction(
    async () => {
      const cache = await caches.open('english-audio');
      for (const request of await cache.keys()) {
        const hit = await cache.match(request);
        if (hit?.status === 200 && request.url.includes('/english-audio/')) return request.url;
      }
      return null;
    },
    null,
    { timeout: 30_000 },
  );
  const clipUrl = (await clip.jsonValue()) as string;

  const fromCacheOnly = await page.evaluate(async (url) => {
    const cache = await caches.open('english-audio');
    const hit = await cache.match(url);
    if (!hit) return { status: 0, bytes: 0, canPlay: false };
    const ghost = '/english-audio/not-on-the-server.mp3';
    await cache.put(ghost, hit.clone());
    const ranged = await fetch(ghost, { headers: { Range: 'bytes=0-99' } });
    const bytes = (await ranged.arrayBuffer()).byteLength;
    const audio = new Audio(ghost);
    audio.muted = true;
    let canPlay = false;
    try {
      await audio.play();
      canPlay = true;
      audio.pause();
    } catch {
      canPlay = false;
    }
    return { status: ranged.status, bytes, canPlay };
  }, clipUrl);
  expect(fromCacheOnly).toEqual({ status: 206, bytes: 100, canPlay: true });
});
