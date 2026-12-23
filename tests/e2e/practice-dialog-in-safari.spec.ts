// The practice dialog in Safari's engine, the one the children's iPads use. Safari 26 does not
// look again at some style rules that Chrome follows, so a dialog can fit in every other spec and
// still scroll on an iPad: it once kept the layout of the first question for the whole lesson.
import { type Page, test } from '@playwright/test';
import type { PlannedStep } from '../../src/levels/shared/planned-steps';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { staleStyles } from './stale-styles';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

// Safari's own bars take about 75 px of the screen's height.
const FRAMES = [
  { width: 393, height: 659 },
  { width: 768, height: 950 },
  { width: 820, height: 1106 },
  { width: 1024, height: 694 },
  { width: 1080, height: 735 },
  { width: 1180, height: 746 },
  { width: 1194, height: 760 },
];

/** Fonts wrap a little differently from one system to the next. */
const ONE_LINE = 24;

async function openDialogOnce(page: Page): Promise<void> {
  await openAs(page, GRADE3_NAME);
  await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  await waitDialogSettled(page);
}

/** Taps the first step's answer as a child does, right or wrong. */
async function tapAnswer(page: Page, step: PlannedStep | undefined, right: boolean) {
  const row = page.locator('#dialog-content .kit-step').first();
  if (step?.kind === 'choice') {
    const buttons = row.locator('.kit-choices button');
    const labels = (await buttons.allTextContents()).map((label) => label.trim());
    await buttons.nth(labels.findIndex((label) => (label === step.label.trim()) === right)).tap();
  } else if (step?.kind === 'number') {
    for (const digit of String(step.answer + (right ? 0 : 1)))
      await row.getByRole('button', { name: digit, exact: true }).tap();
    await row.locator('.kit-pad__key--ok').tap();
  } else throw new Error(`no way to answer ${step?.kind}`);
}

for (const asks of ['in words', 'with a picture'] as const)
  test(`every question ${asks} fits an iPad with Safari's bars showing`, async ({ page }) => {
    await openDialogOnce(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const states = await questionStates(page, asks);
      expect(states.length, 'states looked at').toBeGreaterThan(1000);
      const scrolling = states.filter((state) => Math.max(state.dialog, state.question) > ONE_LINE);
      for (const state of scrolling.slice(0, 2))
        found.push(
          `${frame.width}x${frame.height} ${state.name}: scrolls (${scrolling.length} states)`,
        );
    }
    expect(found).toEqual([]);
  });

/** A number question, one with answers to choose and one with a picture. */
const PLAYED = ['wp-times-then-add', 'num-read-write-1000', 'meas-area-count'];

test('the dialog keeps no style of an earlier moment', async ({ page }) => {
  await openDialogOnce(page);
  const found: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    for (const skill of PLAYED) {
      const at = `${frame.width}x${frame.height} ${skill}`;
      const look = async (moment: string) => {
        for (const line of await staleStyles(page, '#dialog'))
          found.push(`${at} ${moment}: ${line}`);
      };
      const step = await page.evaluate(
        (id) => window.__game?.openPracticeItem(id, 1, 1)?.steps[0],
        skill,
      );
      await look('asked');
      await tapAnswer(page, step, false);
      await expect(page.locator('#dialog-content .feedback')).not.toBeEmpty();
      await look('answered wrong');
      await page.locator('#dialog-content .daily-hint').tap();
      await look('hint open');
      await tapAnswer(page, step, true);
      await expect(page.locator('#dialog-content .kit-step--done').first()).toBeVisible();
      await look('first step done');
    }
  }
  expect(found).toEqual([]);
});
