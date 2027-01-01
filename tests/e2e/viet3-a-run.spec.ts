// A whole reading run by touch: two texts, four questions about each. The first text and the
// place the child has scrolled to stay put for its four questions; the fifth opens the second
// text at its first line. Turning the device mid-run loses nothing, a wrong answer and the
// hints move no button, and the run ends on its celebration card.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';
import { enterStage, openViet3 } from './viet3-open-the-subject';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

interface Seen {
  title: string;
  scroll: number;
  answers: number[][];
}

const seen = (page: Page): Promise<Seen> =>
  page.evaluate(() => {
    const text = document.querySelector('.viet3-text') as HTMLElement;
    return {
      title: text.querySelector('h2')?.textContent ?? '',
      scroll: text.scrollTop,
      answers: [...document.querySelectorAll('.viet3-reading-card .kit-choices button')].map(
        (one) => {
          const { left, top, right, bottom } = one.getBoundingClientRect();
          return [left, top, right, bottom];
        },
      ),
    };
  });

const rightAt = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const state = (
      window as unknown as {
        __viet3: { state(): { steps: { index?: number }[]; stepIndex: number } };
      }
    ).__viet3.state();
    return state.steps[state.stepIndex]?.index ?? 0;
  });

test('a reading run keeps its text, then opens the next', async ({ page }, info) => {
  const press = presser(info);
  await page.setViewportSize({ width: 740, height: 360 });
  await openViet3(page, press, 'vi');
  await enterStage(page, press, 1);
  const titles: string[] = [];
  let scrollBeforeNext = 0;
  for (let round = 0; round < 8; round++) {
    const now = await seen(page);
    titles.push(now.title);
    if (round === 0) {
      // Scroll to the end of the first text, as a child reading it would.
      await page.evaluate(() => {
        const text = document.querySelector('.viet3-text') as HTMLElement;
        text.scrollTop = text.scrollHeight;
      });
    }
    if (round > 0 && round < 4) {
      expect(now.title).toBe(titles[0]);
      // The place scrolled to is the very place the last question was left at.
      expect(Math.abs(now.scroll - scrollBeforeNext)).toBeLessThanOrEqual(1);
      expect(now.scroll).toBeGreaterThan(0);
    }
    if (round === 4) {
      expect(now.title).not.toBe(titles[0]);
      expect(now.scroll).toBe(0);
    }
    if (round === 2) {
      // A wrong answer and both hints move no button.
      const wrong = ((await rightAt(page)) + 1) % 3;
      await press(page.locator('.viet3-reading-card .kit-choices button').nth(wrong));
      await press(page.locator('.viet3-reading-card .numberfort-hint-button'));
      await press(page.locator('.viet3-reading-card .numberfort-hint-button'));
      const after = await seen(page);
      after.answers.forEach((box, i) => {
        box.forEach((place, j) => {
          expect(Math.abs(place - (now.answers[i]?.[j] ?? 0))).toBeLessThanOrEqual(1.5);
        });
      });
      // Turning the device keeps the same text and question.
      await page.setViewportSize({ width: 375, height: 667 });
      expect((await seen(page)).title).toBe(titles[0]);
      await page.setViewportSize({ width: 740, height: 360 });
    }
    await press(page.locator('.viet3-reading-card .kit-choices button').nth(await rightAt(page)));
    await expect(page.locator('.viet3-reading-card .numberfort-next')).toBeVisible();
    scrollBeforeNext = (await seen(page)).scroll;
    await press(page.locator('.viet3-reading-card .numberfort-next'));
  }
  expect(new Set(titles.slice(0, 4)).size).toBe(1);
  expect(new Set(titles.slice(4)).size).toBe(1);
  await expect(page.locator('.numberfort-done')).toBeVisible();
});
