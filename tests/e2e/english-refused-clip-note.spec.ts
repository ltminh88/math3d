// iPad audio rules (PR #172 review): every clip is refused and speech never starts, as on an
// iPad where nothing has been allowed to sound yet. Speech the game starts on its own (the
// letter-pick auto-play on mount, a trace letter finished by a drag) must not show the
// "no voice" note; a 🔊 tap still shows it; and an answer given before the late check ends
// keeps its praise (a picture round, which does not auto-play). Workbook scripts (test seam `startWorkbookScript`) fix each round's kind.
import { type Page, test } from '@playwright/test';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { currentAnswer, feedback, startSlots } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const NO_VOICE = /chưa có giọng đọc/;
/** Longer than the speaker's late-start wait (3.5 s), so a late note would have landed. */
const PAST_LATE_CHECK_MS = 4500;
const LETTER_PICK = [{ skillId: 'en-look-phonics-initial', kind: 'letter-pick' }] as const;
const LISTEN_PICTURE = [{ skillId: 'en-look-u1-words', kind: 'listen-pick-picture' }] as const;
const TRACE = [{ skillId: 'en-look-trace', kind: 'trace-letter' }] as const;

/** Every clip is refused; speech is accepted but never starts (no onstart, never speaking). */
async function refuseAllAudio(page: Page): Promise<void> {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () =>
      Promise.reject(new DOMException('refused', 'NotAllowedError'));
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ lang: 'en-US', name: 'Fake English US', localService: true }],
        speak: () => {},
        cancel: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        speaking: false,
        pending: false,
      },
      configurable: true,
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        lang = '';
        voice: unknown = null;
        volume = 1;
        rate = 1;
        constructor(public text: string) {}
      },
      configurable: true,
    });
  });
}

async function boot(page: Page, press: Press): Promise<void> {
  await refuseAllAudio(page);
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window && !!window.__game?.island);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function answerPicture(page: Page, press: Press): Promise<void> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'listen-pick-picture') throw new Error('expected a picture round');
  await press(page.locator('.english-choice-grid .english-choice').nth(expected.index));
  await expect(page.locator('.english-next')).toBeVisible();
}

/** Drags every stroke of the letter along its raw checkpoints (a fast drag still completes). */
async function traceLetter(page: Page, letter: string): Promise<void> {
  const glyph = TRACE_GLYPHS_LOWER[letter] ?? TRACE_GLYPHS_UPPER[letter];
  if (!glyph) throw new Error(`no trace glyph for ${letter}`);
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const box = await page.locator('.trace-pad__svg').boundingBox();
  if (!box) throw new Error('no trace svg box');
  const toPage = (p: { x: number; y: number }) => ({
    x: box.x + (p.x / 100) * box.width,
    y: box.y + (p.y / 100) * box.height,
  });
  for (const stroke of glyph.strokes) {
    const points = sampleTraceStroke(stroke.d).map(toPage);
    const first = points[0];
    if (!first) throw new Error('empty stroke');
    await page.mouse.move(first.x, first.y);
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(p.x, p.y);
    await page.mouse.up();
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

test('the letter-pick auto-play writes no note; a later 🔊 tap still does', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-pixel', 'desktop + tablet only');
  const press = presser(testInfo);
  await boot(page, press);
  await startSlots(page, LETTER_PICK, 1, 2);
  await page.waitForTimeout(PAST_LATE_CHECK_MS);
  await expect(feedback(page)).not.toContainText(NO_VOICE);
  await press(page.locator('.english-listen'));
  await expect(feedback(page)).toContainText(NO_VOICE, { timeout: PAST_LATE_CHECK_MS + 2000 });
});

test('an answer right after a 🔊 tap keeps its praise past the late check', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-pixel', 'desktop + tablet only');
  const press = presser(testInfo);
  await boot(page, press);
  await startSlots(page, LISTEN_PICTURE, 1, 2);
  await press(page.locator('.english-listen'));
  await answerPicture(page, press);
  const praise = (await feedback(page).textContent()) ?? '';
  expect(praise).not.toMatch(NO_VOICE);
  await page.waitForTimeout(PAST_LATE_CHECK_MS);
  await expect(feedback(page)).toHaveText(praise);
});

test('a trace letter finished by a drag writes no note', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-pixel', 'desktop + tablet only');
  const press = presser(testInfo);
  await boot(page, press);
  await startSlots(page, TRACE, 1, 1);
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'trace-letter') throw new Error('expected a trace-letter round');
  await traceLetter(page, expected.letter);
  await page.waitForTimeout(PAST_LATE_CHECK_MS);
  await expect(feedback(page)).not.toContainText(NO_VOICE);
});
