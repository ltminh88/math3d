// A small tablet held sideways is low under the browser's bars: up to 559 px its levels stand like
// on a phone, the question beside a narrow column with VLM's words. A notice ("Hôm nay bạn đã chơi
// phần này nhiều lần rồi…") and the "+2 XP" keep to that column. They lay across "8 × 2 = ?" for
// their four seconds, and in the field, on a slightly higher screen, over VLM's last line.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  [960, 500],
  [1007, 473],
  [1007, 552],
  [1007, 561],
  [1007, 601],
  [1133, 637],
  [1199, 640],
] as const;
const NOTICE = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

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

for (const level of ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS])
  test(`${level}: a notice stays beside the question on a low tablet`, async ({ page }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
    await openLevel(page, level, 'vi');
    const everyQuestion = STEP_CARD_LEVELS.some((name) => name === level);
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      const { looks, covers } = await page.evaluate(coversInPage, { level, words: NOTICE });
      expect(looks, 'questions looked at').toBeGreaterThan(everyQuestion ? 20 : 0);
      expect(covers, `${width}x${height}`).toEqual([]);
    }
  });
