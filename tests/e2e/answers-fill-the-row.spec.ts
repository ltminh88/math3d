// Answer buttons share their row, and the last panels that still scroll on small frames fit:
// every question of the levels named, through the level's own controller, in both languages.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'frames are set in the test');
});

const FRAMES = [
  { width: 375, height: 667 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
];

for (const lang of ['vi', 'en'] as const)
  for (const level of ['cave', 'market', 'numberfort'])
    test(`${level}: answer buttons share the row (${lang})`, async ({ page }) => {
      await openLevel(page, level, lang);
      const faults: string[] = [];
      for (const frame of FRAMES) {
        await page.setViewportSize(frame);
        const found = await page.evaluate((level) => {
          const hook = (
            window as unknown as {
              __levelSweep: {
                skills: readonly string[];
                present(s: string, seed: number, tier: number): Array<{ kind: string }>;
              };
            }
          ).__levelSweep;
          const out: string[] = [];
          for (const skill of hook.skills)
            for (const tier of [1, 2, 3]) {
              const steps = hook.present(skill, 1, tier);
              steps.forEach((step, i) => {
                if (step.kind !== 'choice') return;
                const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
                const box = panel.querySelector('.kit-step:last-child .kit-choices');
                if (!box) return;
                const where = `${skill} t${tier} step${i + 1}`;
                const cw = box.getBoundingClientRect().width;
                const gap = Number.parseFloat(getComputedStyle(box).columnGap) || 0;
                const btns = [...box.querySelectorAll('button')].map((b) => {
                  const { top, width, height } = b.getBoundingClientRect();
                  const { paddingLeft, paddingRight } = getComputedStyle(b);
                  const words = document.createRange();
                  words.selectNodeContents(b);
                  const sides = Number.parseFloat(paddingLeft) + Number.parseFloat(paddingRight);
                  return { top, width, height, needs: words.getBoundingClientRect().width + sides };
                });
                const byTop = new Map<number, typeof btns>();
                for (const r of btns) {
                  const key = Math.round(r.top);
                  byTop.set(key, [...(byTop.get(key) ?? []), r]);
                  if (r.height < 43.5) out.push(`${where}: button ${Math.round(r.height)} px high`);
                }
                const counts = [...byTop.values()].map((r) => r.length).join(',');
                if (btns.length === 4 && counts === '3,1')
                  out.push(`${where}: four answers stand three and one`);
                for (const row of byTop.values()) {
                  // As wide as each other, unless the words of one need more than its share.
                  const widths = row.map((r) => r.width);
                  const widest = Math.max(...widths);
                  if (
                    widest - Math.min(...widths) > 2 &&
                    widest - Math.max(...row.map((r) => r.needs)) > 6
                  )
                    out.push(`${where}: widths ${widths.map(Math.round)}`);
                  const filled = row.reduce((a, r) => a + r.width, 0) + gap * (row.length - 1);
                  if (cw - filled > 2)
                    out.push(`${where}: row fills ${Math.round(filled)} of ${Math.round(cw)} px`);
                }
                const scroll = panel.scrollHeight - panel.clientHeight;
                if (scroll > 1) out.push(`${where}: panel scrolls ${scroll} px`);
              });
            }
          return out;
        }, level);
        faults.push(...found.map((f) => `${frame.width}x${frame.height} ${f}`));
      }
      expect(faults).toEqual([]);
    });

for (const lang of ['vi', 'en'] as const)
  test(`workshop: no question scrolls at 375x553 (${lang})`, async ({ page }) => {
    await openLevel(page, 'workshop', lang);
    await page.setViewportSize({ width: 375, height: 553 });
    const states = await page.evaluate(sweepSkillLevelInPage, {
      level: 'workshop',
      tiers: [1, 2, 3],
      seeds: [1],
      measureSource: measurePanelInPage.toString(),
    });
    expect(states.length).toBeGreaterThan(100);
    expect(
      states.filter((s) => s.scrollY > 1).map((s) => `${s.label} ${s.state}: ${s.scrollY} px`),
    ).toEqual([]);
  });

for (const lang of ['vi', 'en'] as const)
  for (const level of ['workshop', 'cave', 'market', 'numberfort'])
    test(`${level}: no question scrolls sideways at 667x331 or 640x360 (${lang})`, async ({
      page,
    }) => {
      await openLevel(page, level, lang);
      const faults: string[] = [];
      for (const frame of [
        { width: 667, height: 331 },
        { width: 640, height: 360 },
        { width: 568, height: 320 },
      ]) {
        await page.setViewportSize(frame);
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: measurePanelInPage.toString(),
        });
        const bad = states.filter((s) => s.scrollY > 1).sort((a, b) => b.scrollY - a.scrollY);
        // 568x320 cannot hold every question; it scrolled by hundreds of pixels and
        // now stays within 24.
        if (frame.width === 568) {
          faults.push(
            ...bad
              .filter((s) => s.scrollY > 24)
              .map((s) => `${frame.width}x${frame.height} ${s.label} ${s.state}: ${s.scrollY}`),
          );
          continue;
        }
        faults.push(
          ...bad.map((s) => `${frame.width}x${frame.height} ${s.label} ${s.state}: ${s.scrollY}`),
        );
      }
      expect(faults).toEqual([]);
    });

for (const lang of ['vi', 'en'] as const)
  test(`numberfort: progress card clears the leave button at 320x568 (${lang})`, async ({
    page,
  }) => {
    await openLevel(page, 'numberfort', lang);
    await page.setViewportSize({ width: 320, height: 568 });
    const boxes = await page.evaluate(() => {
      const box = (selector: string) => {
        const r = document.querySelector(selector)?.getBoundingClientRect();
        return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null;
      };
      return {
        leave: box('.level-leave'),
        progress: box('.numberfort-progress'),
        panel: box('.numberfort-panel'),
      };
    });
    const overlaps = (
      a: { left: number; top: number; right: number; bottom: number } | null,
      b: { left: number; top: number; right: number; bottom: number } | null,
    ) =>
      !!a &&
      !!b &&
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    expect(overlaps(boxes.leave, boxes.progress)).toBe(false);
    expect(overlaps(boxes.panel, boxes.progress)).toBe(false);
  });
