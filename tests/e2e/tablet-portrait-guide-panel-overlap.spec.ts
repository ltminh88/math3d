// iPad portrait (768×1024 and 820×1180), tap only: in every level the guide's speech card
// never overlaps the question panel, the leave button, the zoom group or the progress
// chip. Between 761 and 1100 px wide the panel keeps its right-hand column, so the guide
// sits under the leave button in the left column instead of centred across the panel.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const LEVELS = [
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
  'island',
  'look',
] as const;
type LevelId = (typeof LEVELS)[number];

const guideOf = (id: LevelId) => (id === 'field' ? '.field-speech' : `.${id}-guide`);

async function enterLevel(page: Page, id: LevelId): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    [...LEVELS],
  );
  await page.evaluate((level) => window.__game?.teleportToGate(level), id);
  await expect(page.locator('#interact')).toBeVisible();
  await page.locator('#interact').tap();
  await expect(page.locator(`.${id}-panel`)).toBeVisible();
  await expect(page.locator(guideOf(id))).toBeVisible();
  await expect(page.locator(guideOf(id))).not.toHaveText('');
}

/** Boxes of the guide and of every HUD piece it must stay clear of, in page pixels. */
function measure(page: Page, id: LevelId) {
  return page.evaluate(
    ({ guide, panel }) => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const shown = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
      };
      const others = [panel, '.level-leave', '.level-zoom', '[class$="-progress"]'].flatMap((sel) =>
        [...document.querySelectorAll(`.level-layer ${sel}`)]
          .filter(shown)
          .map((el) => ({ sel, box: box(el) })),
      );
      const g = document.querySelector(`.level-layer ${guide}`);
      return { guide: g ? box(g) : null, others };
    },
    { guide: guideOf(id), panel: `.${id}-panel` },
  );
}

for (const viewport of [
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
]) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const id of LEVELS) {
      test(`${id}: the guide never overlaps the panel or the top buttons`, async ({ page }) => {
        await enterLevel(page, id);
        const { guide, others } = await measure(page, id);
        if (!guide) throw new Error(`${id}: no guide`);
        expect(others.some((o) => o.sel === `.${id}-panel`)).toBe(true);
        for (const { sel, box } of others) {
          const overlap =
            guide.left < box.right &&
            box.left < guide.right &&
            guide.top < box.bottom &&
            box.top < guide.bottom;
          expect(
            overlap,
            `${id}: guide ${JSON.stringify(guide)} overlaps ${sel} ${JSON.stringify(box)}`,
          ).toBe(false);
        }
        expect(guide.right).toBeLessThanOrEqual(viewport.width);
      });
    }
  });
}
