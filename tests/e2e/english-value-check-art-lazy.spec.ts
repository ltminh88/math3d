// Value-check scene drawings load only when a lesson can play that kind: a script with
// no value-check slot never requests the art chunk, a script with one requests it before
// that round and the board shows three scenes, and a blocked chunk plays the slot's own
// sentence-builder fallback instead of a blank board. Service workers are blocked so the
// precache cannot answer (or fetch) the chunk behind the request counter's back.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, nextRound, runState, startSlots } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', serviceWorkers: 'block' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 2;
const ART_CHUNK = '**/assets/value-check-scene-art-*.js';
const BUILDER_SLOT = { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' } as const;
const VALUE_SLOT = {
  skillId: 'en-lwb-value-check',
  kind: 'value-check',
  valueCheckUnit: 1,
  ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
} as const;
const FAKE_PACK = {
  version: 1,
  book: 'look-wb',
  itemStages: [STAGE],
  items: [
    {
      kind: 'value-check',
      skillId: 'en-lwb-value-check',
      source: 'pack',
      key: 'look-wb.value.1',
      unit: 1,
      sentence: 'Zib wug tib placeholder.',
      gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
      clipId: 'look-wb-value-u1',
      clip: 'data:audio/mpeg;base64,AAAA',
    },
  ],
};

async function fakePackRoute(page: Page): Promise<void> {
  await page.route('**/api/english-pack', async (route) => {
    const body = (route.request().postDataJSON() ?? {}) as { passphrase?: string };
    if (body.passphrase === 'gia-dinh') {
      await route.fulfill({ status: 200, json: { ok: true, pack: FAKE_PACK } });
    } else {
      await route.fulfill({ status: 401, json: { ok: false, error: 'bad-passphrase' } });
    }
  });
}

async function unlockFakePack(page: Page, press: Press): Promise<void> {
  await press(page.getByRole('button', { name: 'Phụ huynh' }));
  await expect(page.locator('.english-unlock-dialog')).toBeVisible();
  await page.locator('.english-unlock-dialog__input').fill('gia-dinh');
  await press(page.getByRole('button', { name: 'Mở khóa' }));
  await expect(page.locator('.english-feedback')).toContainText('Đã mở gói bài tập');
}

/** Build the round's sentence in the right order and move on. */
async function answerBuilder(page: Page, press: Press): Promise<void> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'sentence-builder') throw new Error('no sentence-builder round');
  for (const card of expected.cards) {
    await press(
      page
        .locator('.english-bank .english-tile')
        .filter({ hasText: new RegExp(`^${card.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
        .first(),
    );
  }
  await press(page.locator('.english-sb-check'));
  await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
}

test('a lesson with no value-check slot never requests the scene art', async ({ page }, info) => {
  const press = presser(info);
  let artRequests = 0;
  await page.route(ART_CHUNK, async (route) => {
    artRequests += 1;
    await route.continue();
  });
  await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [BUILDER_SLOT], 7, STAGE);
  expect((await runState(page))?.kind).toBe('sentence-builder');
  await answerBuilder(page, press);
  expect(artRequests).toBe(0);
});

test('a value-check slot requests the art before its round; three scenes show', async ({
  page,
}, info) => {
  const press = presser(info);
  let artRequests = 0;
  await page.route(ART_CHUNK, async (route) => {
    artRequests += 1;
    await route.continue();
  });
  await fakePackRoute(page);
  await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [VALUE_SLOT, VALUE_SLOT], 7, STAGE);
  // The script holds a value-check slot, so the drawings preload with the run — before
  // the pack is even unlocked, and long before the value-check round itself.
  await expect.poll(() => artRequests).toBe(1);
  expect((await runState(page))?.kind).toBe('sentence-builder');
  await unlockFakePack(page, press);
  await answerBuilder(page, press);
  await nextRound(page, press, 2);
  expect((await runState(page))?.kind).toBe('value-check');
  await expect(page.locator('.english-vc-scene')).toHaveCount(3);
  await expect(page.locator('.english-vc-scene svg')).toHaveCount(3);
  expect(artRequests).toBe(1);
});

test('a blocked art chunk plays the sentence-builder fallback, no blank board', async ({
  page,
}, info) => {
  const press = presser(info);
  let artRequests = 0;
  await page.route(ART_CHUNK, async (route) => {
    artRequests += 1;
    await route.abort();
  });
  await fakePackRoute(page);
  await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [VALUE_SLOT, VALUE_SLOT], 7, STAGE);
  await unlockFakePack(page, press);
  await answerBuilder(page, press);
  await nextRound(page, press, 2);
  // The pack item would fill this slot, but its drawings never arrive: the slot's own
  // fallback plays instead, and no value-check board mounts.
  expect((await runState(page))?.kind).toBe('sentence-builder');
  await expect(page.locator('.english-vc-sentence')).toHaveCount(0);
  await expect(page.locator('.english-vc-scene')).toHaveCount(0);
  // Preload failed, the round retried once, then fell back.
  expect(artRequests).toBeGreaterThanOrEqual(2);
  await answerBuilder(page, press);
});
