// A child of six cannot read the questions yet. In a run of grade-1 maths the device reads each one
// as it comes up and again when the loudspeaker is pressed, then hints and what was wrong; praise it
// leaves to the chime, and it is quiet once the child goes back to the page of the stages.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice, heardSoFar } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one screen is enough for what is heard');
});

const lastHeard = async (page: Page) => (await heardSoFar(page)).at(-1);
const story = (page: Page) => page.locator('.math1-panel .kit-step-card__story').innerText();

/** Presses the right answer of the question on the card, or the one after it. */
async function answer(page: Page, right: boolean): Promise<void> {
  const { index, count } = await page.evaluate(() => {
    const { __math1 } = window as unknown as {
      __math1: { state(): { steps: { index: number; count: number }[] } };
    };
    return __math1.state().steps[0] as { index: number; count: number };
  });
  const place = right ? index : (index + 1) % count;
  await page.locator('.math1-panel .kit-choices button').nth(place).tap();
}

test('a run of grade-1 maths is read to the child', async ({ page }) => {
  test.setTimeout(SLOW_TEST_MS);
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();

  await expect.poll(() => lastHeard(page)).toBe(await story(page));
  await page.locator('.numberfort-hint-button').tap();
  const hint = await page.locator('.math1-panel .hint-area').innerText();
  await expect.poll(() => lastHeard(page)).toBe(hint.trim());
  await page.locator('.kit-question-speaker').tap();
  await expect.poll(() => lastHeard(page)).toBe(await story(page));

  await answer(page, false);
  const remark = page.locator('.math1-panel > .feedback');
  await expect(remark).not.toBeEmpty();
  await expect.poll(() => lastHeard(page)).toBe((await remark.innerText()).trim());

  await answer(page, true);
  await expect(page.locator('.numberfort-next')).toBeVisible();
  const praise = (await remark.innerText()).trim();
  expect(await heardSoFar(page)).not.toContain(praise);

  await page.locator('.numberfort-next').tap();
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
  await expect.poll(() => lastHeard(page)).toBe(await story(page));

  await page.locator('.level-leave').tap();
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await lastHeard(page), 'cut in the middle').toBe('—');
});

test('the tap on a stage is what lets an iPad read its first question', async ({ page }) => {
  test.setTimeout(SLOW_TEST_MS);
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await giveTheDeviceAVoice(page, true);
  await openAs(page, GRADE1_NAME);
  await page.getByRole('button', { name: 'Toán', exact: true }).tap();
  await page.locator('.english-home-card[data-stage="1"]').tap();
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
  await expect.poll(() => lastHeard(page)).toBe(await story(page));
});
