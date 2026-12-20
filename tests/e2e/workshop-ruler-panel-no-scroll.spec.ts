// The workshop's first order is always the ruler station. Its tallest round is the
// length-ladder item with the long story ("... rồi viết số đo bằng các đơn vị khác
// nhau: ..."): the story wraps to an extra line over the ladder picture and the
// number pad, so at 360x740 the panel scrolled inside by 16 px once the hint and the
// wrong-answer feedback both showed. The spec pins the skill with seeded fact stats
// and seeds Math.random (mulberry32, seed 8 draws the two-line story) and measures asking, hint and wrong at
// 360x740, asking/wrong at 412x839, and wrong on iPad portrait (regular sizes stay).
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const DONE = ['field', 'forest', 'city', 'tower', 'garden', 'valley'];
const LONG_STORY = 'rồi viết số đo bằng các đơn vị khác nhau';

async function enterWorkshop(page: Page, tap: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    DONE,
  );
  // Pin the length-ladder skill at the ruler: it sits in box 1 while the other
  // stage-1 ruler candidates sit in box 5, so the weakest-first plan picks it.
  await page.evaluate(() =>
    window.__game?.seedFactStats({
      'sk:meas-len-ladder': { box: 1, attempts: 1, correct: 0 },
      'sk:meas-len-choose-unit': { box: 5, attempts: 5, correct: 5 },
      'sk:meas-len-convert': { box: 5, attempts: 5, correct: 5 },
      'sk:meas-ruler-read': { box: 5, attempts: 5, correct: 5 },
      'sk:meas-mm-convert': { box: 5, attempts: 5, correct: 5 },
    }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('workshop'));
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator('.workshop-panel')).toBeVisible();
  await page.waitForTimeout(400);
}

function measure(page: Page): Promise<{ y: number; x: number; pictureCap: string }> {
  return page.evaluate(() => {
    const panel = document.querySelector('.workshop-panel') as HTMLElement;
    const picture = panel.querySelector('.workshop-board--ruler svg');
    return {
      y: panel.scrollHeight - panel.clientHeight,
      x: panel.scrollWidth - panel.clientWidth,
      pictureCap: picture ? getComputedStyle(picture).maxHeight : 'none',
    };
  });
}

async function expectFits(page: Page, state: string, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(200);
  const m = await measure(page);
  expect(m.y, `ruler ${state} ${width}x${height}: panel scrolls ${m.y}px`).toBeLessThanOrEqual(1);
  expect(m.x, `ruler ${state} ${width}x${height}: sideways ${m.x}px`).toBeLessThanOrEqual(1);
  return m;
}

test('workshop ruler ladder panel fits at 360x740 with hint and wrong answer', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 360, height: 740 });

  await page.addInitScript(() => {
    let a = 8 >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await enterWorkshop(page, tap);
  const drawn = await page.evaluate(() => window.__workshop?.state());
  const card = await page.locator('.workshop-card-host').innerText();
  expect(drawn?.station, 'ruler station drawn').toBe('ruler');
  expect(drawn?.skillId, 'length-ladder skill drawn').toBe('meas-len-ladder');
  expect(card, 'long story drawn').toContain(LONG_STORY);
  const s = await page.evaluate(() => window.__workshop?.state());
  const step = s?.steps[s?.stepIndex ?? 0];
  if (step?.kind !== 'number') throw new Error('ladder step is not a number');

  await expectFits(page, 'asking', 412, 839);
  await expectFits(page, 'asking', 360, 740);

  const hint = page.locator('.workshop-hint-button');
  await hint.scrollIntoViewIfNeeded();
  if (tap) await hint.tap();
  else await hint.click();
  await page.waitForTimeout(250);
  await expectFits(page, 'hint', 360, 740);

  const row = page.locator('.workshop-panel .kit-step').last();
  const value = String(step.answer + 1);
  if (tap) {
    const pad = row.locator('.kit-pad');
    for (const digit of value) {
      const key = pad.getByRole('button', { name: digit, exact: true });
      await key.scrollIntoViewIfNeeded();
      await key.tap();
    }
    const ok = pad.getByRole('button', { name: 'Xong' });
    await ok.scrollIntoViewIfNeeded();
    await ok.tap();
  } else {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.type(value);
    await page.keyboard.press('Enter');
  }
  const feedback = page.locator('.workshop-panel .feedback');
  await expect(feedback).toHaveClass(/gentle/);
  await expect(feedback).not.toHaveText('');
  await page.waitForTimeout(250);
  await expectFits(page, 'wrong', 360, 740);
  await expectFits(page, 'wrong', 412, 839);

  // iPad portrait keeps the regular picture: the compact cap must not match it.
  const ipad = await expectFits(page, 'wrong', 834, 1194);
  expect(ipad.pictureCap, 'iPad portrait picture cap stays regular').not.toBe('100px');
  expect(errors).toEqual([]);
});
