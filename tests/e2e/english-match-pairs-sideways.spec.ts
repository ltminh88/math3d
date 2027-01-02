// Match the words to their pictures on a small sideways phone: when the board is done,
// no line of the meaning column stands under a picture button.
import { type Page, test } from '@playwright/test';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { currentAnswer } from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own window sizes');
});

const SIZES = [
  { width: 640, height: 360 },
  { width: 667, height: 375 },
];
const CASES = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((seed) => ({
    book: 'cec',
    seed,
    stage: 2,
    slot: { skillId: 'en-topic-animals', kind: 'match-pairs' } as const,
  })),
  {
    book: 'look-wb',
    seed: 7,
    stage: 4,
    slot: { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
  },
  {
    book: 'look-wb',
    seed: 7,
    stage: 7,
    slot: { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
  },
] as const;

const measure = (page: Page, label: string): Promise<string[]> =>
  page.evaluate((where) => {
    const faults: string[] = [];
    const run = document.querySelector('#english-test-run .english-run') as HTMLElement;
    const gloss = run.querySelector('.english-gloss');
    if (!gloss) return [`${where}: no gloss when done`];
    const buttons = [...run.querySelectorAll('button')].filter(
      (b) => b.getClientRects().length > 0,
    );
    const walker = document.createTreeWalker(gloss, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!(n.textContent ?? '').trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width === 0) continue;
        for (const button of buttons) {
          const b = button.getBoundingClientRect();
          if (
            Math.min(r.right, b.right) - Math.max(r.left, b.left) > 2 &&
            Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 2
          )
            faults.push(
              `${where}: gloss "${(n.textContent ?? '').trim().slice(0, 30)}" under a button`,
            );
        }
      }
    }
    return [...new Set(faults)];
  }, label);

test('the meaning column stands clear of the pictures when done, sideways', async ({
  page,
}, info) => {
  await pinDraws(page);
  const press = presser(info);
  await enterLookLevel(page, press, 16);
  const faults: string[] = [];
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const { book, seed, stage, slot } of CASES) {
      if (book === 'cec') {
        await page.evaluate(
          ([asked, sd, st]) => window.__game?.island.startScript('cec', [asked], sd, st),
          [slot, seed, stage] as const,
        );
        await page.evaluate(() => {
          const layer = document.querySelector('.level-layer');
          const el = document.getElementById('english-test-run');
          if (!layer || !el) throw new Error('level layer or test run missing');
          for (const panel of layer.querySelectorAll('.look-panel'))
            if (panel !== el) panel.remove();
          el.className = 'look-panel glass english-panel--asking';
          el.style.cssText = 'z-index: 10000';
          layer.appendChild(el);
        });
      } else await askInLevelPanel(page, [slot], stage);
      const run = page.locator('#english-test-run .english-run');
      await expect(run.locator('.english-widget')).toBeVisible();
      const right = await currentAnswer(page);
      if (right?.kind !== 'match-pairs') throw new Error('no match-pairs answer');
      const whole = (words: string) =>
        new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
      for (const pair of right.pairs) {
        await press(
          run
            .locator('.english-pair-word')
            .filter({ hasText: whole(pair.word) })
            .first(),
        );
        await press(run.locator(`.english-pair-picture[aria-label="${pair.word}"]`));
      }
      await expect(run.locator('.english-next')).toBeVisible();
      faults.push(
        ...(await measure(page, `${size.width}x${size.height} ${slot.skillId} seed${seed}`)),
      );
    }
  }
  expect(faults).toEqual([]);
});
