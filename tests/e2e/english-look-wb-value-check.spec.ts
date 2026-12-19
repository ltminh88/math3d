// LOOK workbook value-check: the pack endpoint is faked with `page.route`, returning one
// placeholder item (own made-up sentence and gloss, a tiny fake mp3 data URL) under the
// stage-2 key. Round 1 runs before the unlock, so the slot's own sentence-builder fallback
// plays; after "Phụ huynh" opens the fake pack, round 2 is the value-check board: the
// placeholder sentence shows with its gloss hidden until answered, the listen button plays
// the pack's data-URL clip (recorded, never Web Speech), hint rung 1 removes one wrong
// scene, a wrong scene is marked without
// naming the right one, and the right scene solves it. Nothing here touches the dummy
// pack, the synthetic fixture or the deploy chain.
import { type Page, test } from '@playwright/test';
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
const SLOT = {
  skillId: 'en-lwb-value-check',
  kind: 'value-check',
  valueCheckUnit: 1,
  ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
} as const;
const SENTENCE = 'Zib wug tib placeholder.';
const GLOSS = 'Nghĩa giữ chỗ cho bài kiểm tra';
const CLIP = 'data:audio/mpeg;base64,AAAA';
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
      sentence: SENTENCE,
      gloss: GLOSS,
      clipId: 'look-wb-value-u1',
      clip: CLIP,
    },
  ],
};

/** Record every Audio URL the page constructs, so the pack clip play is observable. */
async function recordClipPlays(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __playedClips: string[]; Audio: typeof Audio };
    w.__playedClips = [];
    const RealAudio = w.Audio;
    w.Audio = class extends RealAudio {
      constructor(url?: string) {
        super(url);
        if (url) w.__playedClips.push(url);
      }
    } as typeof Audio;
  });
}

const playedClips = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __playedClips?: string[] }).__playedClips ?? [],
  ) as Promise<string[]>;

async function unlockFakePack(page: Page, press: Press): Promise<void> {
  await press(page.getByRole('button', { name: 'Phụ huynh' }));
  await expect(page.locator('.english-unlock-dialog')).toBeVisible();
  await page.locator('.english-unlock-dialog__input').fill('gia-dinh');
  await press(page.getByRole('button', { name: 'Mở khóa' }));
  await expect(page.locator('.english-feedback')).toContainText('Đã mở gói bài tập');
}

/** Round 1 is the own fallback: build its sentence in the right order. */
async function answerBuilder(page: Page, press: Press): Promise<void> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'sentence-builder') throw new Error('no sentence-builder fallback');
  for (const card of expected.cards) {
    await press(
      page
        .locator('.english-bank .english-tile')
        .filter({ hasText: new RegExp(`^${card.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
        .first(),
    );
  }
  await press(page.locator('.english-sb-check'));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
}

async function fakePackRoute(page: Page): Promise<{ requests: () => number }> {
  let requests = 0;
  await page.route('**/api/english-pack', async (route) => {
    const body = (route.request().postDataJSON() ?? {}) as { passphrase?: string; part?: string };
    if (body.part !== 'images') requests += 1;
    if (body.passphrase === 'gia-dinh') {
      await route.fulfill({ status: 200, json: { ok: true, pack: FAKE_PACK } });
    } else {
      await route.fulfill({ status: 401, json: { ok: false, error: 'bad-passphrase' } });
    }
  });
  return { requests: () => requests };
}

test('value-check: own fallback before unlock, pack board after, wrong scene then right', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const route = await fakePackRoute(page);
  await recordClipPlays(page);
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT], 7, STAGE);
  expect(route.requests()).toBe(0);
  // No pack yet: the slot plays its own sentence builder, never a value-check board.
  expect((await runState(page))?.kind).toBe('sentence-builder');
  await expect(page.locator('.english-vc-sentence')).toHaveCount(0);

  await unlockFakePack(page, press);
  expect(route.requests()).toBe(1);
  await answerBuilder(page, press);
  await nextRound(page, press, 2);

  // The pack item wins its slot: the sentence shows, its gloss stays hidden until the
  // item is answered, and three drawn scenes stand under it.
  expect((await runState(page))?.kind).toBe('value-check');
  await expect(page.locator('.english-cue')).toHaveText('Chạm vào tranh đúng nhé!');
  await expect(page.locator('.english-vc-sentence')).toHaveText(SENTENCE);
  await expect(page.locator('.english-vc-gloss')).toBeHidden();
  const scenes = page.locator('.english-vc-scene');
  await expect(scenes).toHaveCount(3);
  await expect(page.locator('.english-vc-scene svg')).toHaveCount(3);
  await expectTargets(scenes, 64, page);
  const check = page.locator('.english-vc-check');
  await expect(check).toBeDisabled();

  // The listen button plays the pack's own data-URL clip.
  await press(page.locator('.english-vc-listen'));
  await expect.poll(async () => (await playedClips(page)).includes(CLIP)).toBe(true);

  const expected = await currentAnswer(page);
  if (expected?.kind !== 'value-check') throw new Error('no value-check answer');
  // Hint rung 1 helps on screen: one wrong scene is removed, the gloss stays hidden.
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Mình đã bỏ một đáp án sai, bạn thử lại nhé.');
  await expect(page.locator('.english-vc-scene.eliminated')).toHaveCount(1);
  await expect(scenes.nth(expected.index)).not.toHaveClass(/eliminated/);
  await expect(page.locator('.english-vc-gloss')).toBeHidden();
  const wrongScene = await page.evaluate((answer) => {
    const buttons = [...document.querySelectorAll('.english-vc-scene')];
    return buttons.findIndex((b, i) => i !== answer && !b.classList.contains('eliminated'));
  }, expected.index);
  await press(scenes.nth(wrongScene));
  await expect(check).toBeEnabled();
  await press(check);
  await expect(feedback(page)).toHaveText(
    'Chưa đúng rồi. Bạn nghe lại câu rồi nhìn kĩ ba bức tranh nhé.',
  );
  await expect(scenes.nth(wrongScene)).toHaveClass(/wrong/);
  await expect(scenes.nth(expected.index)).not.toHaveClass(/correct|revealed|hinted/);
  // The same pick cannot be checked twice.
  await expect(check).toBeDisabled();
  await expect(page.locator('.english-vc-status')).toHaveText(
    'Tranh này bạn vừa kiểm tra rồi. Bạn đổi tranh khác rồi kiểm tra lại nhé.',
  );

  await expect(page.locator('.english-vc-gloss')).toBeHidden();
  await press(scenes.nth(expected.index));
  await press(check);
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(scenes.nth(expected.index)).toHaveClass(/correct/);
  // Answered at last: the gloss shows.
  await expect(page.locator('.english-vc-gloss')).toHaveText(GLOSS);
  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 2/2 câu.');
  const stat = (skill: string) =>
    page.evaluate((key) => window.__game?.snapshot()?.factStats[key], `sk:${skill}`);
  // Both rounds record under the slot's planned skill, fallback included, so the
  // tier and the seen history the next round reads stay the ones being written.
  await expect.poll(async () => (await stat('en-lwb-value-check'))?.correct).toBe(2);
  expect((await stat('en-lwb-value-check'))?.errs).toHaveLength(1);
  expect(await stat('en-lwb-sentence-builder')).toBeUndefined();
  // Builder first try 5; value-check with a hint and one wrong scene pays nothing.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5);
  expect(errors).toEqual([]);
});

test('value-check: a muted listen tap says the sound is off, never silence', async ({
  page,
}, info) => {
  const press = presser(info);
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ sound: false }));
  });
  await fakePackRoute(page);
  await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT], 7, STAGE);
  await unlockFakePack(page, press);
  await answerBuilder(page, press);
  await nextRound(page, press, 2);
  expect((await runState(page))?.kind).toBe('value-check');
  // A wrong scene first, so the feedback line no longer holds the muted prompt.
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'value-check') throw new Error('no value-check answer');
  const scenes = page.locator('.english-vc-scene');
  await press(scenes.nth((expected.index + 1) % 3));
  await press(page.locator('.english-vc-check'));
  await expect(feedback(page)).toHaveText(
    'Chưa đúng rồi. Bạn nghe lại câu rồi nhìn kĩ ba bức tranh nhé.',
  );
  await press(page.locator('.english-vc-listen'));
  await expect(feedback(page)).toHaveText(
    'Âm thanh đang tắt. Bạn nhờ phụ huynh bật âm thanh lên nhé.',
  );
});

test('value-check: a hint after a wrong scene removes nothing and costs nothing', async ({
  page,
}, info) => {
  const press = presser(info);
  await fakePackRoute(page);
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT], 7, STAGE);
  await unlockFakePack(page, press);
  await answerBuilder(page, press);
  await nextRound(page, press, 2);
  expect((await runState(page))?.kind).toBe('value-check');
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'value-check') throw new Error('no value-check answer');
  const scenes = page.locator('.english-vc-scene');
  const wrongScene = (expected.index + 1) % 3;
  await press(scenes.nth(wrongScene));
  await press(page.locator('.english-vc-check'));
  await expect(scenes.nth(wrongScene)).toHaveClass(/wrong/);
  // Rung 1 could only remove the scene already marked wrong, so it removes
  // nothing, says the encouragement line, and is not charged as help.
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Bạn nhìn kĩ rồi thử lại nhé.');
  await expect(page.locator('.english-vc-scene.eliminated')).toHaveCount(0);
  await press(scenes.nth(expected.index));
  await press(page.locator('.english-vc-check'));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 2/2 câu.');
  // Builder first try 5; the board pays the second-try 2, as if no hint was tapped.
  // The summary shows before the async commit lands the coins in the wallet, so poll.
  await expect.poll(async () => coinsPaid(page)).toBe(coinsBefore + 7);
});
