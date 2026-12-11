// LOOK workbook place-sticker on stage 2: a four-round workbook script (test seam
// `startWorkbookScript`) places one sticker right first time, one after a wrong sticker (both
// taps marked, "Kiểm tra" closed on the same placing until a tap changes), one after both hints
// (the place lights up, then the sticker; each hint replays the command), and one where two
// wrong placings reveal the right pair. The command shows with a listen button. Stickers,
// places and "Kiểm tra" are at least 64 px and fit 360 px. Input goes only through `presser`
// (tap on touch); speech is faked so the replayed command can be read back.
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
const SLOT = { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' } as const;
const sticker = (page: Page, index: number): Locator =>
  page.locator(`.english-ps-sticker[data-sticker-index="${index}"]`);
const place = (page: Page, index: number): Locator =>
  page.locator(`.english-ps-place[data-place-index="${index}"]`);
const check = (page: Page): Locator => page.locator('.english-ps-check');

async function answer(page: Page): Promise<{ sticker: number; place: number }> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'place-sticker') throw new Error('no place-sticker answer');
  return { sticker: expected.sticker, place: expected.place };
}

async function placePair(
  page: Page,
  press: Press,
  pair: { sticker: number; place: number },
): Promise<void> {
  await press(sticker(page, pair.sticker));
  await press(place(page, pair.place));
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

/** The command has a recorded clip, so replaying it plays that clip, not speech synthesis. */
async function expectCommandClip(page: Page, command: string, before: number): Promise<void> {
  const slug = command
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  await expect
    .poll(async () => (await playedClips(page)).slice(before))
    .toEqual(expect.arrayContaining([expect.stringContaining(`/${slug}-`)]));
}

async function expectFits(page: Page): Promise<void> {
  await expectTargets(page.locator('.english-ps-sticker, .english-ps-place'), 64, page);
  await expectTargets(check(page), 64, page);
}

test('place-sticker: right first time, fixed after a miss, after hints, then revealed', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await fakeSpeech(page);
  await recordClipPlays(page);
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT, SLOT, SLOT], 9, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-place-sticker');
  await expect(page.locator('.english-cue')).toHaveText(
    'Nghe câu rồi chạm một hình dán và chạm chỗ của nó.',
  );
  await expect(page.locator('.english-ps-sticker')).toHaveCount(3);
  await expect(page.locator('.english-ps-place')).toHaveCount(3);
  const command = await page.locator('.english-ps-command').innerText();
  expect(command).toMatch(/^Put the .+\.$/);
  await expect(page.locator('.english-listen')).toBeVisible();
  await expect(check(page)).toBeDisabled();
  await expectFits(page);
  const clipsBefore = (await playedClips(page)).length;
  await press(page.locator('.english-listen'));
  await expectCommandClip(page, command, clipsBefore);

  const first = await answer(page);
  await placePair(page, press, first);
  await expect(sticker(page, first.sticker)).toHaveAttribute('aria-pressed', 'true');
  await expect(place(page, first.place)).toHaveAttribute('aria-pressed', 'true');
  await expect(place(page, first.place).locator('.english-ps-placed')).not.toBeEmpty();
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-ps-sticker.correct')).toHaveCount(1);
  await expect(page.locator('.english-ps-place.correct')).toHaveCount(1);
  await expect(page.locator('.english-gloss')).toBeVisible();
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  await expectFits(page);
  const second = await answer(page);
  const wrongSticker = (second.sticker + 1) % 3;
  await placePair(page, press, { sticker: wrongSticker, place: second.place });
  await press(check(page));
  await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử đặt lại nhé.');
  await expect(sticker(page, wrongSticker)).toHaveClass(/wrong/);
  await expect(place(page, second.place)).toHaveClass(/wrong/);
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-ps-status')).toHaveText(
    'Cách đặt này bạn vừa kiểm tra rồi. Bạn đổi hình hoặc chỗ rồi bấm Kiểm tra nhé.',
  );
  await expect(page.locator('.english-next')).toBeHidden();
  await press(sticker(page, second.sticker));
  await expect(page.locator('.english-ps-sticker.wrong')).toHaveCount(0);
  await expect(page.locator('.english-ps-place.wrong')).toHaveCount(0);
  await expect(check(page)).toBeEnabled();
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  const third = await answer(page);
  const thirdCommand = await page.locator('.english-ps-command').innerText();
  const clipsBeforeHint = (await playedClips(page)).length;
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Chỗ đúng đã sáng lên. Bạn đặt hình dán vào đó nhé.');
  await expect(place(page, third.place)).toHaveClass(/hinted/);
  await expectCommandClip(page, thirdCommand, clipsBeforeHint);
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText(
    'Hình dán đúng đã sáng lên. Bạn đặt hình đó vào chỗ sáng nhé.',
  );
  await expect(sticker(page, third.sticker)).toHaveClass(/hinted/);
  await placePair(page, press, third);
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 4);

  const fourth = await answer(page);
  const wrongPlace = (fourth.place + 1) % 3;
  const otherWrongPlace = (fourth.place + 2) % 3;
  await placePair(page, press, { sticker: fourth.sticker, place: wrongPlace });
  await press(check(page));
  await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử đặt lại nhé.');
  await press(place(page, otherWrongPlace));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await expect(sticker(page, fourth.sticker)).toHaveClass(/revealed/);
  await expect(place(page, fourth.place)).toHaveClass(/revealed/);
  await expect(sticker(page, fourth.sticker)).toBeDisabled();
  await expect(place(page, fourth.place)).toBeDisabled();
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-next')).toBeVisible();
  await expectFits(page);

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/4 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-place-sticker']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  expect((await stat())?.errs).toHaveLength(3);
  // First try 5, fixed after one miss 2, after both hints nothing (each lit half counts as a
  // miss, like a placed card), revealed nothing.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2);
  expect(errors).toEqual([]);
});
