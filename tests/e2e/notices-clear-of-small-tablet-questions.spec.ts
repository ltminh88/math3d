// On a small tablet the question panel reaches up to where a notice used to end: "Hôm nay bạn đã
// chơi phần này nhiều lần rồi…" lay over the heading of the question, the "+2 XP" over its picture.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 1007, height: 601 },
  { width: 1133, height: 637 },
];
const NOTICE = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

/** Puts every kind of question up with a notice and a reward over it; one line for each cover. */
async function coversInPage([level, words]: readonly [string, string]): Promise<{
  asked: number;
  covers: string[];
}> {
  const notice = document.querySelector('#toast') as HTMLElement;
  const reward = document.createElement('span');
  reward.className = 'reward-pop';
  reward.textContent = '+2 XP';
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  panel.closest('.level-layer')?.append(reward);
  const covers: string[] = [];
  let asked = 0;
  for (const skill of window.__levelSweep?.skills ?? []) {
    for (const tier of [1, 2, 3] as const) {
      window.__levelSweep?.present(skill, 1, tier);
      asked++;
      notice.textContent = words;
      notice.hidden = false;
      for (const mover of [notice, reward]) mover.style.animation = 'none';
      await new Promise((done) => requestAnimationFrame(done));
      const parts = panel.querySelectorAll(
        'button, svg, .question-intro, [class*="prompt"], h2, h3',
      );
      for (const mover of [notice, reward]) {
        const a = mover.getBoundingClientRect();
        for (const part of parts) {
          const b = part.getBoundingClientRect();
          const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (across <= 2 || down <= 2) continue;
          const what = `${mover.textContent?.slice(0, 7)} over ${part.className}`;
          covers.push(`${skill} ${tier}: ${what} ${Math.round(across)}x${Math.round(down)} px`);
        }
      }
    }
  }
  reward.remove();
  notice.hidden = true;
  return { asked, covers: covers.slice(0, 10) };
}

for (const level of ['cave', 'market', 'garden', 'numberfort', 'workshop', 'valley']) {
  test(`${level}: a notice leaves the question in sight on a small tablet`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
    await openLevel(page, level, 'vi');
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      await page.waitForTimeout(300);
      const { asked, covers } = await page.evaluate(coversInPage, [level, NOTICE] as const);
      expect(asked, 'questions looked at').toBeGreaterThan(20);
      expect(covers, `${frame.width}x${frame.height}`).toEqual([]);
    }
  });
}
