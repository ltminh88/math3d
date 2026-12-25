// English letters on small phones: where a question leaves width or height to spare, a child reads
// it large. The sheets that keep a whole question in sight on these screens had shrunk single
// letters, single words and short sentences to 13 to 15 px beside empty room.
import { test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { askInLevelPanel, enterLookLevel } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

const SCREENS = [
  { width: 667, height: 331 },
  { width: 812, height: 325 },
  { width: 375, height: 553 },
] as const;

/** What a child reads in a question, and its least size in px. */
const READ: { what: string; slot: EnglishScriptSlot; stage: number; at: string; least: number }[] =
  [
    {
      what: 'a letter to pick',
      slot: { skillId: 'en-letters-a-d', kind: 'letter-pick' },
      stage: 1,
      at: '.english-choice-grid .kit-button',
      least: 20,
    },
    {
      what: 'the word over the pictures',
      slot: { skillId: 'en-words-a-d', kind: 'listen-pick-picture' },
      stage: 1,
      at: '.english-prompt .english-word',
      least: 24,
    },
    {
      what: 'a word to pair',
      slot: { skillId: 'en-words-a-d', kind: 'match-pairs' },
      stage: 1,
      at: '.english-pair-word',
      least: 17,
    },
    {
      what: 'a sentence to pair',
      slot: { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
      stage: 12,
      at: '.english-pair-word',
      least: 16,
    },
    {
      what: 'the capital letter',
      slot: { skillId: 'en-lwb-case-pair', kind: 'case-pair' },
      stage: 4,
      at: '.english-cp-big .english-word',
      least: 36,
    },
  ];

test('a small phone shows letters, words and short sentences as large as there is room for', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'its own screen sizes: one project is enough');
  test.setTimeout(SLOW_TEST_MS);
  await enterLookLevel(page, presser(info), 15);
  const faults: string[] = [];
  for (const { what, slot, stage, at, least } of READ) {
    await askInLevelPanel(page, [slot], stage);
    await expect(page.locator(at).first()).toBeVisible();
    for (const screen of SCREENS) {
      await page.setViewportSize(screen);
      const { size, over } = await page.evaluate((selector) => {
        const run = document.querySelector('#english-test-run .english-run') as HTMLElement;
        const item = run.querySelector('.english-run__item') as HTMLElement;
        const letters = [...run.querySelectorAll(selector)].map((el) =>
          Number.parseFloat(getComputedStyle(el).fontSize),
        );
        const hidden = (el: HTMLElement) => el.scrollHeight - el.clientHeight;
        return { size: Math.min(...letters), over: Math.max(hidden(run), hidden(item)) };
      }, at);
      const where = `${what}, ${screen.width}x${screen.height}`;
      if (size < least) faults.push(`${where}: ${size}px, not ${least}px`);
      if (over > 1) faults.push(`${where}: ${over}px of the question out of sight`);
    }
  }
  expect(faults).toEqual([]);
});
