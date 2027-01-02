// The page of the grade-1 child once a maths stage is ready: two tabs, English and maths. A maths
// stage comes back to its own tab with its stars, and the page opens on English again next time.
// While no stage is ready, and for the grade-3 child, there is no tab at all.
import { type Locator, type Page, test } from '@playwright/test';
import {
  expect,
  pickProfile,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  GRADE3_NAME,
  openAs,
  type Press,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project; sizes are set below');
});

const tab = (page: Page, name: string): Locator => page.getByRole('button', { name, exact: true });
const pressedTab = (page: Page): Locator =>
  page.locator('#english-home .home-subject-tab[aria-pressed="true"]');
const cards = (page: Page): Locator => page.locator('.english-home-card');

/** A test build opens every maths stage that has questions, or shuts them all. */
const withMaths = (page: Page, ready: boolean) =>
  page.addInitScript((open) => {
    globalThis.__MATH1_READY__ = open;
  }, ready);

const coins = (page: Page) => page.evaluate(() => window.__game?.snapshot()?.wallet.coins ?? -1);
const maths = async (page: Page) => {
  const state = await page.evaluate(() => window.__math1?.state());
  if (!state) throw new Error('no maths stage on the screen');
  return state;
};

/** Every question of stage 1 is answered by one of three buttons. */
async function playStageOne(page: Page, press: Press): Promise<void> {
  await expect(page.locator('.level-layer .numberfort-card')).toBeVisible();
  const { total } = await maths(page);
  for (let round = 0; round < total; round++) {
    await expect.poll(async () => (await maths(page)).round).toBe(round);
    // Just after "next" a tap on its place still counts for nothing, so this may take a second one.
    for (let asked = await maths(page); !asked.answered; asked = await maths(page)) {
      const step = asked.steps[asked.stepIndex];
      if (step?.kind !== 'choice') throw new Error(`stage 1 asks a ${step?.kind} question`);
      await press(page.locator('.numberfort-card .kit-choices button').nth(step.index));
    }
    await press(page.locator('.numberfort-next'));
  }
}

test('while no maths stage is ready the page is the English one alone', async ({ page }) => {
  await withMaths(page, false);
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await expect(page.locator('.home-subject-tab')).toHaveCount(0);
  await expect(cards(page)).toHaveCount(49);
  await expect(page.locator('.english-home-locked-note')).toContainText('Toán và sách LOOK');
});

test('a maths stage comes back to the maths tab with its stars', async ({ page }, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await withMaths(page, true);
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await expect(pressedTab(page)).toHaveText('Tiếng Anh');
  await expect(cards(page)).toHaveCount(49);

  await press(tab(page, 'Toán'));
  await expect(pressedTab(page)).toHaveText('Toán');
  await expect(tab(page, 'Toán')).toBeFocused();
  await expect(page.locator('.english-home-title')).toHaveText('Toán lớp 1');
  await expect(page.locator('.english-home-block-header').first()).toContainText('Số đến 10');
  const first = page.locator('.english-home-card[data-stage="1"]');
  await expect(first).toContainText('Đếm đến 5');
  await expect(first).toHaveClass(/next/);
  await expect(first.locator('.english-home-card-stars')).toHaveText('☆☆☆');

  const before = await coins(page);
  await press(first);
  await playStageOne(page, press);
  await expect(page.locator('.numberfort-stars')).toHaveAttribute('data-stars', '3');
  await press(page.locator('.numberfort-back'));
  await expectEnglishHomeOnly(page);
  await expect(pressedTab(page)).toHaveText('Toán');
  await expect(first.locator('.english-home-card-stars')).toHaveText('★★★');
  await expect.poll(() => coins(page)).toBeGreaterThan(before);

  await page.reload();
  await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
  await pickProfile(page, GRADE1_NAME);
  await expect(pressedTab(page)).toHaveText('Tiếng Anh');
  await expect(cards(page)).toHaveCount(49);
  await press(tab(page, 'Toán'));
  await expect(first.locator('.english-home-card-stars')).toHaveText('★★★');
  expect(errors).toEqual([]);
});

test('the grade-3 child has the tabs of its own two subjects, right after the younger one too', async ({
  page,
}, info) => {
  const press = presser(info);
  await withMaths(page, true);
  await openAs(page, GRADE1_NAME);
  await press(tab(page, 'Toán'));
  await expect(pressedTab(page)).toHaveText('Toán');

  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await pickProfile(page, GRADE3_NAME);
  await expect(page.locator('#welcome')).toBeVisible();
  await press(page.locator('#play-english'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('.home-subject-tab')).toHaveText(['Tiếng Anh', 'Tiếng Việt']);
  await expect(page.locator('.english-home-title')).toHaveText('Tiếng Anh lớp 1');
  await expect(cards(page)).toHaveCount(49);
});

/** A phone held upright and sideways, and an iPad both ways. */
const SCREENS = [
  { width: 393, height: 659, least: 44 },
  { width: 667, height: 331, least: 44 },
  { width: 820, height: 1180, least: 56 },
  { width: 1180, height: 820, least: 56 },
] as const;

test('the tabs stay under the finger, so an eager second tap opens nothing', async ({ page }) => {
  await withMaths(page, true);
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  // A later block is the current one: the page opens scrolled down to it where it is too long.
  await page.evaluate(() => window.__game?.seedStageProgress('island', Array(20).fill(2)));

  for (const { width, height, least } of SCREENS) {
    await page.setViewportSize({ width, height });
    for (const name of ['Toán', 'Tiếng Anh']) {
      const target = tab(page, name);
      const box = await target.boundingBox();
      if (!box) throw new Error(`${name} is not on the screen at ${width}x${height}`);
      expect(box.height, `${name} at ${width}x${height}`).toBeGreaterThanOrEqual(least);
      expect(box.width, `${name} at ${width}x${height}`).toBeGreaterThanOrEqual(least);
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await page.touchscreen.tap(x, y);
      await expect(pressedTab(page)).toHaveText(name);
      await expect(page.locator('.english-home-block.current')).toBeInViewport();
      // A button under a finger sits 2 px lower for a moment.
      await expect.poll(() => target.boundingBox(), `${name} at ${width}x${height}`).toEqual(box);
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(300);
      await expect(pressedTab(page)).toHaveText(name);
      await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
      expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    }
  }
});
