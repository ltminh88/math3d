// The longest English number readings ("seventy-three thousand three
// hundred and seventy-three", 54 letters) in the practice dialog on low
// sideways phones: asking and after a wrong pick, the question area does
// not scroll, choice text keeps its 16 px floor, buttons stay at least
// 44 px tall and no choice text is cut off.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'en-GB' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'every frame is set by hand');
});

const FRAMES = [
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 640, height: 360 },
] as const;

const ITEMS = [
  ['num-read-write-100000', 161],
  ['num-read-write-100000', 374],
  ['num-read-write-10000', 374],
] as const;

interface Measured {
  dialogScroll: number;
  itemScroll: number;
  fontPx: number;
  shortButtons: string[];
  cutOff: string[];
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const content = document.getElementById('dialog-content');
    if (!content) throw new Error('dialog missing');
    const choices = [...content.querySelectorAll<HTMLElement>('.kit-choices button')];
    const itemAreas = [...content.querySelectorAll('.daily-steps')];
    return {
      dialogScroll: content.scrollHeight - content.clientHeight,
      itemScroll: Math.max(0, ...itemAreas.map((el) => el.scrollHeight - el.clientHeight)),
      fontPx: choices.length
        ? Math.min(...choices.map((b) => Number.parseFloat(getComputedStyle(b).fontSize)))
        : 0,
      shortButtons: choices
        .filter((b) => b.getBoundingClientRect().height < 44)
        .map(
          (b) =>
            `"${(b.textContent ?? '').trim()}" ${Math.round(b.getBoundingClientRect().height)}px`,
        ),
      cutOff: choices
        .filter((b) => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1)
        .map((b) => `"${(b.textContent ?? '').trim()}"`),
    };
  });
}

async function check(page: Page, where: string, failures: string[]): Promise<void> {
  const m = await measure(page);
  if (m.dialogScroll > 1) failures.push(`${where}: dialog scrolls ${m.dialogScroll}px`);
  if (m.itemScroll > 1) failures.push(`${where}: question area scrolls ${m.itemScroll}px`);
  if (m.fontPx < 16) failures.push(`${where}: choice text shrank to ${m.fontPx}px`);
  for (const short of m.shortButtons) failures.push(`${where}: button under 44px: ${short}`);
  for (const cut of m.cutOff) failures.push(`${where}: choice text cut off: ${cut}`);
}

/** Picks a wrong choice, reopening the same item if a pick turns out right. */
async function pickWrong(page: Page, skill: string, seed: number): Promise<void> {
  const choices = page.locator('#dialog-content .kit-choices button');
  for (let pick = 0; pick < (await choices.count()); pick++) {
    await choices.nth(pick).tap();
    await waitDialogSettled(page);
    const feedback = page.locator('#dialog-content .feedback');
    if ((await feedback.count()) && !/success/.test((await feedback.getAttribute('class')) ?? ''))
      return;
    await page.evaluate(
      ([s, n]) => window.__game?.openPracticeItem(s as string, n as number, 1),
      [skill, seed],
    );
    await waitDialogSettled(page);
  }
  throw new Error('no wrong choice found');
}

test('long English readings fit low sideways phones, asking and wrong', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('math3d.settings'))
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await openAs(page, GRADE3_NAME);
  const failures: string[] = [];
  for (const [skill, seed] of ITEMS) {
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      await page.evaluate(
        ([s, n]) => window.__game?.openPracticeItem(s as string, n as number, 1),
        [skill, seed],
      );
      await waitDialogSettled(page);
      const where = `${skill} seed ${seed} ${frame.width}x${frame.height}`;
      await check(page, `${where} asking`, failures);
      await pickWrong(page, skill, seed);
      await check(page, `${where} wrong`, failures);
    }
  }
  expect(failures, failures.join('\n')).toEqual([]);
});
