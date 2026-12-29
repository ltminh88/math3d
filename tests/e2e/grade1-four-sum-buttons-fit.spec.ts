// Four sum buttons ("10 − 1") on the grade-1 card: two rows of two on an
// upright phone and in a wide, low window, each sum on one line, the card
// never scrolling — asked, hinted and answered wrong, with a voice, in both
// languages.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const FRAMES = [
  [320, 568],
  [360, 640],
  [375, 667],
  [412, 839],
  [853, 601],
  [900, 560],
  [962, 601],
  [704, 702],
  [748, 720],
  [782, 713],
  [795, 727],
] as const;

const STORIES = {
  vi: 'Phép tính nào có kết quả lớn nhất?',
  en: 'Which sum has the biggest answer?',
} as const;
const NUMBER_STORIES = {
  vi: 'Số nào bé nhất?',
  en: 'Which number is smallest?',
} as const;

async function show(page: Page, language: keyof typeof STORIES, sums = true): Promise<void> {
  const item = {
    skillId: 'g1-greatest-least',
    tier: 3,
    story: { key: sums ? STORIES[language] : NUMBER_STORIES[language] },
    steps: [
      {
        kind: 'choice',
        prompt: { key: '' },
        options: (sums ? ['10 − 1', '10 − 10', '9 + 1', '8 − 2'] : ['9', '8', '7', '10']).map(
          (key, i) => ({
            id: String(i),
            label: { key },
            correct: i === (sums ? 2 : 2),
            ...(i === 2 ? {} : { misconception: 'careless' }),
          }),
        ),
      },
    ],
    work: [],
    hints: [
      [
        { key: 'Tính kết quả từng phép tính trước nhé.' },
        { key: 'Tính từng kết quả, rồi so sánh các kết quả với nhau.' },
      ],
    ],
  };
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  await expect(page.locator('.math1-panel .kit-choices button')).toHaveCount(4);
}

function look(page: Page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.math1-panel') as HTMLElement;
    const faults: string[] = [];
    if (panel.scrollHeight > panel.clientHeight + 1)
      faults.push(`scrolls ${panel.scrollHeight - panel.clientHeight} px`);
    const buttons = [...panel.querySelectorAll<HTMLElement>('.kit-choices button')];
    const rows = new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().top)));
    if (rows.size !== 2) faults.push(`${rows.size} rows of buttons`);
    for (const button of buttons) {
      const range = document.createRange();
      range.selectNodeContents(button);
      const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
      if (lines.size > 1) faults.push(`"${button.textContent}" on ${lines.size} lines`);
      const { width, height } = button.getBoundingClientRect();
      if (height < 43.5 || width < 43.5)
        faults.push(`"${button.textContent}" ${Math.round(width)} x ${Math.round(height)}`);
    }
    return faults;
  });
}

for (const [width, height] of FRAMES)
  test(`four sum buttons fit two by two at ${width}x${height}`, async ({ page }) => {
    await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
    await giveTheDeviceAVoice(page);
    await page.setViewportSize({ width, height });
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
    await expect(page.locator('.math1-panel .kit-question-speaker')).toBeVisible();
    for (const language of ['vi', 'en'] as const)
      for (const sums of [true, false]) {
        await show(page, language, sums);
        expect.soft(await look(page), `${language} ${sums ? 'sums' : 'numbers'} asked`).toEqual([]);
        const hint = page.locator('.numberfort-hint-button');
        for (let i = 0; i < 3; i++) await hint.click();
        await page.locator('.math1-panel .kit-choices button').last().click();
        await expect(page.locator('.math1-panel > .feedback')).not.toBeEmpty();
        expect
          .soft(await look(page), `${language} ${sums ? 'sums' : 'numbers'} hint and miss`)
          .toEqual([]);
      }
  });
