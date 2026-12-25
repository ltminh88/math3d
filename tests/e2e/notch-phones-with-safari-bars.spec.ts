// iPhones with a notch held sideways while Safari shows its bars. The page draws under the notch,
// and a panel that takes a fixed share of the width lies over the guide's words there: the notch
// takes up to 62 px on either side. The leave button, the zoom group, the guide, the progress card
// and the question panel all stay clear of the strips and of each other, and every button keeps
// the size of a finger. (Heights from 375 px on: notch-phones-sideways.spec.ts.)
import { type Page, test } from '@playwright/test';
import { pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'it sets the frames itself');
});

/** What the strips take on a side and below, as each phone reports them. */
const FRAMES = [
  { width: 693, height: 320, side: 49, below: 17 }, // a notched iPhone with its display enlarged
  { width: 812, height: 325, side: 50, below: 21 },
  { width: 844, height: 340, side: 47, below: 21 },
  { width: 852, height: 343, side: 59, below: 21 },
  { width: 874, height: 352, side: 62, below: 21 },
] as const;

const MATHS = [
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
] as const;
const ENGLISH = ['island', 'look', 'look-wb', 'look-ex'] as const;

/** The parts a child sees beside and inside the level; the last one is the question panel. */
function partsOf(stage: string): string[] {
  const own = stage.startsWith('look') ? 'look' : stage;
  const guide = stage === 'field' ? '.field-speech' : `.${own}-guide`;
  return ['.level-leave', '.level-zoom', guide, '[class*="-progress"]', `.${own}-panel`];
}

/** What is wrong with the parts in this frame; empty when all is well. */
function faultsInPage({
  selectors,
  side,
  below,
}: {
  selectors: string[];
  side: number;
  below: number;
}): string[] {
  const found = new Set<string>();
  const shown = (el: Element): DOMRect | null => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && el.checkVisibility({ visibilityProperty: true })
      ? r
      : null;
  };
  const parts = selectors.flatMap((selector) =>
    [...document.querySelectorAll(selector)].flatMap((el) => {
      const r = shown(el);
      return r ? [{ el, name: el.classList[0] ?? selector, r }] : [];
    }),
  );
  for (const { el, name, r } of parts) {
    if (r.left < side - 0.5) found.add(`${name} in the left strip`);
    if (r.right > innerWidth - side + 0.5) found.add(`${name} in the right strip`);
    if (r.bottom > innerHeight - below + 0.5) found.add(`${name} in the bottom strip`);
    for (const button of el.querySelectorAll('button')) {
      const b = shown(button);
      if (b && Math.min(b.width, b.height) < 43.5)
        found.add(`${button.className} ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
  }
  parts.forEach((a, i) => {
    for (const b of parts.slice(i + 1)) {
      const across = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const down = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (across > 0.5 && down > 0.5) found.add(`${a.name} over ${b.name}`);
    }
  });
  return [...found];
}

async function enter(page: Page, stage: string): Promise<void> {
  await pinDraws(page);
  await page.setViewportSize({ width: 852, height: 393 });
  await page.addInitScript(() => {
    (globalThis as Record<string, unknown>).__LOOK_WB_READY__ = true;
    (globalThis as Record<string, unknown>).__LOOK_EX_READY__ = true;
  });
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    async (done) => {
      await window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done });
      await window.__game?.seedStageProgress(
        'look',
        Array.from({ length: 13 }, () => 2),
      );
    },
    [...MATHS, ...ENGLISH],
  );
  expect(await page.evaluate((id) => window.__game?.enterLevel(id as never), stage)).toBe(
    'entered',
  );
  await expect(page.locator(partsOf(stage).at(-1) as string)).toBeVisible();
}

for (const stage of [...MATHS, ...ENGLISH])
  test(`${stage}: every part stands clear of the notch under Safari's bars`, async ({ page }) => {
    await enter(page, stage);
    const cdp = await page.context().newCDPSession(page);
    const wrong: string[] = [];
    for (const { width, height, side, below } of FRAMES) {
      await page.setViewportSize({ width, height });
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: side, right: side, bottom: below },
      });
      // The panels move to their new places with a short transition, longer on a slow machine:
      // a fault is one that stays.
      let faults: string[] = [];
      for (let i = 0; i < 8 && (i === 0 || faults.length > 0); i++) {
        await page.waitForTimeout(400);
        faults = await page.evaluate(faultsInPage, { selectors: partsOf(stage), side, below });
      }
      wrong.push(...faults.map((fault) => `${width}x${height}: ${fault}`));
    }
    expect(wrong).toEqual([]);
  });
