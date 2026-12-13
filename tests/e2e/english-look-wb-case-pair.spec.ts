// LOOK workbook case-pair on stage 4 (review 1): a four-round workbook script (test seam
// `startWorkbookScript`) picks the matching small letter right first time, one after a wrong
// pick (marked, "Kiểm tra" closed on the same pick until it changes), one after both hints
// (the key word plays, then the right letter lights up), and one where two wrong picks reveal
// it. The prompt shows with a listen button. Letters and "Kiểm tra" are at least 64 px, and
// the board fits 360x740 without scrolling in the asking, wrong and revealed states. Input
// goes only through `presser` (tap on touch); speech is faked and clip plays are recorded so
// the recorded prompt and hint can be read back.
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
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 4;
const SLOT = { skillId: 'en-lwb-case-pair', kind: 'case-pair' } as const;
const option = (page: Page, index: number): Locator =>
  page.locator(`.english-cp-option[data-option-index="${index}"]`);
const check = (page: Page): Locator => page.locator('.english-cp-check');

async function answer(page: Page): Promise<number> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'case-pair') throw new Error('no case-pair answer');
  return expected.index;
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

/** The line has a recorded clip, so replaying it plays that clip, not speech synthesis. */
async function expectLineClip(page: Page, line: string, before: number): Promise<void> {
  const slug = line
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  await expect
    .poll(async () => (await playedClips(page)).slice(before))
    .toEqual(expect.arrayContaining([expect.stringContaining(`/${slug}-`)]));
}

async function expectFits(page: Page): Promise<void> {
  await expectTargets(page.locator('.english-cp-option'), 64, page);
  await expectTargets(check(page), 64, page);
}

/** The run board fits its frame: nothing to scroll in this state. */
async function expectNoScroll(page: Page, state: string): Promise<void> {
  const sizes = await page.evaluate(() => {
    const run = document.querySelector('.english-run');
    return run ? { scroll: run.scrollHeight, client: run.clientHeight } : null;
  });
  expect(sizes, state).not.toBeNull();
  expect(
    sizes?.scroll,
    `${state}: scrollHeight ${sizes?.scroll} <= clientHeight`,
  ).toBeLessThanOrEqual(sizes?.client ?? 0);
}

test('case-pair: right first time, fixed after a miss, after hints, then revealed', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await fakeSpeech(page);
  await recordClipPlays(page);
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT, SLOT, SLOT], 9, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-case-pair');
  await expect(page.locator('.english-cue')).toHaveText('Chạm vào chữ thường ứng với chữ hoa này.');
  await expect(page.locator('.english-cp-option')).toHaveCount(4);
  const prompt = await page.locator('.english-cp-prompt').innerText();
  expect(prompt).toMatch(/^Which letter goes with [ABDEFGH]\?$/);
  await expect(page.locator('.english-cp-big')).toHaveText(prompt.slice(-2, -1));
  await expect(page.locator('.english-listen')).toBeVisible();
  await expect(check(page)).toBeDisabled();
  await expectFits(page);
  const clipsBefore = (await playedClips(page)).length;
  await press(page.locator('.english-listen'));
  await expectLineClip(page, prompt, clipsBefore);

  const first = await answer(page);
  await press(option(page, first));
  await expect(option(page, first)).toHaveAttribute('aria-pressed', 'true');
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-cp-option.correct')).toHaveCount(1);
  await expect(page.locator('.english-gloss')).toBeVisible();
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  await expectFits(page);
  await expectNoScroll(page, 'asking at 360x740');
  const second = await answer(page);
  const wrong = (second + 1) % 4;
  await press(option(page, wrong));
  await press(check(page));
  await expect(feedback(page)).toHaveText(
    'Chưa đúng rồi. Bạn nhìn kĩ chữ hoa rồi tìm chữ thường ứng với nó nhé.',
  );
  await expect(option(page, wrong)).toHaveClass(/wrong/);
  await expect(option(page, second)).not.toHaveClass(/revealed|hinted/);
  await expect(option(page, second)).not.toHaveAttribute('aria-label', /đáp án đúng/);
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-cp-status')).toHaveText(
    'Chữ này bạn vừa kiểm tra rồi. Bạn đổi chữ khác rồi kiểm tra lại nhé.',
  );
  await expectNoScroll(page, 'after a wrong check at 360x740');
  await expect(page.locator('.english-next')).toBeHidden();
  await press(option(page, second));
  await expect(page.locator('.english-cp-option.wrong')).toHaveCount(0);
  await expect(check(page)).toBeEnabled();
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  const third = await answer(page);
  const thirdLetter = (await option(page, third).innerText()).trim().toLowerCase();
  const clipsBeforeHint = (await playedClips(page)).length;
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText(
    'Bạn nghe tên chữ rồi tìm chữ thường ứng với chữ hoa nhé.',
  );
  await expect
    .poll(async () => (await playedClips(page)).slice(clipsBeforeHint))
    .toEqual(expect.arrayContaining([expect.stringContaining(`${thirdLetter}-is-for-`)]));
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Chữ đúng đã sáng lên. Bạn chạm chữ đó nhé.');
  await expect(option(page, third)).toHaveClass(/hinted/);
  await press(option(page, third));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 4);

  const fourth = await answer(page);
  const wrongFourth = (fourth + 1) % 4;
  const otherWrong = (fourth + 2) % 4;
  await press(option(page, wrongFourth));
  await press(check(page));
  await expect(feedback(page)).toHaveText(
    'Chưa đúng rồi. Bạn nhìn kĩ chữ hoa rồi tìm chữ thường ứng với nó nhé.',
  );
  await press(option(page, otherWrong));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await expect(option(page, fourth)).toHaveClass(/revealed/);
  await expect(option(page, fourth)).not.toHaveClass(/selected/);
  await expect(option(page, fourth)).toHaveAttribute('aria-pressed', 'false');
  await expect(option(page, fourth)).toHaveAttribute('aria-label', /, đáp án đúng$/);
  await expect(option(page, fourth)).toBeDisabled();
  await expect(check(page)).toBeHidden();
  await expect(page.locator('.english-next')).toBeVisible();
  await expectNoScroll(page, 'revealed at 360x740');

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/4 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-case-pair']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  expect((await stat())?.errs).toHaveLength(3);
  // First try 5, fixed after one miss 2, after both hints nothing (each hint counts as a
  // miss, like a placed card), revealed nothing.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2);
  expect(errors).toEqual([]);
});
