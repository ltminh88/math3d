// On a phone held upright the notice at the start of a run ("Hôm nay bạn đã chơi phần này nhiều lần
// rồi…") stood over the picture of the question, the ruler or the clock, for its four seconds. It
// takes the place of VLM's words, which wait hidden, and lies on no other card. The "+10 XP" of a
// right answer floats above it.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const NOTICE = {
  vi: 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.',
  en: 'You have played this part many times today. This time is practice only, no coins.',
} as const;
type Lang = keyof typeof NOTICE;

/** Runs in the page. What the notice and the reward of the level lie on, or `[]`. */
async function faultsOfTheNotice([level, words]: readonly [string, string]): Promise<string[]> {
  const layer = document.querySelector('.level-layer') as HTMLElement;
  const notice = document.querySelector('#toast') as HTMLElement;
  const reward = document.createElement('span');
  reward.className = 'reward-pop';
  reward.textContent = '+10 XP';
  layer.append(reward);
  for (const card of [notice, reward]) card.style.animation = 'none';
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  // After the wait: a notice of the game's own may have taken itself away meanwhile.
  notice.textContent = words;
  notice.hidden = false;
  const faults: string[] = [];
  const box = notice.getBoundingClientRect();
  if (box.left < 0 || box.top < 0 || box.right > innerWidth) faults.push('outside the screen');
  const CARDS: Record<string, string> = {
    'the leave button': '.level-leave',
    'the zoom buttons': '.level-zoom',
    'the progress': `.${level}-progress`,
    'the question': `.${level}-panel`,
    'the picture': `.${level}-scene > svg`,
    'the reward': '.reward-pop',
  };
  for (const [name, selector] of Object.entries(CARDS)) {
    const card = layer.querySelector(selector)?.getBoundingClientRect();
    if (!card) continue;
    const across = Math.min(box.right, card.right) - Math.max(box.left, card.left);
    const down = Math.min(box.bottom, card.bottom) - Math.max(box.top, card.top);
    if (across > 1 && down > 1) faults.push(`on ${name} ${Math.round(across)}x${Math.round(down)}`);
  }
  const said = layer.querySelector(`.${level}-guide, .field-speech`);
  if (!said) faults.push('no words of VLM');
  else if (getComputedStyle(said).visibility !== 'hidden') faults.push("on VLM's words");
  reward.remove();
  notice.hidden = true;
  return faults;
}

const FRAMES = [
  { width: 375, height: 553 },
  { width: 360, height: 640 },
  { width: 412, height: 839 },
  // Half of an 11-inch iPad beside another app.
  { width: 592, height: 810 },
];

async function noticeInEveryFrame(page: Page, level: string, lang: Lang): Promise<string[]> {
  const wrong: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await page.waitForTimeout(400);
    for (const fault of await page.evaluate(faultsOfTheNotice, [level, NOTICE[lang]] as const))
      wrong.push(`${frame.width}x${frame.height}: ${fault}`);
  }
  return wrong;
}

for (const skill of ['meas-ruler-read', 'clock-read-5min'])
  test(`${skill}: the notice leaves the picture clear`, async ({ page }) => {
    await openLevel(page, 'market', 'vi');
    await page.evaluate((s) => window.__levelSweep?.present(s, 3, 1), skill);
    await expect(page.locator('.market-scene > svg')).toBeVisible();
    expect(await noticeInEveryFrame(page, 'market', 'vi')).toEqual([]);
  });

for (const lang of ['vi', 'en'] as const)
  for (const level of ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS])
    test(`${level}: the notice lies on no other card (${lang})`, async ({ page }) => {
      await openLevel(page, level, lang);
      expect(await noticeInEveryFrame(page, level, lang)).toEqual([]);
    });
