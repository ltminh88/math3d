// The plain cards of stages 2, 3 and 4: no card scrolls and no words are covered, across the
// windows of the plan. The "tap two words of a kind" form of stage 2 is left out on purpose:
// muse-88 is making it a new way to answer, and it still scrolls on an iPad.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { viet3ItemForStage } from '../../src/viet3/viet3-generators';
import type { Viet3Item } from '../../src/viet3/viet3-item';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';
import { openViet3 } from './viet3-open-the-subject';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const WINDOWS = [
  [1366, 1000],
  [1194, 810],
  [1024, 744],
  [834, 1170],
  [744, 1109],
  [704, 786],
  [844, 390],
  [740, 360],
  [412, 839],
  [375, 667],
  [360, 640],
] as const;

/** One of every kind a stage asks, at both steps, the longest of forty draws each. */
function longestOfEachKind(stage: number): Viet3Item[] {
  const byKind = new Map<string, Viet3Item>();
  for (const tier of [1, 2] as const)
    for (let seed = 1; seed <= 400; seed++) {
      const item = viet3ItemForStage(stage, mulberry32(seed * 31 + tier), tier);
      if (item.kind === 'two-in-sentence') continue;
      const held = byKind.get(item.kind);
      if (!held || JSON.stringify(item).length > JSON.stringify(held).length)
        byKind.set(item.kind, item);
    }
  return [...byKind.values()];
}

async function faultsOf(page: Page, items: readonly Viet3Item[]): Promise<string[]> {
  return page.evaluate(async (items) => {
    const world = window as unknown as { __viet3: { show(item: unknown): void } };
    const frame = () =>
      new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 0)));
    const faults: string[] = [];
    for (const item of items) {
      world.__viet3.show(item);
      await frame();
      const panel = document.querySelector('.viet1-panel') as HTMLElement;
      const card = panel.querySelector('.numberfort-card') as HTMLElement;
      for (const [name, one] of [
        ['panel', panel],
        ['card', card],
      ] as const) {
        if (one.scrollHeight - one.clientHeight > 1)
          faults.push(
            `${item.kind}: the ${name} scrolls ${one.scrollHeight - one.clientHeight} px`,
          );
        if (one.scrollWidth - one.clientWidth > 1)
          faults.push(`${item.kind}: the ${name} scrolls sideways`);
      }
      const parts = [
        ...panel.querySelectorAll<HTMLElement>('button, .kit-step-card__story'),
      ].filter((one) => one.getClientRects().length > 0 && one.textContent?.trim());
      for (const one of parts) {
        const r = one.getBoundingClientRect();
        if (
          r.left < -0.5 ||
          r.top < -0.5 ||
          r.right > innerWidth + 0.5 ||
          r.bottom > innerHeight + 0.5
        )
          faults.push(
            `${item.kind}: "${one.textContent?.trim().slice(0, 24)}" is out of the window`,
          );
        const range = document.createRange();
        range.selectNodeContents(one);
        const ink = range.getBoundingClientRect();
        if (
          ink.left < r.left - 1 ||
          ink.right > r.right + 1 ||
          ink.top < r.top - 3 ||
          ink.bottom > r.bottom + 3
        )
          faults.push(
            `${item.kind}: "${one.textContent?.trim().slice(0, 24)}" is wider than its box`,
          );
      }
      const boxes = parts.map((one) => one.getBoundingClientRect());
      boxes.forEach((a, i) => {
        boxes.slice(i + 1).forEach((b, j) => {
          const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (wide > 1 && high > 1)
            faults.push(
              `${item.kind}: "${parts[i]?.textContent?.trim().slice(0, 24)}" lies on "${parts[i + j + 1]?.textContent?.trim().slice(0, 24)}"`,
            );
        });
      });
    }
    return faults;
  }, items);
}

for (const stage of [2, 3, 4])
  test(`stage ${stage} cards neither scroll nor cover their words`, async ({ page }, info) => {
    const press = presser(info);
    await openViet3(page, press, 'vi');
    // Stages 2 to 4 wait for a star on the page; seed the stars, then go straight in.
    await page.evaluate(() => window.__game?.seedStageProgress('viet3', [1, 1, 1]));
    expect(await page.evaluate((n) => window.__game?.enterHomeLevel('viet3', n), stage)).toBe(
      'entered',
    );
    await expect(page.locator('.viet1-panel .kit-step').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const items = longestOfEachKind(stage);
    expect(items.length).toBeGreaterThan(2);
    const faults: string[] = [];
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      const found = await faultsOf(page, items);
      faults.push(...found.map((fault) => `${width}x${height}, ${fault}`));
    }
    expect(faults).toEqual([]);
  });
