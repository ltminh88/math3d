// A six-wide tiling board on portrait iPads: no tile leaves the board's
// column or touches the question's words, tiles and pad keys keep 44 px,
// the guide card's words stay inside it, and nothing scrolls. One in-page
// walk per frame over pinned six-wide questions: a lone shape and pairs of
// shapes, and the walk fails if either kind stops turning up.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough');
});

const FRAMES = [
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
];
// A lone six-wide shape, and pairs with a six-wide shape beside another.
const QUESTIONS: Array<[string, number, number]> = [
  ['meas-area-count', 4, 2],
  ['meas-area-count', 2, 3],
  ['meas-area-equal', 13, 3],
];

/** Faults of the six-wide boards at the current frame, with what was seen. */
function sixWideFaults(questions: Array<[string, number, number]>): {
  faults: string[];
  single: number;
  pair: number;
} {
  const hook = (
    window as unknown as {
      __levelSweep?: { present(a: string, b: number, c: number): unknown };
    }
  ).__levelSweep;
  if (!hook) throw new Error('no __levelSweep hook');
  const faults: string[] = [];
  let single = 0;
  let pair = 0;
  const drawn = (el: Element): DOMRect => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };
  const touches = (a: DOMRect, b: DOMRect): boolean =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  for (const [skill, seed, tier] of questions) {
    hook.present(skill, seed, tier);
    const label = `${skill} t${tier} s${seed}`;
    const grids = [...document.querySelectorAll('.workshop-grid')];
    const wide = grids.filter(
      (grid) => Number(getComputedStyle(grid).getPropertyValue('--cols')) >= 6,
    );
    if (wide.length === 0) continue;
    if (grids.length > 1) pair += 1;
    else single += 1;
    const panel = document.querySelector('.workshop-panel') as HTMLElement;
    const board = document.querySelector('.workshop-board-host') as HTMLElement;
    const panelBox = panel.getBoundingClientRect();
    const boardBox = board.getBoundingClientRect();
    if (panel.scrollHeight - panel.clientHeight > 1)
      faults.push(`${label}: panel scrolls ${panel.scrollHeight - panel.clientHeight} px`);
    const words = [...panel.querySelectorAll('.kit-step-card__story, .kit-step__prompt, .feedback')]
      .filter((el) => (el as HTMLElement).getBoundingClientRect().height > 0)
      .map(drawn);
    for (const cell of panel.querySelectorAll('.ws-cell, .ws-empty')) {
      const box = cell.getBoundingClientRect();
      if (box.width < 43.5 || box.height < 43.5)
        faults.push(`${label}: tile ${Math.round(box.width)}x${Math.round(box.height)} px`);
      if (box.left < boardBox.left - 1 || box.right > boardBox.right + 1)
        faults.push(`${label}: tile outside the board column`);
      if (box.left < panelBox.left - 1 || box.right > panelBox.right + 1)
        faults.push(`${label}: tile outside the panel`);
      if (words.some((word) => touches(box, word)))
        faults.push(`${label}: tile on the question's words`);
    }
    const keys = [...panel.querySelectorAll('.kit-pad__key')].map((key) =>
      key.getBoundingClientRect(),
    );
    for (const key of keys)
      if (key.width < 43.5 || key.height < 43.5)
        faults.push(`${label}: pad key ${Math.round(key.width)} px wide`);
    const guide = document.querySelector('.workshop-guide') as HTMLElement | null;
    const guideWords = guide?.querySelector('p');
    if (guide && guideWords) {
      const guideBox = guide.getBoundingClientRect();
      const wordBox = drawn(guideWords);
      if (wordBox.left < guideBox.left - 1 || wordBox.right > guideBox.right + 1)
        faults.push(`${label}: guide words spill out of their card`);
      if (touches(guideBox, panelBox)) faults.push(`${label}: guide card on the panel`);
    }
  }
  return { faults: [...new Set(faults)], single, pair };
}

test('workshop (vi): a six-wide tiling board fits portrait iPads', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })),
  );
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: [
        'field',
        'forest',
        'city',
        'tower',
        'garden',
        'valley',
        'workshop',
        'cave',
        'market',
        'numberfort',
      ],
    }),
  );
  await page.evaluate(() => window.__game?.enterLevel('workshop' as never));
  await expect(page.locator('.workshop-panel')).toBeVisible();
  const bad: string[] = [];
  let single = 0;
  let pair = 0;
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const seen = await page.evaluate(sixWideFaults, QUESTIONS);
    single += seen.single;
    pair += seen.pair;
    for (const fault of seen.faults) bad.push(`${frame.width}x${frame.height} ${fault}`);
  }
  expect(single, 'lone six-wide boards looked at').toBeGreaterThan(0);
  expect(pair, 'paired six-wide boards looked at').toBeGreaterThan(0);
  expect(bad).toEqual([]);
});
