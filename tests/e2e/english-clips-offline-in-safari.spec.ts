// A heard English clip stays playable offline. The audio element asks by
// Range and a 206 is never stored, so the player also fetches the clip whole
// (the 200 the service worker caches) and later range requests are sliced
// from that copy — Safari insists on the 206 answer. This spec plays a clip
// the player's way (whole fetch + muted element), checks the cache, then
// goes offline and asks by Range and by element again.
import { test } from '@playwright/test';
import { ENGLISH_AUDIO_CLIPS } from '../../src/english/content/audio-map';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const CLIP = ENGLISH_AUDIO_CLIPS.apple as string;

test('a played clip is cached whole and answers Range requests offline', async ({
  page,
  context,
}, info) => {
  test.skip(
    !['desktop-chromium', 'ipad-safari'].includes(info.project.name),
    'one Chromium and one WebKit project',
  );
  await page.goto('/?pwa=1');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => navigator.serviceWorker.ready, null, { timeout: 60_000 });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, {
    timeout: 30_000,
  });
  await waitForStoreBoot(page);

  const played = await page.evaluate(async (url) => {
    // The player's way: fetch whole for the cache, play on a muted element.
    void fetch(url).catch(() => undefined);
    const audio = new Audio(url);
    audio.muted = true;
    await audio.play();
    await new Promise((resolve) => setTimeout(resolve, 300));
    audio.pause();
    const cache = await caches.open('english-audio');
    const hit = await cache.match(url);
    return { cached: hit !== undefined, status: hit?.status ?? 0 };
  }, CLIP);
  expect(played).toEqual({ cached: true, status: 200 });

  await context.setOffline(true);
  const offline = await page.evaluate(async (url) => {
    const ranged = await fetch(url, { headers: { Range: 'bytes=0-99' } });
    const bytes = (await ranged.arrayBuffer()).byteLength;
    const audio = new Audio(url);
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
  }, CLIP);
  expect(offline.status).toBe(206);
  expect(offline.bytes).toBe(100);
  expect(offline.canPlay).toBe(true);
});
