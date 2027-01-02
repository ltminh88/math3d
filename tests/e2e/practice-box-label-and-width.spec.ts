// Two practice-box faults: a grade-3 Vietnamese question wore the maths
// "thinking challenge" badge (seen on tall windows, always announced), and
// a maths question with a multi/match step shrank its dialog from 880 px to
// 560 px the moment it was solved, because the wide rule hung on the answer
// frame still standing. The badge names the subject now, and the box keeps
// the width it asked in, step by step and once done.
import { type Page, test } from '@playwright/test';
import type { DailyPlannedStep } from '../../src/ui/daily-test-hook';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { solveMatchStep, solveSetClock } from './lesson-walkthrough-helpers';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

async function openDailyWith(page: Page, skillId: string, viet3Ready = false): Promise<void> {
  if (viet3Ready)
    await page.addInitScript(() => {
      globalThis.__VIET3_READY__ = true;
    });
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate((id) => window.__game?.seedFactStats({ [`sk:${id}`]: { box: 1 } }), skillId);
  await page.locator('#open-daily').tap();
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window, undefined, { timeout: 30_000 });
  const state = await page.evaluate(() => window.__daily?.state() ?? null);
  expect(state?.skillId, 'the seeded skill is the one asked').toBe(skillId);
}

const dialogWidth = (page: Page) =>
  page.evaluate(() => document.getElementById('dialog')?.getBoundingClientRect().width ?? 0);

const overflow = (page: Page) =>
  page.evaluate(() => {
    const content = document.getElementById('dialog-content');
    if (!content) return -1;
    return Math.max(
      content.scrollHeight - content.clientHeight,
      content.scrollWidth - content.clientWidth,
    );
  });

async function answerStep(page: Page, step: DailyPlannedStep, index: number): Promise<void> {
  const row = page.locator('#dialog-content .daily-steps .kit-step').nth(index);
  if (step.kind === 'number') {
    for (const digit of String(step.answer))
      await row.locator('.kit-pad').getByRole('button', { name: digit, exact: true }).tap();
    await row.locator('.kit-pad').getByRole('button', { name: 'Xong' }).tap();
  } else if (step.kind === 'choice')
    await row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }).tap();
  else if (step.kind === 'verdict') await row.locator(`[data-verdict="${step.answer}"]`).tap();
  else if (step.kind === 'set-clock') await solveSetClock(page, row, step, true);
  else if (step.kind === 'match') await solveMatchStep(page, row, step, true);
  else if (step.kind === 'multi') {
    for (const id of step.ids) await row.locator(`[data-choice="${id}"]`).tap();
    await row.locator('.kit-multi__done').tap();
  } else {
    for (const tile of step.answer)
      await row
        .locator('.kit-order__bank')
        .getByRole('button', { name: step.tiles[tile], exact: true })
        .tap();
    await row.locator('.kit-order__done').tap();
  }
  await expect(row).toHaveClass(/kit-step--done/);
}

for (const lang of ['vi', 'en'] as const) {
  test(`a vietnamese question wears its own badge (${lang})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'one touch screen is enough');
    if (lang === 'en')
      await page.addInitScript(() => {
        if (!localStorage.getItem('math3d.settings'))
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
      });
    await page.setViewportSize({ width: 834, height: 1170 });
    await openDailyWith(page, 'viet3-stage2', true);
    const badge = page.locator('#dialog-content .daily-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText(lang === 'vi' ? '📖 Tiếng Việt' : '📖 Vietnamese');
    const announced = page.locator('.kit-sr-only[aria-live="polite"]');
    await expect(announced).toContainText(lang === 'vi' ? 'Tiếng Việt' : 'Vietnamese');
    await expect(announced).not.toContainText(
      lang === 'vi' ? 'Thử thách suy luận' : 'Thinking challenge',
    );
    await expect(announced).not.toContainText('📖');
  });
}

const WIDTH_CASES = [
  { skillId: 'choose-all-correct', lang: 'vi', frame: { width: 1194, height: 810 } },
  { skillId: 'choose-all-correct', lang: 'en', frame: { width: 1133, height: 720 } },
  { skillId: 'add-sub-match', lang: 'vi', frame: { width: 1133, height: 720 } },
  { skillId: 'add-sub-match', lang: 'en', frame: { width: 1194, height: 810 } },
  { skillId: 'money-pick-notes', lang: 'vi', frame: { width: 782, height: 796 } },
  { skillId: 'viet3-stage6', lang: 'vi', frame: { width: 1194, height: 810 } },
] as const;

for (const { skillId, lang, frame } of WIDTH_CASES) {
  test(`the box keeps its width, asking to done: ${skillId} (${lang})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'one touch screen is enough');
    if (lang === 'en')
      await page.addInitScript(() => {
        if (!localStorage.getItem('math3d.settings'))
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
      });
    await page.setViewportSize(frame);
    await openDailyWith(page, skillId, skillId.startsWith('viet3-'));
    const asking = await dialogWidth(page);
    // A grade-3 Vietnamese box stands 560 px in a tall window; the wide maths box, over 700.
    if (skillId.startsWith('viet3-')) expect(asking, 'the viet3 box while asking').toBe(560);
    else expect(asking, 'the wide box while asking').toBeGreaterThan(700);
    expect(await overflow(page), 'no scroll while asking').toBeLessThanOrEqual(1);
    const steps = await page.evaluate(() => window.__daily?.steps() ?? null);
    if (!steps) throw new Error('daily steps missing');
    for (const [index, step] of steps.entries()) {
      await answerStep(page, step, index);
      const width = await dialogWidth(page);
      expect(
        Math.abs(width - asking),
        `width after step ${index + 1} (${width}) against asking (${asking})`,
      ).toBeLessThanOrEqual(0.5);
    }
    await expect(page.locator('#dialog-content .feedback')).toHaveClass(/success/);
    const done = await dialogWidth(page);
    expect(
      Math.abs(done - asking),
      `done width ${done} against asking ${asking}`,
    ).toBeLessThanOrEqual(0.5);
    expect(await overflow(page), 'no scroll once done').toBeLessThanOrEqual(1);
  });
}
