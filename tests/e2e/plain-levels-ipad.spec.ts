// iPads with Safari's bars showing: the forest, tower and city panels fit
// without scrolling in every state (asking, hints 1-3, wrong with the hints
// open, answered, the reasoning round at the end), buttons stay 44 px, text
// stays 13 px, sums stay on one line, and a bottom-docked panel leaves the
// scene it asks about in sight: it takes at most 58% of the frame height and
// no count chip or parcel label hides under it.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage } from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

// Five frames stand for the thirteen measured by hand; split so each test
// stays under four minutes on CI.
const GROUPS: Record<string, Array<[number, number]>> = {
  'landscape tab bar': [
    [1024, 661],
    [1133, 637],
  ],
  'landscape c': [[1194, 760]],
  portrait: [
    [744, 1058],
    [834, 1120],
  ],
};
const ALL = [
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
];

async function boot(page: Page, lang: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.addStyleTag({ content: 'canvas { visibility: hidden !important; }' });
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ALL,
  );
}
async function enter(page: Page, level: string): Promise<void> {
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}
async function leave(page: Page): Promise<void> {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

// The shared measure, plus how much of the frame a bottom-docked panel takes
// and whether a scene label (fruit chip, parcel label) lies under it.
const measureSource = `(level) => {
  const m = (${measurePanelInPage.toString()})(level);
  const reasoning = document.querySelector('.reasoning-round');
  const p = reasoning && reasoning.getBoundingClientRect().height > 0
    ? reasoning : document.querySelector('.' + level + '-panel');
  const r = p.getBoundingClientRect();
  const bottomSheet = r.width > innerWidth * 0.6 && r.bottom > innerHeight - 40;
  const share = bottomSheet && !reasoning ? Math.round((r.height / innerHeight) * 100) : 0;
  let labelsUnder = 0;
  for (const el of bottomSheet && !reasoning ? document.querySelectorAll('.forest-chip, .city-labels > *') : []) {
    const b = el.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0) continue;
    if (b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top)
      labelsUnder += 1;
  }
  return { ...m, sample: m.sample + ' share=' + share + ' labelsUnder=' + labelsUnder };
}`;

for (const level of ['forest', 'tower', 'city'])
  for (const lang of ['vi', 'en'])
    for (const [group, frames] of Object.entries(GROUPS))
      test(`${level}: every state fits an iPad, ${group} (${lang})`, async ({ page }) => {
        await boot(page, lang);
        const records = await walkPlainLevel(page, level, frames, enter, leave, measureSource);
        expect(records.length).toBeGreaterThan(100);
        const wrong: string[] = [];
        for (const r of records) {
          const share = Number(/share=(\d+)/.exec(r.sample)?.[1] ?? 0);
          const labelsUnder = Number(/labelsUnder=(\d+)/.exec(r.sample)?.[1] ?? 0);
          const faults = [
            (r.scrollY > 1 || r.scrollX > 1) && `scrolls ${r.scrollY}/${r.scrollX}`,
            r.smallButtons && `${r.smallButtons} small buttons`,
            r.smallText && `${r.smallText} small text (${r.minText}px)`,
            r.clipped && 'cut at the edge',
            r.covered && 'a button under something',
            r.overlaps && 'one part on another',
            r.brokenAnswers && 'an answer in two lines',
            r.hintInSight === false && 'hint button out of sight',
            r.nextInSight === false && 'way on out of sight',
            share > 58 && `panel takes ${share}% of the frame height`,
            labelsUnder && `${labelsUnder} scene labels under the panel`,
          ].filter((fault) => typeof fault === 'string');
          for (const fault of faults)
            wrong.push(`${r.frame} ${r.label} ${r.state}: ${fault} ${r.sample}`);
        }
        expect(wrong.slice(0, 30), `${wrong.length} faults`).toEqual([]);
      });

// A wrong answer must not slide the answers out from under the finger:
// feedback showing may move the tapped button by less than half its height.
for (const level of ['forest', 'tower', 'city'])
  test(`${level}: answers stay put when feedback shows`, async ({ page }) => {
    await page.setViewportSize({ width: 1133, height: 637 });
    await boot(page, 'vi');
    await enter(page, level);
    const answers = page.locator(
      `.${level}-panel .kit-pad__key:visible, .${level}-choices button:visible, .tower-answers button:visible`,
    );
    const before = await answers.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { text: el.textContent, top: r.top, height: r.height };
      }),
    );
    expect(before.length).toBeGreaterThan(2);
    const choices = page.locator(`.${level}-choices button:visible, .tower-answers button:visible`);
    if ((await choices.count()) > 0) {
      await choices.first().click();
    } else {
      const wrong = await page.evaluate((l) => {
        const text = document.querySelector(`.${l}-equation`)?.textContent ?? '';
        const m = /(\d+)\s*([×:])\s*(\d+)/.exec(text);
        if (!m) return '9';
        const ans = m[2] === '×' ? Number(m[1]) * Number(m[3]) : Number(m[1]) / Number(m[3]);
        return String(ans + 1);
      }, level);
      for (const digit of wrong)
        await page
          .locator(`.${level}-panel .kit-pad__key`, { hasText: new RegExp(`^${digit}$`) })
          .click();
      const check = page.locator('.forest-check');
      if ((await check.count()) > 0) await check.click();
      else await page.locator(`.${level}-panel .kit-pad__key`, { hasText: /✓/ }).click();
    }
    await expect(page.locator(`.${level}-panel .feedback`)).toBeVisible();
    const after = await answers.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().top),
    );
    for (const [i, b] of before.entries())
      expect(Math.abs((after[i] ?? 0) - b.top), `${b.text} moved`).toBeLessThan(b.height / 2);
    await leave(page);
  });
