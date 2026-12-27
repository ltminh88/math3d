// An 8-inch tablet held sideways, and an iPad that gives a third of its screen away, leave the game
// a low or a narrow window. The practice box stood there in one column 560 px wide: number keys, the
// hint and the way on lay up to 300 px below its edge. Every question stands there whole now, beside
// its picture or its story, in every state a child can reach.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { openPracticeWithEnglish, walkEnglishQuestions } from './practice-english-questions';
import { walkPracticeQuestions } from './practice-question-walk';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

const WINDOWS = [
  // An 8-inch tablet with the game installed, and in Chrome.
  { width: 853, height: 533 },
  { width: 962, height: 601 },
  // Two thirds of an iPad mini and of an 11-inch iPad; the last one with the game installed, under
  // the status bar.
  { width: 748, height: 670 },
  { width: 795, height: 760 },
  { width: 782, height: 796 },
];

interface Look {
  faults: string[];
}

/** Runs in the page, without anything from outside, so it can be sent there as source. */
function lookInPage(): Look {
  // Fonts wrap a little differently from one system to the next: a list may be one line too long.
  const ONE_LINE = 24;
  const faults: string[] = [];
  const frame = (document.querySelector('#dialog') as HTMLElement).getBoundingClientRect();
  if (frame.top < -1 || frame.bottom > innerHeight + 1) faults.push('the box leaves the screen');
  for (const [part, room] of [
    ['#dialog', 1],
    ['#dialog-content', 1],
    ['#dialog-content > .daily-scene', ONE_LINE],
    ['#dialog-content > .daily-steps', ONE_LINE],
  ] as const) {
    const el = document.querySelector<HTMLElement>(part);
    if (!el || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    const over = el.scrollHeight - el.clientHeight;
    if (over > room) faults.push(`${part} scrolls ${over} px`);
  }
  for (const button of document.querySelectorAll<HTMLElement>('#dialog button')) {
    const box = button.getBoundingClientRect();
    if (!box.width || !button.checkVisibility()) continue;
    const name = `"${(button.textContent ?? '').trim().slice(0, 20)}"`;
    if (box.bottom > frame.bottom + 1) faults.push(`${name} out of sight`);
    if (Math.min(box.width, box.height) < 43.5)
      faults.push(`${name} ${Math.round(box.width)}x${Math.round(box.height)}`);
    if (button.scrollWidth > button.clientWidth + 1) faults.push(`${name} cut`);
  }
  return { faults };
}

/** The first few of them, so that a failure says where to look. */
function listed(at: string, looks: Array<Look & { name: string }>): string[] {
  const bad = looks.filter((look) => look.faults.length > 0);
  return bad
    .slice(0, 4)
    .map((look) => `${at} ${look.name}: ${look.faults.slice(0, 3).join(', ')} (${bad.length})`);
}

async function speak(page: Page, lang: string): Promise<void> {
  await page.addInitScript(
    (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
    lang,
  );
}

for (const lang of ['vi', 'en']) {
  test(`every maths question fits the practice box of a small window (${lang})`, async ({
    page,
  }) => {
    await speak(page, lang);
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
    await waitDialogSettled(page);
    const found: string[] = [];
    for (const size of WINDOWS) {
      await page.setViewportSize(size);
      for (const asks of ['with a picture', 'in words'] as const) {
        const looks = await walkPracticeQuestions<Look>(page, asks, lookInPage.toString());
        expect(looks.length, 'states looked at').toBeGreaterThan(1000);
        found.push(...listed(`${size.width}x${size.height}`, looks));
      }
    }
    expect(found).toEqual([]);
  });

  test(`every English question fits the practice box of a small window (${lang})`, async ({
    page,
  }) => {
    await speak(page, lang);
    await openPracticeWithEnglish(page);
    const found: string[] = [];
    for (const size of WINDOWS) {
      await page.setViewportSize(size);
      await page.waitForTimeout(300);
      const looks = await walkEnglishQuestions<Look>(page, lookInPage.toString());
      found.push(...listed(`${size.width}x${size.height}`, looks));
    }
    expect(found).toEqual([]);
  });
}
