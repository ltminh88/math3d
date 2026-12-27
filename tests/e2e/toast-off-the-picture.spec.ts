// On a phone held upright the notice at the start of a run ("Hôm nay bạn đã chơi phần này nhiều lần
// rồi…") stood over the picture of the question, the ruler or the clock, for its four seconds. It
// takes the place of VLM's words, which wait hidden, and lies on no other card. The "+10 XP" of a
// right answer floats above it.
import { type Page, test } from '@playwright/test';
import { enterFieldWithLongPlots } from './field-long-plots';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const NOTICE = {
  vi: 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.',
  en: 'You have played this part many times today. This time is just for practice, with no coins.',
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
  if (box.width < 100 || box.height < 20) faults.push('no notice');
  if (box.left < 0 || box.top < 0 || box.right > innerWidth) faults.push('outside the screen');
  const EVERY_LEVEL_HAS: Record<string, string> = {
    'the leave button': '.level-leave',
    'the zoom buttons': '.level-zoom',
    'the question': `.${level}-panel`,
    'the reward': '.reward-pop',
  };
  const SOME_HAVE: Record<string, string> = {
    'the progress': `:is(.${level}-progress, .${level}-dots)`,
    'the picture': `.${level}-scene > svg`,
  };
  for (const [name, selector] of Object.entries({ ...EVERY_LEVEL_HAS, ...SOME_HAVE })) {
    const card = layer.querySelector(selector)?.getBoundingClientRect();
    if (!card?.width || !card.height) {
      if (name in EVERY_LEVEL_HAS) faults.push(`${name} is not there`);
      continue;
    }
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

/** Runs in the page. Where the four sums of the Field ask their question while a notice is up. */
async function questionBesideTheNotice(words: string): Promise<string[]> {
  const notice = document.querySelector('#toast') as HTMLElement;
  notice.style.animation = 'none';
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const panel = document.querySelector('.field-panel') as HTMLElement;
  const without = panel.getBoundingClientRect().top;
  notice.textContent = words;
  notice.hidden = false;
  const box = notice.getBoundingClientRect();
  const asking = [...document.querySelectorAll<HTMLElement>('.field-speech, .field-prompt')].filter(
    (el) => el.checkVisibility({ visibilityProperty: true }) && el.textContent?.trim(),
  );
  const faults = asking.length === 1 ? [] : [`the question stands in ${asking.length} places`];
  for (const el of asking) {
    const said = el.getBoundingClientRect();
    if (said.top < box.bottom && said.bottom > box.top && said.left < box.right)
      faults.push('the question lies under the notice');
    if (said.top < 0 || said.bottom > innerHeight) faults.push('the question is off the screen');
  }
  if (panel.scrollHeight > panel.clientHeight + 1) faults.push('the panel scrolls');
  // The plot is drawn in what the panel leaves free: it must not change its size under a child's
  // counting finger when the notice goes.
  const higher = Math.round(without - panel.getBoundingClientRect().top);
  if (Math.abs(higher) > 1) faults.push(`the panel is ${higher} px higher until the notice goes`);
  notice.hidden = true;
  return faults;
}

for (const lang of ['vi', 'en'] as const)
  test(`field: the four sums keep their question while the notice is up (${lang})`, async ({
    page,
  }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await enterFieldWithLongPlots(page, 2);
    await expect(page.locator('.field-equations')).toBeVisible();
    const wrong: string[] = [];
    for (const [width, height] of [
      [320, 568],
      [375, 553],
      [360, 640],
      [390, 664],
      [375, 667],
      [412, 839],
      [592, 700],
      [620, 600],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      for (const fault of await page.evaluate(questionBesideTheNotice, NOTICE[lang]))
        wrong.push(`${width}x${height}: ${fault}`);
    }
    expect(wrong).toEqual([]);
  });
