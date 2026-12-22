// A long word ("sunglasses", "sandcastles") placed in a sentence-order slot must
// stay inside that slot. The slots share the row, so a word wider than its
// share used to spill over the next slot, and the last one ran past the panel.
// Every sentence the form can draw is put into the slots in turn: first where
// the map asks it, then in the daily dialog. The slot box is measured here;
// the text inside the button is measured by english-answers-inside-buttons.
import { type Page, test } from '@playwright/test';
import { CEC_LETTER_SENTENCES } from '../../src/english/content/cec-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../src/english/content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES } from '../../src/english/content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../src/english/content/look/look-patterns-questions';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const SIZES = [
  [740, 360],
  [667, 375],
  [600, 360],
  [360, 640],
  [390, 844],
  [412, 839],
  [768, 1024],
  [1180, 820],
] as const;

const SENTENCES: readonly (readonly string[])[] = [
  ...Object.values(CEC_LETTER_SENTENCES),
  ...Object.values(CEC_REVIEW_SENTENCES).flat(),
  ...Object.values(LOOK_PATTERN_SENTENCES).flatMap((bank) => (bank ?? []).map((s) => s.words)),
  ...Object.values(LOOK_PATTERN_QUESTION_SENTENCES).flatMap((bank) =>
    (bank ?? []).map((s) => s.words),
  ),
];

/** Puts every sentence into the slots in turn; returns the ones that do not fit. */
async function misfits(page: Page, root: string, label: string): Promise<string[]> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return page.evaluate(
    ([rootSelector, sentences, where]) => {
      const row = document.querySelector<HTMLElement>(`${rootSelector} .english-slots`);
      const first = row?.firstElementChild;
      if (!row || !first) return [`${where}: no slots`];
      const area = row.closest<HTMLElement>('.english-run__item') ?? row;
      const found: string[] = [];
      for (const words of sentences) {
        while (row.children.length < words.length) row.appendChild(first.cloneNode(true));
        while (row.children.length > words.length) row.lastElementChild?.remove();
        const boxes = [...row.children].map((slot, i) => {
          const tile = slot.querySelector('.english-tile') as HTMLElement;
          tile.textContent = words[i] ?? '';
          return { slot, tile };
        });
        const spill = Math.max(
          ...boxes.map(
            ({ slot, tile }) =>
              tile.getBoundingClientRect().right - slot.getBoundingClientRect().right,
          ),
        );
        const sideways = Math.max(
          area.scrollWidth - area.clientWidth,
          row.scrollWidth - row.clientWidth,
        );
        if (spill > 0.5 || sideways > 1) {
          found.push(
            `${where} "${words.join(' ')}": ${spill.toFixed(1)} px over its slot, ${sideways} px sideways`,
          );
        }
      }
      return found;
    },
    [root, SENTENCES, label] as const,
  );
}

test('every word stays inside its slot, on the map and in daily practice', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set here; one project');
  const press = presser(info);
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();
  await page.evaluate(() =>
    window.__game?.island.startWorkbookScript(
      [{ skillId: 'en-pattern-i-like', kind: 'order-words' }],
      3,
    ),
  );
  await expect(page.locator('#english-test-run .english-slots')).toBeVisible();
  // The asking panel's own classes, in the level layer it really sits in.
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const run = document.getElementById('english-test-run');
    if (!layer || !run) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.island-panel')) if (panel !== run) panel.remove();
    run.className = 'island-panel glass english-panel--asking';
    run.style.cssText = 'z-index: 10000';
    layer.appendChild(run);
  });
  const bank = page.locator('#english-test-run .english-bank .english-tile');
  for (let left = await bank.count(); left > 0; left -= 1) {
    await press(bank.first());
    await expect(bank).toHaveCount(left - 1);
  }

  const failures: string[] = [];
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    failures.push(...(await misfits(page, '#english-test-run', `map ${width}x${height}`)));
  }

  await page.evaluate(() => {
    const dialog = document.getElementById('dialog') as HTMLDialogElement;
    const host = document.querySelector('#dialog-content');
    const widget = document.querySelector('#english-test-run .english-widget');
    if (!host || !widget) throw new Error('dialog or widget missing');
    host.replaceChildren(widget);
    if (!dialog.open) dialog.showModal();
  });
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    failures.push(...(await misfits(page, '#dialog-content', `daily ${width}x${height}`)));
  }
  expect(failures).toEqual([]);
});
