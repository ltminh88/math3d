// LOOK workbook sentence building on stage 2: a three-round workbook script (test seam
// `startWorkbookScript`) builds one sentence right first time, then one checked in a wrong order
// first ("Kiểm tra" stays closed on the same order and a line says why; the second-try reward),
// then one where the hint places a card (it counts as a miss: the second-try reward). A built
// sentence shows its picture. There is no run speaker (it would read the answer). Cards are at
// least 44 px, "Kiểm tra" 64 px, all inside the screen at 360×740, where the slots and the full
// stop stay on one line and no card's word is cut off. Input goes only through `presser` (tap on
// touch). The device has no English voice (as on the CI runner or an iPad without one): the
// built sentence's read-aloud must not replace the praise with the "no voice" note.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook, coinsPaid } from './look-wb-number-pictures-helpers';
import {
  currentAnswer,
  expectTargets,
  feedback,
  nextRound,
  runState,
  startSlots,
} from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 2;
const SLOT = { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' } as const;
const check = (page: Page): Locator => page.locator('.english-sb-check');
const slotTiles = (page: Page): Locator => page.locator('.english-sb-slots .english-tile');

async function cards(page: Page): Promise<string[]> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'sentence-builder') throw new Error('no sentence-builder answer');
  return [...expected.cards];
}

/** No speech voice at all, so the read-aloud of a built sentence finds nothing to speak with. */
async function noVoices(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [],
        speak: () => {},
        cancel: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      },
      configurable: true,
    });
  });
}

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bankTile = (page: Page, text: string): Locator =>
  page
    .locator('.english-bank .english-tile')
    .filter({ hasText: new RegExp(`^${escapeRegExp(text)}$`) })
    .first();

async function place(page: Page, press: Press, order: readonly string[]): Promise<void> {
  for (const card of order) await press(bankTile(page, card));
}

async function expectFits(page: Page): Promise<void> {
  await expectTargets(page.locator('.english-widget .english-tile'), 44, page);
  await expectTargets(check(page), 64, page);
}

/** The slots and the full stop sit on one line inside the slot frame; no card text is cut off. */
async function expectSlotsOnOneLine(page: Page): Promise<void> {
  const layout = await page.locator('.english-sb-slots').evaluate((frame) => {
    const box = (el: Element) => el.getBoundingClientRect();
    const items = [...frame.querySelectorAll('.english-slot, .english-sb-stop')].map(box);
    const tiles = [...frame.querySelectorAll('.english-tile')] as HTMLElement[];
    return {
      frameRight: box(frame).right,
      viewport: window.innerWidth,
      firstBottom: items[0]?.bottom ?? 0,
      tops: items.map((r) => r.top),
      rights: [...items, ...tiles.map(box)].map((r) => r.right),
      clipped: tiles.filter((t) => t.scrollWidth > t.clientWidth + 1).map((t) => t.textContent),
    };
  });
  expect(layout.frameRight).toBeLessThanOrEqual(layout.viewport);
  for (const top of layout.tops) expect(top).toBeLessThan(layout.firstBottom);
  for (const right of layout.rights) expect(right).toBeLessThanOrEqual(layout.frameRight + 0.5);
  expect(layout.clipped).toEqual([]);
}

test('sentence builder: one right first time, one fixed after a wrong order, one after a hint', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await noVoices(page);
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT, SLOT], 9, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-sentence-builder');
  await expect(page.locator('.english-cue')).toHaveText(
    'Chạm các thẻ từ theo thứ tự để ghép thành câu đúng.',
  );

  const first = await cards(page);
  await expect(page.locator('.english-listen')).toHaveCount(0);
  await expect(page.locator('.english-sb-slots .english-slot')).toHaveCount(first.length);
  await expect(check(page)).toBeDisabled();
  await expectFits(page);
  await place(page, press, first);
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-sb-picture')).toBeVisible();
  await expect(slotTiles(page).and(page.locator('.correct'))).toHaveCount(first.length);
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  const second = await cards(page);
  await expectFits(page);
  await expectSlotsOnOneLine(page);
  const [w0, w1, ...rest] = second;
  if (!w0 || !w1) throw new Error('a sentence has at least two cards');
  await place(page, press, [w1, w0, ...rest]);
  await press(check(page));
  await expect(feedback(page)).toHaveText(
    'Câu chưa đúng thứ tự. Bạn đọc lại rồi đổi chỗ các thẻ từ nhé.',
  );
  await expect(page.locator('.english-sb-slots .english-tile.wrong')).toHaveCount(second.length);
  await expectSlotsOnOneLine(page);
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-sb-status')).toHaveText(
    'Thứ tự này vừa kiểm tra rồi. Bạn đổi chỗ thẻ rồi bấm Kiểm tra nhé.',
  );
  await expect(page.locator('.english-next')).toBeHidden();
  while ((await slotTiles(page).count()) > 0) await press(slotTiles(page).first());
  await place(page, press, second);
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expectFits(page);
  await nextRound(page, press, 3);

  const third = await cards(page);
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Một thẻ từ đã được đặt đúng chỗ.');
  await expect(slotTiles(page)).toHaveCount(1);
  await place(page, press, third.slice(1));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/3 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-sentence-builder']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  expect((await stat())?.errs).toHaveLength(1);
  // First try 5, one wrong order 2, one card placed by the hint 2.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2 + 2);
  expect(errors).toEqual([]);
});
