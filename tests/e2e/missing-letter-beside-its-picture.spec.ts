// "c_t" with a picture of a cat: which letter is missing? The picture and the word with its gap are
// one row over the answers. On an iPad the picture was drawn wider than its box and ran into the
// word, and the practice box pushes a picture and what stands beside it apart by its margins.
import { type Page, test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { enterLookLevel } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openEnglishQuestion, openPracticeWithEnglish } from './practice-english-questions';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the test sets its own screens');
});

const SKILL = 'en-look-phonics-short-vowels';
const SCREENS = [
  [1180, 820],
  [834, 1194],
  [393, 659],
  [667, 375],
] as const;

/** The question in the level's own panel, as the stage "Âm ngắn i, o" of the book asks it. */
async function askInTheLevel(page: Page): Promise<void> {
  const slot: EnglishScriptSlot = { skillId: SKILL, kind: 'letter-pick' };
  await page.evaluate((asked) => {
    window.__game?.island.startScript('look', [asked], 7, 6);
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.look-panel')) if (panel !== el) panel.remove();
    el.className = 'look-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  }, slot);
}

/** From the drawn picture to the word, and how far the two stand from the middle of the answers. */
const row = (page: Page) =>
  page.evaluate(() => {
    const drawn = (selector: string): DOMRect => {
      const el = document.querySelector(`.english-prompt ${selector}`);
      if (!el) throw new Error(`no ${selector}`);
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    };
    const picture = drawn('.english-picture-emoji');
    const word = drawn('.english-word');
    const answers = document.querySelector('.english-choice-grid')?.getBoundingClientRect();
    if (!answers) throw new Error('no answers');
    const middle = (picture.left + word.right) / 2;
    return {
      between: word.left - picture.right,
      offCentre: Math.abs(middle - (answers.left + answers.right) / 2),
    };
  });

async function expectOneRowAndAnswer(page: Page, press: Press): Promise<void> {
  const word = page.locator('.english-prompt .english-word');
  await expect(page.locator('.english-cue')).toHaveText('Từ này còn thiếu chữ cái nào?');
  await expect(word).toHaveText(/^[a-z]_[a-z]+$/);
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(async () => (await row(page)).offCentre, { message: `${width}x${height}` })
      .toBeLessThan(8);
    const { between } = await row(page);
    expect(between, `${width}x${height}`).toBeGreaterThan(8);
    expect(between, `${width}x${height}`).toBeLessThan(40);
  }
  const [first = '', last = ''] = ((await word.textContent()) ?? '').split('_');
  for (const letter of await page.locator('.english-choice').all())
    if (await letter.isEnabled()) await press(letter);
  await expect(word).toHaveText(new RegExp(`^${first}[aeiou]${last}$`));
}

test('in the level the word with its gap stands beside its picture', async ({ page }, info) => {
  const press = presser(info);
  await enterLookLevel(page, press, 15);
  await askInTheLevel(page);
  await expectOneRowAndAnswer(page, press);
});

test('in the practice box as well', async ({ page }, info) => {
  await openPracticeWithEnglish(page);
  await openEnglishQuestion(page, { skillId: SKILL, box: 1, seed: 7 });
  await expectOneRowAndAnswer(page, presser(info));
});
