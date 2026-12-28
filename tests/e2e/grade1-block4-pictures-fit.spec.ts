// The three pictures of block 4 — two numbers in bundles, the column sum with
// its bundles beside it, and the bar of a word problem — on the frames a
// child may hold, in both languages: the card never scrolls, and opening
// every hint does not move the answer pad by more than 3 px.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const FRAMES = [
  [1194, 834],
  [1024, 694],
  [834, 1194],
  [667, 375],
  [375, 667],
] as const;

const PICTURES = [
  {
    name: 'two numbers in bundles',
    item: {
      skillId: 'g1-two-digit-one-digit',
      tier: 1,
      story: { key: 'add100', params: { a: 45, b: 54 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 99 }],
      work: [],
      scene: {
        kind: 'g1-bundles',
        tens: 4,
        ones: 5,
        second: { tens: 5, ones: 4, way: 'join' },
      },
      hints: [[{ key: 'lookOnesColumn' }, { key: 'planAddOnes' }]],
      numbers: '45+54',
    },
    drawn: '.math1-panel .g1-bundle',
    count: 9,
  },
  {
    name: 'the column sum with bundles',
    item: {
      skillId: 'g1-column-sums',
      tier: 1,
      story: { key: 'add100', params: { a: 45, b: 54 } },
      steps: [
        { kind: 'number', prompt: { key: 'resultOnes' }, answer: 9 },
        { kind: 'number', prompt: { key: 'resultTens' }, answer: 9 },
      ],
      work: [],
      scene: { kind: 'g1-column-sum', op: '+', top: 45, bottom: 54, bundles: true },
      hints: [
        [{ key: 'lookStraightColumns' }, { key: 'planRightToLeft' }],
        [{ key: 'lookTensColumn' }, { key: 'planAddTens' }],
      ],
      numbers: '45+54',
    },
    drawn: '.math1-panel .ds-highlight',
    count: 1,
  },
  {
    name: 'the bar of a word problem',
    item: {
      skillId: 'g1-word-problems-100',
      tier: 1,
      story: { key: 'gardenTrees', params: { a: 60, b: 39 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 99 }],
      work: [],
      scene: { kind: 'g1-two-part-bar', mode: 'join', first: 60, second: 39, unknown: 'total' },
      hints: [[{ key: 'lookBarParts' }, { key: 'planJoinParts' }]],
      numbers: '60+39',
    },
    drawn: '.math1-panel .g1-bar__part',
    count: 2,
  },
] as const;

async function openMath1(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

for (const lang of ['vi', 'en'] as const)
  test(`block 4 pictures fit every frame and the pad stays put (${lang})`, async ({ page }) => {
    await openMath1(page, lang);
    const faults: string[] = [];
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      for (const picture of PICTURES) {
        await page.evaluate(
          (question) =>
            (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
          picture.item,
        );
        await expect(page.locator(picture.drawn)).toHaveCount(picture.count);
        const pad = page.locator('.math1-panel .kit-step-card__steps');
        await expect(pad).toBeVisible();
        const before = await pad.boundingBox();
        for (let rung = 1; rung <= 3; rung++) await page.locator('.numberfort-hint-button').click();
        const after = await pad.boundingBox();
        const scroll = await page.evaluate(() => {
          const panel = document.querySelector('.math1-panel');
          return panel ? panel.scrollHeight - panel.clientHeight : -1;
        });
        const where = `${width}x${height} ${picture.name}`;
        if (!before || !after) faults.push(`${where}: the pad is not on the glass`);
        else {
          const jump = Math.max(Math.abs(after.x - before.x), Math.abs(after.y - before.y));
          if (jump > 3) faults.push(`${where}: the pad jumps ${jump.toFixed(1)} px`);
        }
        if (scroll > 1) faults.push(`${where}: the card scrolls ${scroll} px`);
      }
    }
    expect(faults, `${faults.length} faults`).toEqual([]);
  });
