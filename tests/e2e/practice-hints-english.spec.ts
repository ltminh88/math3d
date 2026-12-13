// In English, the hint under a table item in Daily practice and in Lesson review
// reads in English, like the bridge quiz's hint. The second rung is checked: it is
// fully translated for every form (multiplication, division, which-fact, compare-sign).
import { type Page, type TestInfo, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { pinProfileUuid } from './pin-profile-uuid';

test.use({ locale: 'en-US' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const VIETNAMESE_LETTER = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function bootInEnglish(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (!localStorage.getItem('math3d.settings'))
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await page.goto('/');
  // The world build + store open can take over 30 s under parallel load on this VM.
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function press(page: Page, selector: string, touch: boolean): Promise<void> {
  const target = page.locator(selector);
  await expect(target).toBeVisible();
  if (touch) await target.tap();
  else await target.click();
}

/** Climbs the open table item's hint ladder to the second rung and checks its text. */
async function expectSecondHintInEnglish(page: Page, touch: boolean): Promise<void> {
  const content = page.locator('#dialog-content');
  await expect(content.locator('.answers .answer').first()).toBeVisible();
  await press(page, '#dialog-content #hint', touch);
  await press(page, '#dialog-content #hint', touch);
  const hint = content.locator('#hint-area p');
  await expect(hint).toBeVisible();
  const text = ((await hint.textContent()) ?? '').trim();
  expect(text.length).toBeGreaterThan(0);
  expect(text, `hint "${text}"`).not.toMatch(VIETNAMESE_LETTER);
}

test('daily practice: a table item hint reads in English', async ({ page }, info) => {
  const touch = isTouch(info);
  await bootInEnglish(page);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() =>
    window.__game?.seedFactStats({
      'mul:3x4': { box: 1 },
      'mul:4x6': { box: 2 },
      'div:12/3': { box: 1 },
      'div:20/4': { box: 2 },
    }),
  );
  await press(page, '#open-daily', touch);
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await expectSecondHintInEnglish(page, touch);
});

test('lesson review: a table item hint reads in English', async ({ page }, info) => {
  const touch = isTouch(info);
  // Lesson 5 also deals two skill items, in an order seeded by the profile id: a pinned id
  // makes the first item a table item every run.
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000005');
  await bootInEnglish(page);
  await press(page, '#open-lesson', touch);
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await press(page, 'button.lesson-row[data-lesson="5"]', touch);
  await waitDialogSettled(page);
  await expect.poll(() => page.evaluate(() => window.__lesson?.state().kind ?? null)).toBe('quiz');
  await expectSecondHintInEnglish(page, touch);
});
