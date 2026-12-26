// A notice ("Hôm nay bạn đã chơi phần này nhiều lần rồi…") stands in the place of VLM's words for
// its four seconds, and the "+2 XP" beside the buttons. On tablets and windows held sideways they
// lay across the heading and the picture of the question, up to 559 px of height across
// "8 × 2 = ?"; and over an English question, which stands higher than a sum, on every iPad too.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

/** In two lots: every question of a level at every size comes near the time one test may take. */
const FRAMES = [
  [
    [720, 540],
    [960, 500],
    [962, 601],
    [1007, 552],
  ],
  [
    [1007, 561],
    [1150, 500],
    [1280, 650],
  ],
] as const;
/** iPads: there the cave's sentences make the highest card, and in English they are longest. */
const IPADS = [
  [1024, 661],
  [1024, 768],
  [1133, 670],
  [1210, 790],
] as const;
const ENGLISH_FRAMES = [
  [375, 667],
  [412, 839],
  [601, 1007],
  [768, 1024],
  [834, 1194],
  [680, 560],
  [761, 521],
  [844, 390],
  [853, 533],
  [962, 601],
  [1024, 694],
  [1133, 637],
  [1194, 834],
  [1280, 720],
  [1366, 1024],
] as const;
const NOTICES = {
  vi: 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.',
  en: 'You have played this part many times today. This time is practice only, no coins.',
};

/** Puts the notice and the reward up over every question (or over the one in hand). */
async function coversInPage({
  level,
  words,
}: {
  level: string;
  words: string;
}): Promise<{ looks: number; covers: string[] }> {
  const notice = document.querySelector('#toast') as HTMLElement;
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  const layer = panel.closest('.level-layer') as HTMLElement;
  const reward = Object.assign(document.createElement('span'), {
    className: 'reward-pop',
    textContent: '+2 XP',
  });
  layer.append(reward);
  const covers = new Set<string>();
  let looks = 0;
  const look = async (question: string) => {
    looks++;
    await new Promise((done) => requestAnimationFrame(done));
    // After the wait: a notice of the level's own may have taken itself away meanwhile.
    notice.textContent = words;
    notice.hidden = false;
    for (const mover of [notice, reward]) mover.style.animation = 'none';
    const parts = [
      ...panel.querySelectorAll<HTMLElement>(
        'button, svg, h2, h3, .question-intro, [class*="prompt"], [class*="equation"]',
      ),
      ...layer.querySelectorAll<HTMLElement>(`.${level}-guide p, .field-speech p`),
    ].filter((part) => part.checkVisibility({ visibilityProperty: true }));
    for (const mover of [notice, reward]) {
      const a = mover.getBoundingClientRect();
      if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight)
        covers.add(`${mover.className} outside the screen`);
      for (const part of parts) {
        const b = part.getBoundingClientRect();
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (across > 2 && down > 2)
          covers.add(
            `${question}: ${mover.className} over ${part.className || part.tagName} ${Math.round(across)}x${Math.round(down)}`,
          );
      }
    }
  };
  const sweep = window.__levelSweep;
  if (sweep?.level === level)
    for (const skill of sweep.skills)
      for (const tier of [1, 2, 3] as const) {
        sweep.present(skill, 1, tier);
        await look(`${skill} ${tier}`);
      }
  else await look('the question in hand');
  reward.remove();
  notice.hidden = true;
  return { looks, covers: [...covers].slice(0, 10) };
}

const LEVELS = ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS];
for (const [level, lang, lots] of [
  ...LEVELS.map((level) => [level, 'vi', FRAMES] as const),
  ['cave', 'en', [IPADS]] as const,
])
  for (const frames of lots) {
    const sizes = frames.map((frame) => frame.join('x')).join(', ');
    test(`${level}, ${lang}: neither a notice nor the reward covers a question at ${sizes}`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
      await openLevel(page, level, lang);
      const everyQuestion = STEP_CARD_LEVELS.some((name) => name === level);
      for (const [width, height] of frames) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(400);
        const words = NOTICES[lang];
        const { looks, covers } = await page.evaluate(coversInPage, { level, words });
        expect(looks, 'questions looked at').toBeGreaterThan(everyQuestion ? 20 : 0);
        expect.soft(covers, `${width}x${height}`).toEqual([]);
      }
    });
  }

for (const level of ['island', 'look'])
  test(`${level}: a notice stays outside the English question's panel`, async ({ page }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
    await openLevel(page, level, 'vi');
    await expect(page.locator(`.${level}-panel .english-widget`)).toBeVisible();
    const faults: string[] = [];
    for (const [width, height] of ENGLISH_FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      const fault = await page.evaluate(
        async ({ words, panelClass }) => {
          const notice = document.querySelector('#toast') as HTMLElement;
          await new Promise((done) => requestAnimationFrame(done));
          notice.textContent = words;
          notice.hidden = false;
          notice.style.animation = 'none';
          const a = notice.getBoundingClientRect();
          const b = (document.querySelector(panelClass) as HTMLElement).getBoundingClientRect();
          const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (a.width < 100 || a.left < 0 || a.top < 0 || a.right > innerWidth)
            return `the notice stands at ${Math.round(a.left)}..${Math.round(a.right)}`;
          return across > 0 && down > 0 ? `${Math.round(across)}x${Math.round(down)} covered` : '';
        },
        { words: NOTICES.vi, panelClass: `.${level}-panel` },
      );
      if (fault) faults.push(`${width}x${height}: ${fault}`);
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });
