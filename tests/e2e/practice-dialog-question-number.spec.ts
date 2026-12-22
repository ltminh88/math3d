// The step number of a practice item must stay whole and clear of the words:
// on short upright phones a scene item's "1." was clipped to its full stop
// (the steps list dropped its indent, so the outside marker fell out of the
// scrolling area), and on phone landscape the marker stuck to the story
// text. In the lesson picker, a grouped number in a lesson or topic name
// ("phạm vi 1 000", "số đến 100 000") broke across two lines at its space.
// Measured on a phone frame; the dialog must not scroll more than before.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

async function boot(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function openPicker(page: Page): Promise<void> {
  const button = page.locator('#open-lesson');
  await expect(button).toBeVisible();
  await button.tap();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
}

async function startLesson(page: Page, n: number): Promise<void> {
  await openPicker(page);
  const row = page.locator(`button.lesson-row[data-lesson="${n}"]`);
  if (!(await row.isVisible())) {
    await row.evaluate((el) => {
      const topic = el.closest('details');
      if (topic) topic.open = true;
    });
  }
  await row.scrollIntoViewIfNeeded();
  await row.tap();
  await expect(page.locator('#dialog-content .daily-steps')).toBeVisible();
  await waitDialogSettled(page);
}

type Marker = { gap: number; promptLeft: number; contentLeft: number; overflow: number };

async function measureMarker(page: Page): Promise<Marker> {
  return page.evaluate(() => {
    const content = document.getElementById('dialog-content') as HTMLElement;
    const steps = content.querySelector('.kit-step-card__steps') as HTMLElement;
    const prompt = content.querySelector('.kit-step__prompt, .kit-step__statement') as HTMLElement;
    const range = document.createRange();
    range.selectNodeContents(prompt);
    const text = range.getClientRects()[0] as DOMRect;
    const list = steps.getBoundingClientRect();
    return {
      // The marker sits between the list edge and the first word: outside
      // with no indent it is clipped away and this gap is zero.
      gap: Math.round(text.left - list.left),
      promptLeft: Math.round(text.left),
      contentLeft: Math.round(content.getBoundingClientRect().left),
      overflow: content.scrollHeight - content.clientHeight,
    };
  });
}

for (const lesson of [73, 30]) {
  test(`lesson ${lesson}: step number stays whole and clear on phone frames`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await boot(page);
    await startLesson(page, lesson);
    const bad: string[] = [];
    for (const [width, height] of [
      [360, 640],
      [375, 667],
      [740, 360],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(250);
      const m = await measureMarker(page);
      if (m.gap < 8)
        bad.push(`${width}x${height}: marker gap ${m.gap}px, overflow ${m.overflow}px`);
      if (m.promptLeft < m.contentLeft + 8)
        bad.push(`${width}x${height}: prompt at ${m.promptLeft}, content at ${m.contentLeft}`);
      // These frames did not scroll before the fix; they still must not.
      if (m.overflow > 0) bad.push(`${width}x${height}: dialog scrolls ${m.overflow}px`);
    }
    expect(bad).toEqual([]);
  });
}

test('lesson picker: grouped numbers in names never break across lines', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await boot(page);
  await openPicker(page);
  const bad = await page.evaluate(() => {
    for (const topic of document.querySelectorAll('details.lesson-topic'))
      (topic as HTMLDetailsElement).open = true;
    const out: string[] = [];
    const hosts = document.querySelectorAll(
      '#lesson-continue, .lesson-row__title, .lesson-topic__name',
    );
    for (const host of hosts) {
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const match of text.matchAll(/\d [\d ]*\d/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const tops = [...range.getClientRects()].map((r) => Math.round(r.top));
          if (new Set(tops).size > 1) out.push(`"${match[0]}" breaks in "${text.trim()}"`);
        }
      }
    }
    const content = document.getElementById('dialog-content') as HTMLElement;
    out.push(`picker overflow ${content.scrollHeight - content.clientHeight}px`);
    return out;
  });
  expect(bad.filter((line) => !line.startsWith('picker overflow'))).toEqual([]);
});
