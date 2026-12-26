// The button that closes the practice box lies over its upper right corner, and on a phone held
// sideways the answers begin there. A finger that aims at the end of an answer must never close the
// practice, so no answer and no key runs under that button, whatever state the question is in.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { openPracticeWithEnglish, walkEnglishQuestions } from './practice-english-questions';
import { walkPracticeQuestions } from './practice-question-walk';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

interface Frame {
  width: number;
  height: number;
  notch: number;
}
const LOWEST = { width: 667, height: 331, notch: 0 };
const FRAMES = [
  LOWEST,
  { width: 693, height: 320, notch: 49 },
  { width: 740, height: 360, notch: 0 },
  { width: 844, height: 390, notch: 47 },
];

interface Corner {
  /** What lies under the close button, with how much of it. */
  under: string[];
  /** Answers and keys looked at. */
  keys: number;
}

/** Runs in the page, without anything from outside, so it can be sent there as source. */
function cornerInPage(): Corner {
  const close = document.getElementById('close-dialog');
  const steps = document.querySelector('#dialog-content .daily-steps')?.getBoundingClientRect();
  if (!close?.offsetWidth || !steps) throw new Error('no practice box with a close button');
  const at = close.getBoundingClientRect();
  const asked =
    '#dialog-content :is(.english-widget, .kit-step:not(.kit-step--done)) :is(button, .trace-pad)';
  const keys = [...document.querySelectorAll(asked)].filter((key) => key.checkVisibility());
  const under: string[] = [];
  for (const key of keys) {
    const box = key.getBoundingClientRect();
    // Some px beyond its edge too: a wider touch area would take the taps there.
    const left = Math.max(box.left, at.left - 12);
    const right = Math.min(box.right, at.right + 12);
    const top = Math.max(box.top, at.top - 12, steps.top);
    const bottom = Math.min(box.bottom, at.bottom + 12, steps.bottom);
    let wide = 0;
    let high = 0;
    for (let x = left + 0.5; x < right; x += 1)
      for (let y = top + 0.5; y < bottom; y += 1)
        if (close.contains(document.elementFromPoint(x, y))) {
          wide = Math.max(wide, box.right - x);
          high = Math.max(high, y - box.top);
        }
    const says = key.getAttribute('aria-label') ?? key.textContent?.trim();
    if (wide > 0) under.push(`"${says}" ${Math.ceil(wide)}x${Math.ceil(high)} px`);
  }
  return { under, keys: keys.length };
}

async function setFrame(page: Page, { width, height, notch }: Frame): Promise<void> {
  await page.setViewportSize({ width, height });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: notch, right: notch, bottom: notch ? 21 : 0 },
  });
  await page.waitForTimeout(300);
}

const faultsOf = (looks: (Corner & { name: string })[]) =>
  looks.flatMap(({ name, under }) => under.map((key) => `${name}: ${key}`));

for (const frame of FRAMES)
  test(`no English answer runs under the close button at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await openPracticeWithEnglish(page);
    await setFrame(page, frame);
    const looks = await walkEnglishQuestions<Corner>(page, cornerInPage.toString());
    expect(looks.filter((look) => look.keys === 0).map((look) => look.name)).toEqual([]);
    const faults = faultsOf(looks);
    expect(faults.slice(0, 20), `${faults.length} faults`).toEqual([]);
  });

test('no key of a maths question runs under the close button', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  await waitDialogSettled(page);
  await setFrame(page, LOWEST);
  const faults: string[] = [];
  for (const asks of ['with a picture', 'in words'] as const) {
    const looks = await walkPracticeQuestions<Corner>(page, asks, cornerInPage.toString());
    expect(looks.length, `states ${asks}`).toBeGreaterThan(200);
    faults.push(...faultsOf(looks));
  }
  expect(faults.slice(0, 20), `${faults.length} faults`).toEqual([]);
});
