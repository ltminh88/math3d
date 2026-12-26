// Two fingers on a question enlarged the whole page. With the question closed only a corner of the
// world was left in sight, and the world takes no gestures of the page: nothing a child did there
// brought the game back. A finger resting under a word while reading marked the word.
import { type CDPSession, type Page, test } from '@playwright/test';
import { type Spot, slideFinger, spreadTwoFingers } from './fingers-on-the-glass';
import { enterIsland, startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { expectEnglishHomeOnly, GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one screen with touch is enough');
});

/** The middle of the first shown element, or a place given as numbers. */
async function spotOf(page: Page, where: string | Spot): Promise<Spot> {
  if (typeof where !== 'string') return where;
  const box = await page.locator(where).filter({ visible: true }).first().boundingBox();
  if (!box) throw new Error(`${where} is not on the screen`);
  return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
}

/** Moves two fingers apart at each spot; a fault for every one that enlarged the page. */
async function enlargedBy(
  page: Page,
  cdp: CDPSession,
  screen: string,
  spots: readonly (string | Spot)[],
): Promise<string[]> {
  const faults: string[] = [];
  for (const where of spots) {
    await spreadTwoFingers(cdp, await spotOf(page, where));
    const scale = await page.evaluate(() => window.visualViewport?.scale ?? 0);
    if (scale === 1) continue;
    faults.push(`${screen}, ${JSON.stringify(where)}: ${scale.toFixed(1)} times as large`);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
  }
  return faults;
}

const BESIDE_THE_DIALOG = { x: 130, y: 400 };

test('two fingers never enlarge the page', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  const faults: string[] = [];
  const look = async (screen: string, ...spots: (string | Spot)[]) =>
    faults.push(...(await enlargedBy(page, cdp, screen, spots)));

  await page.goto('/');
  await expect(page.locator('#profile-picker .profile-card').first()).toBeVisible();
  await look('child picker', '#profile-picker h2', '#profile-picker .profile-card');
  await startPlaying(page);
  await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  await expect(page.locator('#dialog .daily-steps')).toBeVisible();
  await look('practice box', '#dialog h2', '.daily-steps button', BESIDE_THE_DIALOG);
  await page.locator('#close-dialog').tap();
  await page.locator('#settings').tap();
  await expect(page.locator('#dialog[open]')).toBeVisible();
  await look('settings', '#dialog-content', '#dialog-content button', BESIDE_THE_DIALOG);
  await page.locator('#close-dialog').tap();
  // The box tells the world that it has closed with the next frame, on a slow machine a second
  // later. A level entered before that brings back a world that still rests, and no gate opens.
  await page.evaluate(() => new Promise(requestAnimationFrame));

  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    }),
  );
  await expect.poll(() => page.evaluate(() => window.__game?.enterLevel('garden'))).toBe('entered');
  await expect(page.locator('.garden-panel')).toBeVisible();
  await look('garden', '.garden-panel');
  await page.locator('.level-leave').tap();
  await expect(page.locator('.garden-panel')).toBeHidden();
  await enterIsland(page, true);
  await look('English level', '.english-run');
  expect(faults).toEqual([]);
});

test('the child without maths meets the same calm page', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  const spots = ['.english-home-card', '#english-home'];
  expect(await enlargedBy(page, cdp, 'English home', spots)).toEqual([]);
});

test('one finger still scrolls, also from a button', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await openAs(page, GRADE1_NAME);
  await page.setViewportSize({ width: 740, height: 360 });
  const scrolled = () => page.locator('#english-home').evaluate((el) => el.scrollTop);
  // Down from the title and back up from a button: a jump back by script reaches the browser's own
  // scrolling later than the next finger may come. A slow machine can show the screen before this
  // one for seconds yet, and a finger scrolls what is on the glass: then it has to come again.
  for (const [start, far] of [
    ['.english-home-title', -120],
    ['.english-home-card', 120],
  ] as const) {
    const before = await scrolled();
    const hasScrolled = async () => ((await scrolled()) - before) * -Math.sign(far) > 60;
    await expect(async () => {
      if (await hasScrolled()) return;
      await slideFinger(cdp, await spotOf(page, start), far);
      expect(await hasScrolled(), start).toBe(true);
    }).toPass({ timeout: 90_000 });
  }
});

test('a finger resting on words marks none of them', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  const restOn = async (where: string) => {
    const words = page.locator(where).filter({ visible: true }).first();
    const firstWord = await words.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const line = range.getClientRects()[0] ?? el.getBoundingClientRect();
      return { x: Math.round(line.left + 12), y: Math.round(line.top + line.height / 2) };
    });
    // Only this ready-made finger marks a word, and it does not arrive on GitHub's machines (see
    // fingers-on-the-glass.ts): the test can catch the fault on a Mac, not there.
    await cdp.send('Input.synthesizeTapGesture', {
      ...firstWord,
      duration: 1200,
      gestureSourceType: 'touch',
    });
    const marked = await page.evaluate(() => String(getSelection()));
    await page.evaluate(() => getSelection()?.removeAllRanges());
    return marked ? [`${where}: "${marked}"`] : [];
  };
  await startPlaying(page);
  await page.evaluate(() => window.__game?.openPracticeItem('wp-times-then-add', 3, 2));
  await expect(page.locator('#dialog .daily-steps')).toBeVisible();
  const faults = [...(await restOn('#dialog h2')), ...(await restOn('#dialog .kit-step__prompt'))];
  await page.locator('#close-dialog').tap();
  await enterIsland(page, true);
  faults.push(...(await restOn('.english-run__header')));
  expect(faults).toEqual([]);
});

test('the field for a save code can be filled without Safari enlarging the page', async ({
  page,
}) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.locator('#import-save-code').tap();
  const field = page.locator('#save-code-input');
  // On an iPhone Safari enlarges the page to every field with letters under 16 px, and leaves it so.
  expect(await field.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))).toBe(16);
  await field.fill('M3D10-abc');
  await field.dblclick({ position: { x: 24, y: 24 } });
  const marked = await field.evaluate(
    (el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart,
  );
  expect(marked, 'letters marked by a double tap: a parent can still copy').toBeGreaterThan(0);
});
