// The quiz hint draws a x b as b groups of a stones. On low landscape
// phones nine or ten groups wrapped to a second row, and the answered
// bridge dialog scrolled 15-25 px at 740x360 and 10 px at 667x375. One
// table fact in five has that many groups, so a spec that takes whatever
// question is drawn only sees it by luck. Here any question will do: its
// own groups are copied up to the widest drawings the tables allow, so
// every run checks the same cases.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 740, height: 360 },
  { width: 640, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;

/** Groups and stones per group: the widest drawings, up to 10 x 10. */
const DRAWINGS = [
  { groups: 9, stones: 2 },
  { groups: 10, stones: 5 },
  { groups: 10, stones: 10 },
] as const;

/** Redraws the hint with copies of its own group, then checks every frame. */
async function checkDrawings(page: Page, state: string, failures: string[]): Promise<void> {
  for (const drawing of DRAWINGS) {
    await page.evaluate(({ groups, stones }) => {
      const group = document.querySelector('.stone-group') as HTMLElement;
      const stone = group.querySelector('i') as HTMLElement;
      group.replaceChildren(...Array.from({ length: stones }, () => stone.cloneNode(true)));
      const box = document.querySelector('.stone-groups') as HTMLElement;
      box.replaceChildren(...Array.from({ length: groups }, () => group.cloneNode(true)));
    }, drawing);
    await checkFrames(page, `${state}, ${drawing.groups} groups of ${drawing.stones}`, failures);
  }
}

/** Scroll, rows of groups, stones per row and the build button, at every frame. */
async function checkFrames(page: Page, state: string, failures: string[]): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const content = document.getElementById('dialog-content') as HTMLElement;
      const groups = [...document.querySelectorAll('.stone-group')];
      const stones = [...(groups[0]?.querySelectorAll('i') ?? [])];
      const next = document.getElementById('next-question') as HTMLElement;
      const nextBox = next.getBoundingClientRect();
      const top = (el: Element) => Math.round(el.getBoundingClientRect().top);
      return {
        scroll: content.scrollHeight - content.clientHeight,
        groups: groups.length,
        rows: new Set(groups.map(top)).size,
        inFirstStoneRow: stones.filter((s) => top(s) === top(stones[0] as Element)).length,
        stones: stones.length,
        nextCut: nextBox.height > 0 && nextBox.bottom > window.innerHeight,
      };
    });
    const at = `${state} ${frame.width}x${frame.height}`;
    if (m.scroll > 1) failures.push(`${at}: dialog scrolls ${m.scroll}px`);
    if (m.rows !== 1) failures.push(`${at}: ${m.groups} groups on ${m.rows} rows`);
    // Rows of five let a child count a group at a glance.
    if (m.stones > 5 && m.inFirstStoneRow !== 5)
      failures.push(`${at}: ${m.inFirstStoneRow} stones in a row, want 5`);
    if (m.nextCut) failures.push(`${at}: build button below the frame`);
  }
}

test('nine or ten hint groups stay on one row on low landscape phones', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  await page.setViewportSize(FRAMES[0]);
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  await expect(page.locator('#interact')).toContainText('Nói chuyện với VLM');
  await page.locator('#interact').tap();
  await page.locator('#accept-quest').tap();
  await expect(page.locator('.answers .answer')).toHaveCount(3);
  await waitDialogSettled(page);
  const stones = Number(((await page.locator('.equation').textContent()) ?? '').match(/\d+/)?.[0]);

  const failures: string[] = [];
  await page.locator(`.answers .answer:not([data-value="${stones}"])`).first().tap();
  await page.locator('#hint').tap();
  await expect(page.locator('.stone-group').first()).toBeVisible();
  await checkDrawings(page, 'wrong + hint', failures);

  await page.setViewportSize(FRAMES[0]);
  await page.locator(`.answers .answer[data-value="${stones}"]`).tap();
  await expect(page.locator('#next-question')).toBeVisible();
  await checkDrawings(page, 'answered', failures);

  expect(failures).toEqual([]);
});
