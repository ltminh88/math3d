// The longest little stories of grade-1 maths, asked and with a hint: picture, question, answers and
// hint each have a place of their own, and the card leaves the progress and VLM's words in sight. A
// card that need not scroll can still lay its hint over the last line of the question, so this looks
// at the boxes themselves, on the window sizes where the question has the least room.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const SCREENS = [
  [1194, 834],
  [1133, 744],
  [1133, 720],
  [1080, 735],
  [1024, 744],
  [1280, 720],
  [1007, 601],
  [962, 601],
  [795, 834],
  [782, 796],
  [748, 720],
  [834, 1194],
  [768, 1024],
  [744, 1133],
] as const;

/** Seeds of `g1-picture-story` with the longest sentence there is, with a number pad beside it. */
const LONGEST = { vi: 35, en: 32 } as const;

async function openStage(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  // A loudspeaker takes room beside the question, in English too.
  await giveTheDeviceAVoice(page);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

/** What lies over what, and how far the card would have to be scrolled. */
const faultsInPage = (): string[] => {
  const boxes = (names: Record<string, string>) =>
    Object.entries(names).flatMap(([name, selector]) => {
      const element = document.querySelector(selector);
      const box = element?.getBoundingClientRect();
      return box && box.width > 0 && box.height > 0 ? [{ name, box }] : [];
    });
  const inside = boxes({
    picture: '.math1-panel > .numberfort-scene > svg',
    question: '.math1-panel .kit-step-card__story',
    answers: '.math1-panel .kit-step-card__steps',
    'hint button': '.math1-panel > .numberfort-hint-button',
    hint: '.math1-panel > .numberfort-hint',
  });
  const around = boxes({
    card: '.math1-panel',
    progress: '.numberfort-progress',
    "VLM's words": '.numberfort-guide',
  });
  const faults: string[] = [];
  for (const group of [inside, around])
    group.forEach((a, i) => {
      for (const b of group.slice(i + 1)) {
        const wide = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const high = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        if (wide > 1 && high > 1) faults.push(`${b.name} over ${a.name} by ${Math.round(high)} px`);
      }
    });
  if (inside.length < 4 || around.length < 3) faults.push('something is missing');
  const card = document.querySelector('.math1-panel');
  const scroll = card ? card.scrollHeight - card.clientHeight : 0;
  if (scroll > 1) faults.push(`scrolls ${scroll} px`);
  return faults;
};

for (const lang of ['vi', 'en'] as const)
  test(`the longest stories keep their room beside picture, answers and hint (${lang})`, async ({
    page,
  }) => {
    await openStage(page, lang);
    const wrong: string[] = [];
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150); // The card follows the new size.
      await page.evaluate(
        (seed) => window.__levelSweep?.present('g1-picture-story', seed, 1),
        LONGEST[lang],
      );
      await expect(page.locator('.math1-panel .kit-pad__key').first()).toBeVisible();
      await expect(page.locator('.math1-panel .kit-question-speaker')).toBeVisible();
      const look = async (state: string) => {
        for (const fault of await page.evaluate(faultsInPage))
          wrong.push(`${width}x${height} ${state}: ${fault}`);
      };
      await look('asked');
      for (let i = 1; i <= 3; i++) await page.locator('.numberfort-hint-button').click();
      await look('with the third hint');
    }
    expect(wrong, `${wrong.length} faults`).toEqual([]);
  });
