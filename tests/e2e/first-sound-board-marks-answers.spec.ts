// "Tap every picture that starts with this sound": after "Kiểm tra" a child must see which pictures
// are right and which are not. A chosen picture used to stay yellow whatever the check said, also
// under "Đúng rồi! Giỏi lắm.", so the board never told the child anything.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

type Look = 'plain' | 'selected' | 'wrong' | 'correct';

/** What each picture looks like, by the colours every other board gives an answer in that state. */
const looks = (page: Page): Promise<Record<string, Look | 'other'>> =>
  page.locator('.english-initial-sound-grid').evaluate((grid) => {
    const colours = (el: Element) => {
      const { backgroundColor, borderTopColor } = getComputedStyle(el);
      return `${backgroundColor} ${borderTopColor}`;
    };
    const pictures = [...grid.querySelectorAll<HTMLButtonElement>('.english-choice')];
    for (const picture of pictures) picture.style.transition = 'none';
    const base = [...(pictures[0]?.classList ?? [])].filter(
      (name) => !['selected', 'wrong', 'correct', 'eliminated'].includes(name),
    );
    const sampleOf = (look: Look, disabled: boolean) => {
      const sample = document.createElement('button');
      sample.className = [...base, look].join(' ');
      sample.disabled = disabled;
      sample.style.transition = 'none';
      grid.append(sample);
      const seen = colours(sample);
      sample.remove();
      return seen;
    };
    const lookOf = (picture: HTMLButtonElement) =>
      (['plain', 'selected', 'wrong', 'correct'] as const).find(
        (look) => sampleOf(look, picture.disabled) === colours(picture),
      ) ?? 'other';
    return Object.fromEntries(
      pictures.map((picture) => [picture.getAttribute('aria-label') ?? '', lookOf(picture)]),
    );
  });

/** Enough random numbers for one question each, from the game's own generator. */
const DRAWS = Array.from({ length: 30 }, (_, seed) => {
  const next = mulberry32(seed);
  return Array.from({ length: 200 }, next);
});

/** Deals boards in the open practice dialog until one has several right pictures; their words. */
const dealBoardWithSeveralRight = (page: Page): Promise<string[]> =>
  page.evaluate(async (draws) => {
    // The module as the page loaded it, whatever name the build gave it.
    const loaded = performance
      .getEntriesByType('resource')
      .find((entry) => /english-daily-item-[^/]*\.js$/.test(entry.name));
    if (!loaded) throw new Error('the English questions are not loaded');
    const daily = await import(loaded.name);
    const content = document.getElementById('dialog-content') as HTMLElement;
    for (const numbers of draws) {
      let at = 0;
      content.innerHTML = `<h2 id="dialog-title">Luyện tập</h2>${daily.englishItemHtml(0, 5, null)}`;
      const board: { destroy(): void } = daily.mountEnglishDailyItem({
        skillId: 'en-initial-sound-match',
        box: 1,
        isLast: false,
        rng: () => numbers[at++ % numbers.length],
        seen: [],
        signal: new AbortController().signal,
        cb: { onAnswered() {}, onNext() {}, onLeave() {} },
      });
      const key = window.__game?.island.currentAnswer();
      if (key?.kind === 'same-initial-sound' && key.words.length > 1) return [...key.words];
      board.destroy();
    }
    throw new Error('no board with several right pictures');
  }, DRAWS);

test('the first-sound board shows which pictures are right', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'colours do not depend on the screen');
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'sk:en-initial-sound-match': { box: 5 } }),
  );
  // Once the game's own way: it fetches the code and the styles of the English questions.
  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog .english-widget')).toBeVisible();
  await waitDialogSettled(page);

  const right = await dealBoardWithSeveralRight(page);
  const others = Object.keys(await looks(page)).filter((word) => !right.includes(word));
  const [first, ...rest] = right as [string, ...string[]];
  const [slip, ...untouched] = others as [string, ...string[]];
  const picture = (word: string) =>
    page.locator('.english-initial-sound-grid').getByRole('button', { name: word, exact: true });
  const allOf = (words: readonly string[], look: Look) =>
    Object.fromEntries(words.map((word) => [word, look]));
  const check = page.locator('.english-check');

  // One right, one wrong: only the wrong one is marked, the right one stays chosen.
  await picture(first).tap();
  await picture(slip).tap();
  expect(await looks(page)).toEqual({
    ...allOf([first, slip], 'selected'),
    ...allOf([...rest, ...untouched], 'plain'),
  });
  await check.tap();
  await expect(page.locator('.feedback')).toContainText('Âm đầu chưa đúng');
  expect(await looks(page)).toEqual({
    [first]: 'selected',
    [slip]: 'wrong',
    ...allOf([...rest, ...untouched], 'plain'),
  });

  // Every chosen picture is right, but one is missing: no picture is marked, and the remark says so.
  await picture(slip).tap();
  await check.tap();
  await expect(page.locator('.feedback')).toContainText('còn thiếu hình');
  expect(await looks(page)).toEqual({
    [first]: 'selected',
    ...allOf([...rest, ...others], 'plain'),
  });

  for (const word of rest) await picture(word).tap();
  await check.tap();
  await expect(page.locator('.daily-next')).toBeVisible();
  expect(await looks(page)).toEqual({ ...allOf(right, 'correct'), ...allOf(others, 'plain') });
});
