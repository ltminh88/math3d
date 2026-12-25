// The signs of the world hang over the right and the bottom edge while the child walks past them.
// A screen that only hides what hangs over can still be scrolled by a focus or a script: everything
// slid up by 60 to 85 px, and the tap on "Nói chuyện với VLM" landed on the ground where the button
// had just been.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one browser tells');
});

for (const size of [
  { width: 412, height: 839 },
  { width: 915, height: 412 },
])
  test(`the screen keeps its place at ${size.width}x${size.height} while a sign hangs over its edge`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await startPlaying(page);
    const seen = await page.evaluate(async () => {
      const shell = document.querySelector('.game-shell') as HTMLElement;
      const places = [
        [-3, 3.6],
        [6, 0],
        [12, -8],
        [0, -12],
        [20, 10],
        [-10, 8],
      ] as const;
      const until = performance.now() + 90_000;
      for (let turn = 0; performance.now() < until; turn++) {
        const [x, z] = places[turn % places.length] as (typeof places)[number];
        window.__game?.teleport(x, z);
        for (let frame = 0; frame < 30; frame++) {
          await new Promise((done) => requestAnimationFrame(done));
          const hangsOver = {
            left: shell.scrollWidth - shell.clientWidth,
            top: shell.scrollHeight - shell.clientHeight,
          };
          if (hangsOver.left < 10 && hangsOver.top < 10) continue;
          shell.scrollTo(hangsOver);
          return { hangsOver, slid: { left: shell.scrollLeft, top: shell.scrollTop } };
        }
      }
      return null;
    });
    expect(seen, 'a sign that hangs over the edge').not.toBeNull();
    expect(seen?.slid, JSON.stringify(seen?.hangsOver)).toEqual({ left: 0, top: 0 });
  });
