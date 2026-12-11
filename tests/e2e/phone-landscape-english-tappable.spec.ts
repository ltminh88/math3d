// Phone landscape (844×390, 740×360, 667×375), tap only: in the docked island/look run,
// while asking and after answering, every visible button is the topmost element at its
// centre (feedback, gloss and header never cover one), nothing scrolls sideways, and the
// header overlaps nothing. A widget may scroll inside its frame. Covers island stages 1
// and 10 (trace-letter, same-initial-sound), look 13 and 40 (read-and-answer), and the
// LOOK workbook kinds through the test seam, mounted in a frame with the look panel's
// own docked classes.
import { test } from '@playwright/test';
import {
  answerRight,
  enterIsland,
  islandAnswer,
  islandTotal,
  nextRound,
  replayStage,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { answerWorkbookRight, expectTappable } from './phone-landscape-tap-checks';

test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const STAGES = [
  { region: 'island', stage: 1, kinds: ['match-pairs'] },
  { region: 'island', stage: 10, kinds: ['trace-letter', 'same-initial-sound'] },
  { region: 'look', stage: 13, kinds: ['read-and-answer'] },
  { region: 'look', stage: 40, kinds: [] },
] as const;

const WORKBOOK = [
  { stage: 1, slots: [{ skillId: 'en-lwb-true-false', kind: 'true-false' }] },
  { stage: 6, slots: [{ skillId: 'en-lwb-picture-order', kind: 'number-pictures' }] },
  { stage: 9, slots: [{ skillId: 'en-lwb-spell', kind: 'order-words' }] },
  { stage: 12, slots: [{ skillId: 'en-lwb-sentence-match', kind: 'match-pairs' }] },
  { stage: 2, slots: [{ skillId: 'en-lwb-place-sticker', kind: 'place-sticker' }] },
  { stage: 2, slots: [{ skillId: 'en-lwb-color-by-text', kind: 'color-by-text' }] },
  { stage: 5, slots: [{ skillId: 'en-lwb-value-check', kind: 'value-check' }] },
  {
    stage: 3,
    slots: [{ skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true }],
  },
] as const;

for (const viewport of [
  { width: 844, height: 390 },
  { width: 740, height: 360 },
  { width: 667, height: 375 },
]) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const { region, stage, kinds } of STAGES) {
      test(`${region} stage ${stage}: every button tappable, asking and answered`, async ({
        page,
      }) => {
        await startPlaying(page);
        if (stage === 1) await enterIsland(page, true);
        else await replayStage(page, true, region, stage);
        const panel = `.${region}-panel`;
        const total = await islandTotal(page);
        const seen = new Set<string>();
        for (let round = 1; round <= total; round += 1) {
          const kind = (await islandAnswer(page))?.kind ?? '';
          seen.add(kind);
          await expectTappable(page, panel, `round ${round} ${kind} asking`);
          await answerRight(page, true);
          await expectTappable(page, panel, `round ${round} ${kind} answered`);
          if (round < total) await nextRound(page, true, round + 1);
        }
        for (const kind of kinds) expect(seen.has(kind), `stage plays ${kind}`).toBe(true);
      });
    }

    test('workbook kinds: every button tappable, asking and answered', async ({ page }) => {
      await startPlaying(page);
      // The look level's stylesheet (the docked panel box) loads with the level; leaving
      // ends its run, so only the seam's run is live.
      await replayStage(page, true, 'look', 1);
      await page.locator('.level-leave').tap();
      await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
      await page.evaluate(() => window.__game?.seedStageProgress('look-wb', Array(12).fill(1)));
      const root = page.locator('#english-test-run');
      const press = (t: ReturnType<typeof page.locator>) => t.tap();
      for (const { stage, slots } of WORKBOOK) {
        await page.evaluate(([s, st]) => window.__game?.island.startWorkbookScript(s, 7, st), [
          slots,
          stage,
        ] as const);
        // The seam mounts full screen; give its frame the look panel's docked asking box.
        await root.evaluate((el: HTMLElement) => {
          el.className = 'look-panel english-panel--asking';
          el.style.cssText = 'z-index: 10000';
        });
        await expect(root.locator('.english-widget')).toBeVisible();
        const where = `workbook ${slots[0].kind} stage ${stage}`;
        await expectTappable(page, '#english-test-run', `${where} asking`);
        await answerWorkbookRight(page, root, press);
        await expectTappable(page, '#english-test-run', `${where} answered`);
      }
    });
  });
}
