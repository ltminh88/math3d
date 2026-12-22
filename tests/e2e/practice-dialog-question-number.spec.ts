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
import { pinProfileUuid } from './pin-profile-uuid';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

async function boot(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function openPicker(page: Page, title = 'Chọn bài để luyện'): Promise<void> {
  const button = page.locator('#open-lesson');
  await expect(button).toBeVisible();
  await button.tap();
  await expect(page.locator('#dialog-content')).toContainText(title);
  await waitDialogSettled(page);
}

async function startLesson(page: Page, n: number, title?: string): Promise<void> {
  await openPicker(page, title);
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

test('lesson 31: no question line runs under the close button on landscape phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 740, height: 360 });
  // Pin the gram item: the lesson's other skill sits in the top box, so the
  // unseen gram skill is dealt first, with a fixed profile and day.
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 11, 21, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000031');
  await boot(page);
  await page.evaluate(() =>
    window.__game?.seedFactStats({
      'sk:meas-gram-calc': { box: 5, attempts: 4 },
      'sk:meas-gram': { box: 1, attempts: 4 },
    }),
  );
  await startLesson(page, 31);
  const state = await page.evaluate(() => window.__lesson?.state());
  expect(state?.skillId, 'the pinned item is the gram skill').toBe('meas-gram');
  await expect(page.locator('#dialog-content .kit-step__prompt')).toContainText(
    'nặng bao nhiêu gam?',
  );
  const bad: string[] = [];
  for (const [width, height] of [
    [667, 375],
    [740, 360],
    [844, 390],
    [915, 412],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const hits = await page.evaluate(() => {
      const close = document.getElementById('close-dialog') as HTMLElement;
      const c = close.getBoundingClientRect();
      const out: string[] = [];
      const hosts = document.querySelectorAll(
        '#dialog-title, .kit-step-card__story, .kit-step__prompt, .kit-step__statement',
      );
      for (const host of hosts) {
        const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            const w = Math.min(r.right, c.right) - Math.max(r.left, c.left);
            const h = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
            if (w > 0.5 && h > 0.5)
              out.push(
                `"${(node.textContent ?? '').trim().slice(0, 40)}" under close ${Math.round(w)}x${Math.round(h)}`,
              );
          }
        }
      }
      const content = document.getElementById('dialog-content') as HTMLElement;
      out.push(`overflow ${content.scrollHeight - content.clientHeight}px`);
      return out;
    });
    for (const hit of hits) if (!hit.startsWith('overflow')) bad.push(`${width}x${height}: ${hit}`);
  }
  expect(bad).toEqual([]);
});

test.describe('in English', () => {
  test.use({ locale: 'en-US' });

  test('picker grouped numbers and the gram question stay clear', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.addInitScript((startMs) => {
      Date.now = () => startMs;
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
    }, new Date(2026, 11, 21, 8, 0, 0).getTime());
    await pinProfileUuid(page, '00000000-0000-4000-8000-000000000031');
    await boot(page);
    await openPicker(page, 'Choose a lesson to practice');
    const breaks = await page.evaluate(() => {
      for (const topic of document.querySelectorAll('details.lesson-topic'))
        (topic as HTMLDetailsElement).open = true;
      const out: string[] = [];
      for (const host of document.querySelectorAll(
        '#lesson-continue, .lesson-row__title, .lesson-topic__name',
      )) {
        const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? '';
          for (const match of text.matchAll(/\d[\d, ]*\d/g)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const tops = [...range.getClientRects()].map((r) => Math.round(r.top));
            if (new Set(tops).size > 1) out.push(`"${match[0]}" breaks in "${text.trim()}"`);
          }
        }
      }
      return out;
    });
    expect(breaks).toEqual([]);
    await page.locator('#close-dialog').tap();
    await page.waitForTimeout(300);
    await page.evaluate(() =>
      window.__game?.seedFactStats({
        'sk:meas-gram-calc': { box: 5, attempts: 4 },
        'sk:meas-gram': { box: 1, attempts: 4 },
      }),
    );
    await page.setViewportSize({ width: 740, height: 360 });
    await startLesson(page, 31, 'Choose a lesson to practice');
    const state = await page.evaluate(() => window.__lesson?.state());
    expect(state?.skillId).toBe('meas-gram');
    const bad: string[] = [];
    for (const [width, height] of [
      [667, 375],
      [740, 360],
      [844, 390],
      [915, 412],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(250);
      const m = await measureMarker(page);
      if (m.gap < 8) bad.push(`${width}x${height}: marker gap ${m.gap}px`);
      if (m.overflow > 0) bad.push(`${width}x${height}: dialog scrolls ${m.overflow}px`);
      const hits = await page.evaluate(() => {
        const c = (document.getElementById('close-dialog') as HTMLElement).getBoundingClientRect();
        const out: string[] = [];
        for (const host of document.querySelectorAll(
          '#dialog-title, .kit-step-card__story, .kit-step__prompt, .kit-step__statement',
        )) {
          const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const r of range.getClientRects()) {
              const w = Math.min(r.right, c.right) - Math.max(r.left, c.left);
              const h = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
              if (w > 0.5 && h > 0.5)
                out.push(`"${(node.textContent ?? '').trim().slice(0, 40)}" under close`);
            }
          }
        }
        return out;
      });
      for (const hit of hits) bad.push(`${width}x${height}: ${hit}`);
    }
    expect(bad).toEqual([]);
  });
});
