// The round fold arrow of the quest card turns for a fifth of a second. Its square frame turned with
// it, and the corners of that frame reached up to 5 px over the end of the card's heading. Only the
// drawing turns now: halfway through the turn the frame has its size and the heading is clear of it.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

test('the fold arrow keeps its frame clear of the heading while it turns', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the narrow heading of an upright phone');
  await page.setViewportSize({ width: 360, height: 740 });
  await startPlaying(page);
  const halfway = await page.evaluate(() => {
    const toggle = document.getElementById('quest-toggle') as HTMLElement;
    const frame = toggle.querySelector('.chevron') as HTMLElement;
    const seen: { turning: number; width: number; overHeading: number }[] = [];
    for (let press = 0; press < 2; press++) {
      toggle.click();
      const turns = frame.getAnimations({ subtree: true });
      for (const turn of turns) {
        turn.pause();
        turn.currentTime = 100;
      }
      const box = frame.getBoundingClientRect();
      const heading = toggle.querySelector('.eyebrow') as HTMLElement;
      seen.push({
        turning: turns.length,
        width: Math.round(box.width * 10) / 10,
        overHeading: Math.max(0, Math.round(heading.getBoundingClientRect().right - box.left)),
      });
      for (const turn of turns) turn.finish();
    }
    return seen;
  });
  expect(halfway).toEqual([
    { turning: 1, width: 26, overHeading: 0 },
    { turning: 1, width: 26, overHeading: 0 },
  ]);
});
