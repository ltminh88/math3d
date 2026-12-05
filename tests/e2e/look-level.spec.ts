// English two-modes Phase 3: the Look region, its gate after the bridge, the map
// entry, and the level shell driving the shared English scene (8 rounds per run).
// Phase 4 fills the Look 1 book with words, so the gate opens by itself once
// the bridge is built and the run plays real rounds (no empty-run guard).
// Phase 5 adds the Look audio clips: "🔊 Nghe" plays look/ clips from the
// Look map, and a muted game shows the "bật âm thanh" prompt, no clip.
// Uses the test-build hooks `window.__game` and `window.__look`.
import { type Locator, type Page, test } from '@playwright/test';
import { ENGLISH_AUDIO_CLIPS_LOOK } from '../../src/english/content/look/audio-map-look';
import { ENGLISH_AUDIO_CLIPS_LOOK_SENTENCES } from '../../src/english/content/look/audio-map-look-sentences';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LOCKED_BRIDGE = 'Hãy giúp VLM xây xong cây cầu, rồi đi qua cầu để mở cổng này nhé!';

/** Tap on touch screens, click with a keyboard/mouse. */
async function tapOrClick(locator: Locator, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

/** Fake speechSynthesis that records every spoken text on `window.__spoken`. */
async function fakeSpeech(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __spoken: string[];
      SpeechSynthesisUtterance: new (text: string) => unknown;
      speechSynthesis: unknown;
    };
    w.__spoken = [];
    // `speechSynthesis` is a getter-only property on Window.prototype — a
    // plain assignment silently does nothing, so define it outright.
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ lang: 'en-US', name: 'Fake English US', localService: true }],
        speak: (u: { text: string }) => {
          w.__spoken.push(u.text);
        },
        cancel: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      },
      configurable: true,
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        text: string;
        lang = '';
        voice: unknown = null;
        volume = 1;
        rate = 1;
        constructor(text: string) {
          this.text = text;
        }
      },
      configurable: true,
    });
  });
}

/** Record every Audio URL the page constructs (the clip path) on `window.__playedClips`. */
async function recordClipPlays(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __playedClips: string[];
      Audio: typeof Audio;
    };
    w.__playedClips = [];
    const RealAudio = w.Audio;
    w.Audio = class extends RealAudio {
      constructor(url?: string) {
        super(url);
        if (url) w.__playedClips.push(url);
      }
    } as typeof Audio;
  });
}

const playedClips = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __playedClips?: string[] }).__playedClips ?? [],
  ) as Promise<string[]>;

/**
 * Finish the current round without knowing its answer: three wrong attempts
 * reveal the answer (the miss budget), then "Tiếp" moves on. Kind-agnostic:
 * order-words places the bank tiles and checks (a wrong order stays in the
 * slots, so the tiles go back to the bank before the next try), match-pairs
 * taps word + picture, every other kind taps fresh choices.
 */
async function finishRound(page: Page, tap: boolean): Promise<void> {
  const next = page.locator('.english-next');
  for (let attempt = 0; attempt < 4 && !(await next.isVisible()); attempt++) {
    if ((await page.locator('.english-check').count()) > 0) {
      // order-words: place every bank tile, check; on a wrong order the
      // tiles stay in the slots, so send them back before retrying.
      const bankTiles = page.locator('.english-bank .english-tile');
      const n = await bankTiles.count();
      for (let i = 0; i < n; i++) await tapOrClick(bankTiles.nth(i), tap);
      await tapOrClick(page.locator('.english-check'), tap);
      await page.waitForTimeout(200);
      const slotTiles = page.locator('.english-slots .english-tile');
      const m = await slotTiles.count();
      for (let i = 0; i < m; i++) await tapOrClick(slotTiles.nth(0), tap);
    } else if ((await page.locator('.english-pair-columns').count()) > 0) {
      // match-pairs: first enabled word + first enabled picture.
      const word = page
        .locator('.english-pair-column')
        .nth(0)
        .locator('.english-choice:not([disabled])')
        .first();
      const picture = page
        .locator('.english-pair-column')
        .nth(1)
        .locator('.english-choice:not([disabled])')
        .first();
      if ((await word.count()) === 0 || (await picture.count()) === 0) break;
      await tapOrClick(word, tap);
      await tapOrClick(picture, tap);
      await page.waitForTimeout(200);
    } else {
      // Single-pick (listen / letter / fill): a fresh choice per miss.
      const choice = page.locator('.english-choice:not([disabled])').first();
      if ((await choice.count()) === 0) break;
      await tapOrClick(choice, tap);
      await page.waitForTimeout(200);
    }
  }
  await expect(next).toBeVisible({ timeout: 5_000 });
  await tapOrClick(next, tap);
  await expect(next).toBeHidden();
}

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** Walks up to the gate and uses it: tap on touch screens, the E key with a keyboard. */
async function useGate(page: Page, touch: boolean): Promise<void> {
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  const button = page.locator('#interact');
  await expect(button).toContainText('Cổng Đảo Look');
  // Arriving in a region shows its welcome toast; let it land before the gate's toast.
  await expect(page.locator('#area-name')).toHaveText('Đảo Look');
  if (touch) await button.tap();
  else await page.keyboard.press('e');
}

/**
 * Enters Look through the test hook (the map path, which skips the gate check),
 * to start the run directly without walking to the gate.
 */
async function enterLookViaHook(page: Page): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.enterLevel('look'));
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.look-panel')).toContainText('Chặng 1/52 · Starter');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
}

test('look gate stays locked until the bridge, then opens (book has words)', async ({
  page,
}, testInfo) => {
  const touch = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  expect(await page.evaluate(() => window.__game?.gateStatus('look'))).toBe('locked');
  await useGate(page, touch);
  await expect(page.locator('#interact')).toContainText('Cổng Đảo Look 🔒 · Đi qua cầu để mở');
  await expect(page.locator('#toast')).toHaveText(LOCKED_BRIDGE);

  // The bridge is built and the Look book has words (Phase 4): the gate opens
  // by itself, and using it enters the level instead of showing a toast.
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  expect(await page.evaluate(() => window.__game?.gateStatus('look'))).toBe('open');
  await expect(page.locator('#gate-look-label small')).toHaveText('Cổng đã mở · Chặng 1/52');
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Look');
  await useGate(page, touch);
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.look-panel')).toContainText('Chặng 1/52 · Starter');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  expect(errors).toEqual([]);
});

test('entering Look shows the panel and a real first round (no empty done card)', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await enterLookViaHook(page);
  // The book has words, so the run plays real rounds: no empty done card, the
  // run is in progress at stage 1, and the first round's widgets are mounted.
  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
  await expect(page.locator('.look-done')).toHaveCount(0);
  await expect(page.locator('.english-run')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.__look?.state()))
    .toMatchObject({ stage: 1, total: 8, done: false, roundsPlayed: 0, correctCount: 0 });
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  expect(errors).toEqual([]);
});

test('the area badge and the world map know Look', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleport(-12, -32));
  await expect(page.locator('#area-name')).toHaveText('Đảo Look');

  await page.locator('#open-map').click();
  await expect(page.locator('#world-map')).toBeVisible();
  await expect(page.locator('[data-region]')).toHaveCount(13);
  await page.locator('[data-region="look"]').click();
  await expect(page.locator('#map-detail strong')).toHaveText('🗼 Đảo Look');
  await expect(page.locator('#map-detail .map-gate')).toHaveText(
    'Cổng màn chơi: Cổng đã mở · Chặng 1/52',
  );
  expect(errors).toEqual([]);
});

test('the English-mode home lists CEC only, never Look', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('#welcome')).toBeVisible();
  if (tap) await page.locator('#play-english').tap();
  else await page.locator('#play-english').click();
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('.english-home-card')).toHaveCount(49);
  await expect(page.locator('#english-home')).not.toContainText('Look');
  expect(errors).toEqual([]);
});

test('Phase 5: "🔊 Nghe" plays Look clips from the Look map (look/ URLs)', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await fakeSpeech(page);
  await recordClipPlays(page);
  await startPlaying(page);
  await enterLookViaHook(page);
  const lookUrls = new Set([
    ...Object.values(ENGLISH_AUDIO_CLIPS_LOOK),
    ...Object.values(ENGLISH_AUDIO_CLIPS_LOOK_SENTENCES),
  ]);
  let sawLookClip = false;
  for (let round = 1; round <= 8; round++) {
    const state = await page.evaluate(() => window.__look?.state());
    if (!state || state.done) break;
    // Listen: the round's speakable text resolves in the Look map (a clip
    // plays) or falls back to speech — either way the 🔊 tap must not error.
    await expect(page.locator('.english-listen')).toBeVisible();
    await tapOrClick(page.locator('.english-listen'), tap);
    await page.waitForTimeout(500);
    for (const url of await playedClips(page)) {
      expect(lookUrls.has(url), `played clip ${url} is a value of the Look map`).toBe(true);
      if (url.startsWith('/english-audio/look/')) sawLookClip = true;
    }
    if (sawLookClip) break;
    await finishRound(page, tap);
  }
  // At least one round in stage 1 speaks a Look-only text (a skeleton, a
  // phonics-only word, a Look word or a pattern sentence), so its clip
  // comes from look/, not the shared CEC directory.
  expect(sawLookClip).toBe(true);
  expect(errors).toEqual([]);
});

test('Phase 5: muted game shows "bật âm thanh" and plays no clip', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await recordClipPlays(page);
  await startPlaying(page);
  // Mute before entering: the HUD #sound toggle.
  await tapOrClick(page.locator('#sound'), tap);
  await enterLookViaHook(page);
  // The round mounts muted: the "bật âm thanh" prompt is already on the
  // feedback line, and tapping 🔊 must not play anything.
  await expect(page.locator('.english-feedback')).toContainText('bật âm thanh');
  await expect(page.locator('.english-listen')).toBeVisible();
  await tapOrClick(page.locator('.english-listen'), tap);
  await page.waitForTimeout(500);
  expect(await playedClips(page)).toEqual([]);
  await expect(page.locator('.english-feedback')).toContainText('bật âm thanh');
  expect(errors).toEqual([]);
});
