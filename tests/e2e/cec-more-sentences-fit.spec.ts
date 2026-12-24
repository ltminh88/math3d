// The widened CEC sentence banks on a phone: every new letter sentence
// must fit the listen-choose-sentence buttons, and every word of every
// new sentence must fit an order-words tile, at the tightest phone frames.
// Each form is opened once for real, then the bank's sentences are put
// into its buttons/tiles in turn and measured with Range.getClientRects.
import { type Page, test } from '@playwright/test';
import { CEC_MORE_LETTER_SENTENCES } from '../../src/english/content/cec-more-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../src/english/content/cec-review-sentences';
import { ENGLISH_PATTERN_SENTENCES } from '../../src/english/content/patterns';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES: [number, number][] = [
  [375, 553],
  [667, 331],
];
const letterSentences = Object.values(CEC_MORE_LETTER_SENTENCES)
  .flat()
  .map((s) => `${s.join(' ')}.`);
const allSentences = [
  ...letterSentences,
  ...Object.values(CEC_REVIEW_SENTENCES).flatMap((bank) => bank.map((s) => s.join(' '))),
  ...Object.values(ENGLISH_PATTERN_SENTENCES).flatMap((bank) => bank.map((s) => s.join(' '))),
];
const tileWords = [...new Set(allSentences.flatMap((s) => s.replace('.', '').split(' ')))];

async function openForm(
  page: Page,
  slot: { skillId: string; kind: string },
  stage: number,
): Promise<void> {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.evaluate(
    ([s, st]) =>
      window.__game?.island.startWorkbookScript(Array.from({ length: 3 }, () => s) as never, 7, st),
    [slot, stage] as const,
  );
  await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
    el.className = 'look-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
  await expect(page.locator(`.english-widget[data-kind="${slot.kind}"]`)).toBeVisible();
}

async function measureTexts(page: Page, selector: string, texts: string[]): Promise<string[]> {
  return page.evaluate(
    ([sel, pool]) => {
      const btns = [...document.querySelectorAll(sel)] as HTMLElement[];
      if (!btns[0]) return [`no ${sel}`];
      const bad: string[] = [];
      for (const text of pool as string[]) {
        for (const b of btns) b.textContent = text;
        for (const btn of btns) {
          const box = btn.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(btn);
          const rects = [...range.getClientRects()];
          if (!rects.length) continue;
          const slack = Math.min(
            Math.min(...rects.map((r) => r.left)) - box.left,
            box.right - Math.max(...rects.map((r) => r.right)),
          );
          const font = Number.parseFloat(getComputedStyle(btn).fontSize);
          if (slack < 2) bad.push(`${text}: slack ${slack.toFixed(1)}`);
          if (font < 13) bad.push(`${text}: font ${font}`);
          if (box.height < 44) bad.push(`${text}: height ${box.height.toFixed(0)}`);
        }
      }
      return bad.slice(0, 8);
    },
    [selector, texts] as const,
  );
}

test('new CEC sentences fit their buttons and tiles on a phone', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'phone frames set here; one project');
  const press = presser(testInfo);
  await bootForWorkbook(page, press, 13);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
  page.setDefaultTimeout(8000);

  const failures: string[] = [];
  await openForm(page, { skillId: 'en-listen-sentence', kind: 'listen-choose-sentence' }, 10);
  for (const [w, h] of FRAMES) {
    await page.setViewportSize({ width: w, height: h });
    const bad = await measureTexts(page, '#english-test-run .english-choice', letterSentences);
    for (const b of bad) failures.push(`listen ${w}x${h}: ${b}`);
  }
  await openForm(page, { skillId: 'en-pattern-i-like', kind: 'order-words' }, 1);
  for (const [w, h] of FRAMES) {
    await page.setViewportSize({ width: w, height: h });
    const bad = await measureTexts(page, '#english-test-run .english-tile', tileWords);
    for (const b of bad) failures.push(`tiles ${w}x${h}: ${b}`);
  }
  expect(failures).toEqual([]);
});
