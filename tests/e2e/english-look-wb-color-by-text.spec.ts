// LOOK workbook color-by-text on stage 2: a four-round workbook script (test seam
// `startWorkbookScript`) colors one thing right first time, one after a wrong color (both
// taps marked, "Kiểm tra" closed on the same coloring until a tap changes), one after both
// hints (the thing lights up and the sentence replays, then the color lights up), and one
// where two wrong colorings reveal the right pair. The sentence shows with
// a listen button. Swatches, things and "Kiểm tra" are at least 64 px and fit 360 px. Input
// goes only through `presser` (tap on touch); speech is faked so spoken text can be read back.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook, coinsPaid } from './look-wb-number-pictures-helpers';
import {
  currentAnswer,
  expectTargets,
  feedback,
  nextRound,
  runState,
  startSlots,
} from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 2;
const SLOT = { skillId: 'en-lwb-color-by-text', kind: 'color-by-text' } as const;
const swatch = (page: Page, index: number): Locator =>
  page.locator(`.english-cbt-swatch[data-color-index="${index}"]`);
const object = (page: Page, index: number): Locator =>
  page.locator(`.english-cbt-object[data-object-index="${index}"]`);
const check = (page: Page): Locator => page.locator('.english-cbt-check');

async function answer(page: Page): Promise<{ color: number; object: number }> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'color-by-text') throw new Error('no color-by-text answer');
  return { color: expected.color, object: expected.object };
}

async function colorPair(
  page: Page,
  press: Press,
  pair: { color: number; object: number },
): Promise<void> {
  await press(swatch(page, pair.color));
  await press(object(page, pair.object));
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
    const w = window as unknown as { __playedClips: string[]; Audio: typeof Audio };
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

const playedClips = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as unknown as { __playedClips?: string[] }).__playedClips ?? []);

/** The sentence has a recorded clip, so replaying it plays that clip, not speech synthesis. */
async function expectSentenceClip(page: Page, sentence: string, before: number): Promise<void> {
  const slug = sentence
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  await expect
    .poll(async () => (await playedClips(page)).slice(before))
    .toEqual(expect.arrayContaining([expect.stringContaining(`/${slug}-`)]));
}

async function expectFits(page: Page): Promise<void> {
  await expectTargets(page.locator('.english-cbt-swatch, .english-cbt-object'), 64, page);
  await expectTargets(check(page), 64, page);
}

test('color-by-text: right first time, fixed after a miss, after hints, then revealed', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await fakeSpeech(page);
  await recordClipPlays(page);
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT, SLOT, SLOT], 9, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-color-by-text');
  await expect(page.locator('.english-cue')).toHaveText(
    'Nghe câu, chọn màu rồi tô vào đúng hình mà câu nói.',
  );
  await expect(page.locator('.english-cbt-swatch')).toHaveCount(3);
  await expect(page.locator('.english-cbt-object')).toHaveCount(3);
  await expect(page.locator('.english-cbt-palette')).toHaveAttribute('aria-label', 'Màu');
  await expect(page.locator('.english-cbt-scene')).toHaveAttribute('aria-label', 'Hình');
  const command = await page.locator('.english-cbt-sentence').innerText();
  expect(command).toMatch(/^The .+ is .+\.$/);
  await expect(page.locator('.english-listen')).toBeVisible();
  await expect(check(page)).toBeDisabled();
  await expectFits(page);
  const clipsBefore = (await playedClips(page)).length;
  await press(page.locator('.english-listen'));
  await expectSentenceClip(page, command, clipsBefore);

  const first = await answer(page);
  // Before any tap a thing's accessible name is its plain word; painting it
  // adds the chosen color, so a screen reader hears the coloring too.
  const plainNames = await page
    .locator('.english-cbt-object')
    .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''));
  for (const name of plainNames) expect(name).not.toContain(',');
  const colorWord = await swatch(page, first.color).getAttribute('aria-label');
  await colorPair(page, press, first);
  await expect(object(page, first.object)).toHaveAttribute(
    'aria-label',
    `${plainNames[first.object]}, đang tô ${colorWord}`,
  );
  for (const [index, name] of plainNames.entries()) {
    if (index !== first.object) {
      await expect(object(page, index)).toHaveAttribute('aria-label', name);
    }
  }
  await expect(swatch(page, first.color)).toHaveAttribute('aria-pressed', 'true');
  await expect(object(page, first.object)).toHaveAttribute('aria-pressed', 'true');
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-cbt-swatch.correct')).toHaveCount(1);
  await expect(page.locator('.english-cbt-object.correct')).toHaveCount(1);
  await expect(page.locator('.english-gloss')).toBeVisible();
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  await expectFits(page);
  const second = await answer(page);
  const wrongColor = (second.color + 1) % 3;
  await colorPair(page, press, { color: wrongColor, object: second.object });
  await press(check(page));
  await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử tô lại nhé.');
  await expect(swatch(page, wrongColor)).toHaveClass(/wrong/);
  await expect(object(page, second.object)).toHaveClass(/wrong/);
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-cbt-status')).toHaveText(
    'Cách tô này vừa kiểm tra rồi. Bạn đổi màu hoặc hình rồi kiểm tra lại nhé.',
  );
  await expect(page.locator('.english-next')).toBeHidden();
  await press(swatch(page, second.color));
  await expect(page.locator('.english-cbt-swatch.wrong')).toHaveCount(0);
  await expect(page.locator('.english-cbt-object.wrong')).toHaveCount(0);
  await expect(check(page)).toBeEnabled();
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  const third = await answer(page);
  const thirdCommand = await page.locator('.english-cbt-sentence').innerText();
  const clipsBeforeHint = (await playedClips(page)).length;
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Hình đúng đã sáng lên. Bạn tô màu cho hình đó nhé.');
  await expect(object(page, third.object)).toHaveClass(/hinted/);
  await expectSentenceClip(page, thirdCommand, clipsBeforeHint);
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Màu đúng đã sáng lên. Bạn tô màu đó cho hình sáng nhé.');
  await expect(swatch(page, third.color)).toHaveClass(/hinted/);
  await colorPair(page, press, third);
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 4);

  const fourth = await answer(page);
  const wrongObject = (fourth.object + 1) % 3;
  const otherWrongObject = (fourth.object + 2) % 3;
  await colorPair(page, press, { color: fourth.color, object: wrongObject });
  await press(check(page));
  await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử tô lại nhé.');
  await press(object(page, otherWrongObject));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await expect(swatch(page, fourth.color)).toHaveClass(/revealed/);
  await expect(object(page, fourth.object)).toHaveClass(/revealed/);
  await expect(swatch(page, fourth.color)).toBeDisabled();
  await expect(object(page, fourth.object)).toBeDisabled();
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-next')).toBeVisible();
  await expectFits(page);

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/4 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-color-by-text']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  expect((await stat())?.errs).toHaveLength(3);
  // First try 5, fixed after one miss 2, after both hints nothing (each lit half counts as a
  // miss, like a placed card), revealed nothing.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2);
  expect(errors).toEqual([]);
});
