// The lent kinds on CEC and the first three LOOK stages: case-pair,
// spell-letters and true-false generated from the skill's own words must fit
// without scrolling, with readable text, touch-sized buttons, and the listen
// button visible (case-pair is heard, not read). Each kind is opened through
// the script seam on a real stage, measured at its frames, answered wrong
// once and then right, and photographed. A CEC stage is measured at every
// phone and iPad frame; a LOOK stage draws the same widgets with other words
// and is measured at the two smallest phones and one iPad.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES: [number, number][] = [
  [375, 553],
  [375, 667],
  [360, 640],
  [390, 664],
  [667, 331],
  [844, 340],
  [1194, 834],
  [834, 1194],
];

const SMALL_FRAMES: [number, number][] = [
  [375, 553],
  [667, 331],
  [1194, 834],
];

const KINDS = [
  {
    name: 'case-pair',
    book: 'cec',
    stage: 9,
    slot: { skillId: 'en-letters-a-d', kind: 'case-pair', extraKind: 'case-pair' },
  },
  {
    name: 'true-false',
    book: 'cec',
    stage: 9,
    slot: { skillId: 'en-words-a-d', kind: 'true-false', extraKind: 'true-false' },
  },
  {
    name: 'spell-letters',
    book: 'cec',
    stage: 10,
    slot: { skillId: 'en-words-a-d', kind: 'order-words', extraKind: 'spell-letters' },
  },
  {
    name: 'look-starter-colors-true-false',
    book: 'look',
    stage: 1,
    frames: SMALL_FRAMES,
    slot: { skillId: 'en-look-starter-colors', kind: 'true-false', extraKind: 'true-false' },
  },
  {
    name: 'look-starter-numbers-spell',
    book: 'look',
    stage: 1,
    frames: SMALL_FRAMES,
    slot: { skillId: 'en-look-starter-numbers', kind: 'order-words', extraKind: 'spell-letters' },
  },
  {
    name: 'look-u1-true-false',
    book: 'look',
    stage: 2,
    frames: SMALL_FRAMES,
    slot: { skillId: 'en-look-u1-words', kind: 'true-false', extraKind: 'true-false' },
  },
  {
    name: 'look-u2-spell',
    book: 'look',
    stage: 2,
    frames: SMALL_FRAMES,
    slot: { skillId: 'en-look-u2-words', kind: 'order-words', extraKind: 'spell-letters' },
  },
  {
    name: 'look-u3-spell',
    book: 'look',
    stage: 3,
    frames: SMALL_FRAMES,
    slot: { skillId: 'en-look-u3-words', kind: 'order-words', extraKind: 'spell-letters' },
  },
  {
    name: 'look-u4-spell',
    book: 'look',
    stage: 3,
    frames: SMALL_FRAMES,
    slot: { skillId: 'en-look-u4-words', kind: 'order-words', extraKind: 'spell-letters' },
  },
] as const;

async function measure(page: Page, frame: string): Promise<string[]> {
  return page.evaluate((label) => {
    const bad: string[] = [];
    const run = document.querySelector('#english-test-run .english-run') as HTMLElement | null;
    const widget = document.querySelector(
      '#english-test-run .english-widget',
    ) as HTMLElement | null;
    if (!run || !widget) return [`${label}: run/widget missing`];
    if (run.scrollHeight > run.clientHeight + 1)
      bad.push(`${label}: scroll ${run.scrollHeight - run.clientHeight}px`);
    const listen = [...widget.querySelectorAll('button')].find((b) =>
      (b.textContent ?? '').includes('🔊'),
    ) as HTMLElement | undefined;
    if (!listen) bad.push(`${label}: no listen button`);
    else {
      const box = listen.getBoundingClientRect();
      if (box.width === 0 || box.bottom > innerHeight + 1 || box.top < -1)
        bad.push(
          `${label}: listen button off frame ${box.top.toFixed(0)}..${box.bottom.toFixed(0)}`,
        );
    }
    for (const el of widget.querySelectorAll('button')) {
      const box = el.getBoundingClientRect();
      if (box.width === 0) continue;
      if (box.height < 44) bad.push(`${label}: button height ${box.height.toFixed(0)}`);
      const font = Number.parseFloat(getComputedStyle(el).fontSize);
      if (font < 13) bad.push(`${label}: button font ${font}`);
      if (box.bottom > innerHeight + 1) bad.push(`${label}: button below frame`);
    }
    return bad;
  }, frame);
}

test('lent kinds fit CEC and early LOOK stages at phone and iPad frames', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'frames set here; one project');
  const press = presser(testInfo);
  const failures: string[] = [];
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  page.setDefaultTimeout(8000);

  for (const entry of KINDS) {
    const { name, book, stage, slot } = entry;
    await page.setViewportSize({ width: 412, height: 915 });
    await page.evaluate(
      ([b, s, st]) =>
        window.__game?.island.startScript(b, Array.from({ length: 3 }, () => s) as never, 7, st),
      [book, slot, stage] as const,
    );
    await expect(page.locator(`.english-widget[data-kind="${slot.kind}"]`)).toBeVisible();
    // The level host puts the run in an asking panel; the seam container is bare.
    await page.evaluate(() => {
      document.getElementById('english-test-run')?.classList.add('english-panel--asking');
    });
    for (const [w, h] of 'frames' in entry ? entry.frames : FRAMES) {
      await page.setViewportSize({ width: w, height: h });
      failures.push(...(await measure(page, `${name} ${w}x${h}`)));
    }
    await page.setViewportSize({ width: 375, height: 553 });
    await page.screenshot({
      animations: 'disabled',
      timeout: 30000,
      path: `test-results/extra-kinds/${name}-375x553.png`,
    });
    // Answer wrong once (photograph the feedback), then right.
    const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
    if (!expected) throw new Error(`${name}: no expected answer`);
    if (expected.kind === 'true-false') {
      await press(page.locator(`.english-tf-choice[data-tf="${!expected.value}"]`));
      await page.screenshot({
        animations: 'disabled',
        timeout: 30000,
        path: `test-results/extra-kinds/${name}-wrong.png`,
      });
      await press(page.locator(`.english-tf-choice[data-tf="${expected.value}"]`));
    } else if (expected.kind === 'case-pair') {
      const choices = page.locator('.english-widget button[data-option-index]');
      const wrong = expected.index === 0 ? 1 : 0;
      const check = page.locator('button:has-text("Kiểm tra")').first();
      await press(choices.nth(wrong));
      await press(check);
      await page.screenshot({
        animations: 'disabled',
        timeout: 30000,
        path: `test-results/extra-kinds/${name}-wrong.png`,
      });
      await press(choices.nth(expected.index));
      await press(check);
    } else if (expected.kind === 'order-words') {
      for (const word of expected.words) {
        await press(
          page
            .locator('.english-bank .english-tile')
            .filter({ hasText: new RegExp(`^${word}$`) })
            .first(),
        );
      }
      const check = page.locator('.english-check, button:has-text("Kiểm tra")').first();
      if (await check.isVisible().catch(() => false)) await press(check);
    }
    await page.waitForTimeout(600);
    await page.screenshot({
      animations: 'disabled',
      timeout: 30000,
      path: `test-results/extra-kinds/${name}-done.png`,
    });
    await page.evaluate(() => window.__game?.island.abort());
  }
  expect(failures).toEqual([]);
});
