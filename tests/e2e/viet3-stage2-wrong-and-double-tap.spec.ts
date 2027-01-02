// Stage 2 answered wrong, and tapped twice by an eager finger: a wrongly
// sorted card is red with a cross, its group name is not, the mark stays on
// each card until that card is tapped, a wrong word in its sentence is red in
// the practice box as in the stage, a double tap on an empty place leaves the
// card sorted, and Xong for two words waits for exactly two.
import { type Locator, type Page, test } from '@playwright/test';
import type { Viet3Item } from '../../src/viet3/viet3-item';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type Press, presser } from './two-profiles-stand-in';
import { openViet3 } from './viet3-open-the-subject';
import { longestOfEachKind, practiceDraws } from './viet3-stage2-draws';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'sets its own window size');
});

const RED = 'rgb(246, 217, 217)';
const RED_EDGE = 'rgb(192, 80, 80)';

async function paintOf(card: Locator): Promise<Record<string, string>> {
  return card.evaluate((one) => {
    const style = getComputedStyle(one);
    const cross = getComputedStyle(one, '::after');
    return {
      background: style.backgroundColor,
      border: style.borderTopColor,
      outline: style.outlineColor,
      cross: cross.backgroundImage,
      crossWidth: cross.width,
    };
  });
}

async function openStage(page: Page, press: Press): Promise<void> {
  await page.setViewportSize({ width: 390, height: 700 });
  await openViet3(page, press, 'vi');
  await page.evaluate(() => window.__game?.seedStageProgress('viet3', [1, 1, 1]));
  expect(await page.evaluate((n) => window.__game?.enterHomeLevel('viet3', n), 2)).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step').first()).toBeVisible();
}

async function show(page: Page, item: Viet3Item): Promise<void> {
  await page.evaluate(
    (given) => (window as unknown as { __viet3: { show(i: unknown): void } }).__viet3.show(given),
    item,
  );
}

const itemOf = (kind: string): Viet3Item =>
  longestOfEachKind().find((one) => one.kind === kind) as Viet3Item;

/** Sort every card into a wrong group and press Xong; returns two wrong cards. */
async function sortWrong(page: Page, root: string, item: Viet3Item): Promise<[number, number]> {
  const step = item.steps[0];
  if (step?.kind !== 'match') throw new Error('no board');
  for (const [card, group] of step.pairs.entries()) {
    await page.locator(`${root} [data-left="${card}"]`).click({ force: true });
    await page.locator(`${root} [data-right="${(group + 1) % 3}"]`).click({ force: true });
  }
  await page.locator(`${root} .kit-match__done`).click({ force: true });
  await page.waitForTimeout(450);
  return [0, 1];
}

test('a wrongly sorted card is red with a cross, its group name is not, in the stage', async ({
  page,
}, info) => {
  const press = presser(info);
  await openStage(page, press);
  const item = itemOf('sort-words');
  await show(page, item);
  const [first, second] = await sortWrong(page, '.viet1-panel', item);
  for (const card of [first, second]) {
    const paint = await paintOf(page.locator(`.viet1-panel [data-left="${card}"]`));
    expect(paint.background).toBe(RED);
    expect(paint.border).toBe(RED_EDGE);
    expect(paint.outline).toBe(RED_EDGE);
    expect(paint.cross).toContain('linear-gradient');
    expect(paint.crossWidth).toBe('9px');
  }
  for (const name of await page.locator('.viet1-panel .kit-sort__name').all())
    expect((await paintOf(name)).background).not.toBe(RED);
  // Tapping one wrong card back leaves the other one's mark standing.
  await page.locator(`.viet1-panel [data-left="${first}"]`).click({ force: true });
  await expect(page.locator(`.viet1-panel [data-left="${second}"]`)).toHaveClass(/wrong/);
  expect((await paintOf(page.locator(`.viet1-panel [data-left="${second}"]`))).background).toBe(
    RED,
  );
});

test('a wrong word and a wrongly sorted card are red in the practice box', async ({
  page,
}, info) => {
  const press = presser(info);
  await page.setViewportSize({ width: 390, height: 700 });
  await openViet3(page, press, 'vi');
  const draws = practiceDraws();
  const sentence = draws.find((one) => one.item.kind === 'word-in-sentence');
  if (!sentence) throw new Error('no sentence draw');
  await page.evaluate(
    (given) => window.__game?.openPracticeItem('viet3-stage2', given.seed, given.tier),
    sentence,
  );
  const step = sentence.item.steps[0];
  const wrongAt = step?.kind === 'choice' ? step.options.findIndex((one) => !one.correct) : -1;
  const word = page.locator('#dialog-content .kit-in-text__word').nth(wrongAt);
  await word.click({ force: true });
  await expect(word).toHaveClass(/wrong/);
  expect((await paintOf(word)).background).toBe(RED);
  expect((await paintOf(word)).border).toBe(RED_EDGE);

  const board = draws.find((one) => one.item.kind === 'sort-words');
  if (!board) throw new Error('no board draw');
  await page.evaluate(
    (given) => window.__game?.openPracticeItem('viet3-stage2', given.seed, given.tier),
    board,
  );
  const [first] = await sortWrong(page, '#dialog-content', board.item);
  const paint = await paintOf(page.locator(`#dialog-content [data-left="${first}"]`));
  expect(paint.background).toBe(RED);
  expect(paint.border).toBe(RED_EDGE);
  expect(paint.cross).toContain('linear-gradient');
});

test('a double tap on an empty place leaves the card sorted; a later tap takes it back', async ({
  page,
}, info) => {
  const press = presser(info);
  await openStage(page, press);
  const item = itemOf('sort-words');
  await show(page, item);
  const step = item.steps[0];
  if (step?.kind !== 'match') throw new Error('no board');
  const group = step.pairs[0] as number;
  await page.locator('.viet1-panel [data-left="0"]').click({ force: true });
  const place = page
    .locator('.viet1-panel .kit-sort__group')
    .nth(group)
    .locator('.kit-sort__place')
    .first();
  const box = await place.boundingBox();
  if (!box) throw new Error('no place');
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.click(x, y);
  await expect(page.locator('.viet1-panel [data-left="0"]')).toHaveAttribute(
    'data-pair',
    String(group + 1),
  );
  await page.waitForTimeout(120);
  await page.mouse.click(x, y);
  await expect(page.locator('.viet1-panel [data-left="0"]')).toHaveAttribute(
    'data-pair',
    String(group + 1),
  );
  await page.waitForTimeout(500);
  await page.mouse.click(x, y);
  await expect(page.locator('.viet1-panel [data-left="0"]')).not.toHaveAttribute('data-pair', /.+/);
});

test('Xong for two words in a sentence waits for exactly two', async ({ page }, info) => {
  const press = presser(info);
  await openStage(page, press);
  await show(page, itemOf('two-in-sentence'));
  const words = page.locator('.viet1-panel .kit-in-text__word');
  const done = page.locator('.viet1-panel .kit-multi__done');
  await expect(done).toBeDisabled();
  await words.nth(0).click({ force: true });
  await expect(done).toBeDisabled();
  await words.nth(1).click({ force: true });
  await expect(done).toBeEnabled();
  await words.nth(2).click({ force: true });
  await expect(done).toBeDisabled();
});
