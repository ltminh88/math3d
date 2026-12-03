// Daily practice, English Island Phase 6: seeded English stats + the island
// unlocked mix at most 2 English items into "Luyện tập hôm nay", answerable
// by tap; a locked island mixes none. The sticker book shows the English page
// (0/52 — 3B: the five new-kind skills are playable now that the stage map
// is filled) from the stats alone.
import { type Page, type TestInfo, test } from '@playwright/test';
import type { TraceGlyph } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;
type DailyState = NonNullable<ReturnType<NonNullable<Window['__daily']>['state']>>;

const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
const dailyState = (page: Page) =>
  page.evaluate(() => window.__daily?.state()) as Promise<DailyState | null>;

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function tapOrClick(locator: ReturnType<Page['locator']>, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

async function boot(page: Page, islandUnlocked: boolean): Promise<void> {
  await page.goto('/');
  // The world build + store open can take over 30 s under parallel load on this VM.
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  if (islandUnlocked)
    await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() =>
    window.__game?.seedFactStats({
      'sk:en-letters-a-d': { box: 1 },
      'sk:en-words-a-d': { box: 1 },
      'sk:en-topic-animals': { box: 1 },
    }),
  );
}

async function openDaily(page: Page, touch: boolean): Promise<void> {
  const button = page.locator('#open-daily');
  await expect(button).toBeVisible();
  if (touch) await button.tap();
  else await button.click();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await expect(page.locator('#dialog-content')).toContainText('Luyện tập hôm nay');
}

/** Tap the right answer for the current English item (one action per kind). */
async function answerEnglishRight(page: Page, tap: boolean): Promise<void> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current English answer');
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'letter-pick' ||
    expected.kind === 'fill-pattern'
  ) {
    await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(expected.index), tap);
  } else if (expected.kind === 'match-pairs') {
    for (const pair of expected.pairs) {
      await tapOrClick(
        page
          .locator('.english-pair-column')
          .nth(0)
          .getByRole('button', { name: pair.word, exact: true }),
        tap,
      );
      await tapOrClick(
        page
          .locator('.english-pair-column')
          .nth(1)
          .getByRole('button', { name: pair.word, exact: true }),
        tap,
      );
    }
  } else {
    if (expected.kind !== 'order-words')
      throw new Error(`answer helper: unexpected kind ${expected.kind}`);
    for (const word of expected.words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    await tapOrClick(page.locator('.english-check'), tap);
  }
  // The Next button is the daily dialog's chrome, not the island run's.
  await expect(page.locator('.daily-next')).toBeVisible();
}

test('unlocked island: at most 2 English items, answerable by tap', async ({ page }, testInfo) => {
  const tap = isTouch(testInfo);
  await boot(page, true);
  await openDaily(page, tap);
  await page.waitForFunction(() => '__daily' in window);
  const state = await dailyState(page);
  // Three English skills are learned; the Phase 6 cap keeps two.
  expect(state?.total).toBe(2);
  for (let i = 0; i < 2; i++) {
    const at = await dailyState(page);
    expect(at?.skillId?.startsWith('en-')).toBe(true);
    await expect(page.locator('.daily-badge')).toContainText('Tiếng Anh');
    await expect(page.locator('.english-widget')).toBeVisible();
    await answerEnglishRight(page, tap);
    await expect(page.locator('.english-gloss')).toBeVisible();
    await tapOrClick(page.locator('.daily-next'), tap);
    await waitDialogSettled(page);
  }
  await expect(page.locator('#dialog-content')).toContainText('Xong rồi!');
  // Both played skills recorded one more attempt under sk:en-*.
  await expect
    .poll(
      async () =>
        await page.evaluate(() => {
          const stats = window.__game?.snapshot()?.factStats ?? {};
          return Object.entries(stats).filter(
            ([k, s]) => k.startsWith('sk:en-') && (s?.attempts ?? 0) >= 2,
          ).length;
        }),
    )
    .toBe(2);
});

test('locked island: no English items are planned', async ({ page }, testInfo) => {
  const tap = isTouch(testInfo);
  await boot(page, false);
  await openDaily(page, tap);
  // Only English skills are learned, so the day is empty and the dialog shows
  // the empty-set copy; no run starts and no English widget ever mounts.
  await expect(page.locator('#dialog-content')).toContainText('sẽ mở sau khi bạn xong chặng 1');
  await expect(page.locator('.english-widget')).toHaveCount(0);
  expect(await page.evaluate(() => '__daily' in window)).toBe(false);
});

test('sticker book shows the English page', async ({ page }, testInfo) => {
  const tap = isTouch(testInfo);
  await boot(page, false);
  await page.evaluate(() => window.__game?.openStickerBook());
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  const tab = page.locator('[data-topic="english"]');
  await expect(tab).toBeVisible();
  if (tap) await tab.tap();
  else await tab.click();
  // 3B: the English page counts only the 52 playable skills (R219: 45 + 3 new topics;
  // 3A: + 2 trace skills; 3B: + 2 new-kind skills, now plannable since the
  // new-kind stage map filled).
  await expect(page.locator('.sticker-count')).toContainText('0/52');
});

test('leaving during the last dot demo records nothing (R246 (4))', async ({ page }, testInfo) => {
  const tap = isTouch(testInfo);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // Only one skill is learned, so the day plans exactly one item — the trace pad.
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-trace-lower': { box: 1 } }));
  await openDaily(page, tap);
  await page.waitForFunction(() => '__daily' in window);
  const state = await dailyState(page);
  expect(state?.total).toBe(1);
  expect(state?.skillId).toBe('en-trace-lower');
  const expected = await islandAnswer(page);
  expect(expected?.kind).toBe('trace-letter');
  await expect(page.locator('.trace-pad')).toBeVisible();
  // Tapping only opens after a hint (R246 (3)): ask twice, rung 2 demos.
  await tapOrClick(page.locator('.daily-hint'), tap);
  await tapOrClick(page.locator('.daily-hint'), tap);
  await page.waitForTimeout(1500);
  const count = await page.locator('[data-trace-dot]').count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    if (i + 1 === count) {
      // Chấm cuối: chạm rồi rời đi ngay — trong demo 900 ms, pad phải bị
      // hủy mà không hoàn thành chữ. Lần chạm rời phải ép trên mọi nền
      // tảng: chạm thường chờ nút ổn định, và trên worker CI tải nặng
      // chờ đó chạy quá 900 ms demo, demo đã hoàn thành chữ rồi mới rời
      // (tablet ở CI #146: dot tap 1368 ms, leave tap 1218 ms; desktop ở
      // CI #156 gặp đúng lỗi này, Next hiện ra). Trẻ thật chạm bất cứ lúc
      // nào; chạm ép giữ đúng tiền đề của test.
      // Nếu chấm cuối đã tắt (chữ xong từ trước) thì không chạm nữa — cứ
      // rời đi và để các kiểm tra dưới kết luận, thay vì chờ hết giờ.
      if (await page.locator(`[data-trace-dot="${i}"]`).isEnabled()) {
        await tapOrClick(page.locator(`[data-trace-dot="${i}"]`), tap);
      }
      if (tap) await page.locator('.daily-leave').tap({ force: true });
      else await page.locator('.daily-leave').click({ force: true });
      break;
    }
    // Chạm rơi vào lúc demo 900 ms còn chạy thì bị nuốt, nên chạm lại tới
    // khi nét xong. Demo chạy chậm hơn nhiều so với thời gian thực trên
    // worker tải nặng: lần chạm trước có thể hoàn thành nét SAU KHI cửa sổ
    // chờ hết — chấm tắt, chấm tiếp theo bật. Vì vậy không chạm mù: chỉ
    // chạm khi chấm còn bật (kiểu tapTraceDots dưới), giới hạn mỗi lần
    // chạm 5 s, và chờ chấm tiếp theo 8 s thay vì 3 s.
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      if (await page.locator(`[data-trace-dot="${i}"]`).isDisabled()) {
        done = true;
        break;
      }
      try {
        if (tap) await page.locator(`[data-trace-dot="${i}"]`).tap({ timeout: 5000 });
        else await page.locator(`[data-trace-dot="${i}"]`).click({ timeout: 5000 });
      } catch {
        // Chạm đua với nét vừa xong (chấm tắt giữa chừng) — kiểm tra dưới đây sẽ quyết định.
      }
      try {
        await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({ timeout: 8000 });
        done = true;
      } catch {
        // Bị nuốt (demo còn chạy) — chạm lại nếu chấm còn bật.
      }
    }
    expect(done).toBe(true);
  }
  // The demo would have finished the letter 0.9 s after the tap; leaving
  // must have stopped it. finish() must never have run: no coin pop, Next
  // still hidden, no "correct" feedback. The stat stays exactly as seeded
  // (seedFactStats fabricates one correct attempt so the skill counts as
  // learned) — the item recorded no outcome of its own.
  await page.waitForTimeout(1200);
  await expect(page.locator('.reward-pop')).toHaveCount(0);
  const nextHidden = await page.evaluate(
    () => (document.querySelector('.daily-next') as HTMLButtonElement | null)?.hidden,
  );
  expect(nextHidden).toBe(true);
  const feedback = await page.evaluate(
    () => document.querySelector('.feedback')?.textContent ?? '',
  );
  expect(feedback).not.toContain('Đúng rồi');
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  const stat = await page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-trace-lower']);
  expect(stat).toEqual(expect.objectContaining({ attempts: 1, correct: 1, box: 1 }));
  expect(errors).toEqual([]);
});

// R289: the daily trace tiers — first try pays +5 E coins, one failed drag
// pays +2, a demo-assisted finish pays nothing. The day plans exactly one
// item (only sk:en-trace-lower is learned), so the letter is the whole run.

async function openDailyTrace(page: Page, tap: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-trace-lower': { box: 1 } }));
  await openDaily(page, tap);
  await page.waitForFunction(() => '__daily' in window);
  const state = await dailyState(page);
  expect(state?.total).toBe(1);
  expect(state?.skillId).toBe('en-trace-lower');
  const expected = await islandAnswer(page);
  expect(expected?.kind).toBe('trace-letter');
  await expect(page.locator('.trace-pad')).toBeVisible();
  // R289: the reward pop lives only 1.2 s, and the observation chain after a
  // drag (mouse.up → visibility check → evaluate) takes longer than that on
  // this machine — a toHaveText on the pop itself can never catch it. So the
  // pop's creation is recorded here with a MutationObserver, and the tests
  // below assert on the log instead: the text it was created with, or that
  // no pop was ever created.
  await page.evaluate(() => {
    (window as unknown as { __popLog: string[] }).__popLog = [];
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        for (const n of m.addedNodes) {
          if ((n as Element).classList?.contains('reward-pop')) {
            (window as unknown as { __popLog: string[] }).__popLog.push(
              (n as Element).textContent ?? '',
            );
          }
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  });
}

/** Waits until a pop with the given text was created (see openDailyTrace). */
async function expectPop(page: Page, text: string): Promise<void> {
  try {
    await page.waitForFunction(
      (t) => ((window as unknown as { __popLog?: string[] }).__popLog ?? []).includes(t),
      text,
      { timeout: 10000 },
    );
  } catch {
    const log = await page.evaluate(
      () => (window as unknown as { __popLog?: string[] }).__popLog ?? [],
    );
    console.log(`expected pop ${JSON.stringify(text)} but the pop log was ${JSON.stringify(log)}`);
    throw new Error(`no pop ${JSON.stringify(text)} created; pop log: ${JSON.stringify(log)}`);
  }
}

/** Asserts no pop was ever created (see openDailyTrace). */
async function expectNoPop(page: Page): Promise<void> {
  await page.waitForTimeout(300);
  const log = await page.evaluate(
    () => (window as unknown as { __popLog?: string[] }).__popLog ?? [],
  );
  expect(log).toEqual([]);
}

/** Completes the trace letter by dragging each stroke along its path — the
 * way a child does it on a first try. Tapping the dots cannot finish a fresh
 * letter: the tap path opens only after a miss or a hint (R246 (3)). */
async function dragTraceLetter(page: Page): Promise<void> {
  const expected = await islandAnswer(page);
  const letter = (expected as { letter: string } | null)?.letter;
  if (!letter) throw new Error('no trace letter on screen');
  const glyph: TraceGlyph | undefined =
    letter === letter.toLowerCase() ? TRACE_GLYPHS_LOWER[letter] : TRACE_GLYPHS_UPPER[letter];
  if (!glyph) throw new Error(`no trace glyph for ${letter}`);
  for (let i = 0; i < glyph.strokes.length; i++) {
    await dragStroke(page, glyph.strokes[i]?.d as string);
    if (i + 1 < glyph.strokes.length) {
      await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({ timeout: 5000 });
    }
  }
  await expect(page.locator('.daily-next')).toBeVisible({ timeout: 5000 });
}

async function dragStroke(page: Page, d: string): Promise<void> {
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const box = await page.locator('.trace-pad__svg').boundingBox();
  if (!box) throw new Error('no trace svg box');
  const pts = sampleTraceStroke(d);
  const dense: { x: number; y: number }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] as { x: number; y: number };
    const b = pts[i + 1] as { x: number; y: number };
    for (let s = 0; s < 4; s++) {
      dense.push({ x: a.x + ((b.x - a.x) * s) / 4, y: a.y + ((b.y - a.y) * s) / 4 });
    }
  }
  dense.push(pts[pts.length - 1] as { x: number; y: number });
  const toPage = (p: { x: number; y: number }) => ({
    x: box.x + (p.x / 100) * box.width,
    y: box.y + (p.y / 100) * box.height,
  });
  const first = toPage(dense[0] as { x: number; y: number });
  await page.mouse.move(first.x, first.y);
  await page.mouse.down();
  for (const p of dense.slice(1)) {
    const q = toPage(p);
    await page.mouse.move(q.x, q.y);
  }
  await page.mouse.up();
}

/** Completes the trace letter by tapping its dots in order. The dot is
 * waited on BEFORE the click: a click on a disabled dot waits forever (the
 * test timeout), while the demo animations stretch well past their 900 ms
 * under load, so the waits here are generous. A tap that lands while a demo
 * still plays is ignored, so tap again until the stroke completes. */
async function tapTraceDots(page: Page, tap: boolean): Promise<void> {
  const count = await page.locator('[data-trace-dot]').count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      await expect(page.locator(`[data-trace-dot="${i}"]`)).toBeEnabled({ timeout: 15000 });
      await tapOrClick(page.locator(`[data-trace-dot="${i}"]`), tap);
      try {
        if (i + 1 < count) {
          await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({ timeout: 8000 });
        } else {
          await expect(page.locator('.daily-next')).toBeVisible({ timeout: 8000 });
        }
        done = true;
      } catch {
        // Swallowed (demo still playing) — tap again.
      }
    }
    expect(done).toBe(true);
  }
}

/** One failed drag: press in the pad corner farthest from every stroke-start
 * dot, far from any stroke start, so the checker hints 'start' — exactly one
 * miss for the drag. (A fixed corner can land on a dot: the press then starts
 * on the stroke and counts no miss.) */
async function dragOneMiss(page: Page): Promise<void> {
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const box = await page.locator('.trace-pad__svg').boundingBox();
  if (!box) throw new Error('no trace svg box');
  const dots = await page.locator('[data-trace-dot]').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }),
  );
  const corners = [
    { x: box.x + 4, y: box.y + 4 },
    { x: box.x + box.width - 4, y: box.y + 4 },
    { x: box.x + 4, y: box.y + box.height - 4 },
    { x: box.x + box.width - 4, y: box.y + box.height - 4 },
  ];
  const farthest = corners.reduce((best, c) => {
    const d = Math.min(...dots.map((p) => Math.hypot(p.x - c.x, p.y - c.y)));
    const bd = Math.min(...dots.map((p) => Math.hypot(p.x - best.x, p.y - best.y)));
    return d > bd ? c : best;
  });
  await page.mouse.move(farthest.x, farthest.y);
  await page.mouse.down();
  await page.mouse.move(farthest.x + 12, farthest.y + 12);
  await page.mouse.up();
}

test('daily trace: a first-try letter pays +5 xu tiếng Anh (R289)', async ({ page }, testInfo) => {
  const tap = isTouch(testInfo);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openDailyTrace(page, tap);
  await dragTraceLetter(page);
  await expectPop(page, '+5 xu tiếng Anh');
  await tapOrClick(page.locator('.daily-next'), tap);
  await expect(page.locator('#dialog-content')).toContainText('Hôm nay bạn được +5 xu tiếng Anh.');
  expect(errors).toEqual([]);
});

test('daily trace: one failed drag then a finish pays +2 xu tiếng Anh (R289)', async ({
  page,
}, testInfo) => {
  const tap = isTouch(testInfo);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openDailyTrace(page, tap);
  await dragOneMiss(page);
  // Drag the letter to finish it: tapping would replay the demo for every
  // stroke (tapDot calls onHintUsed), so a tap finish is demo-assisted and
  // pays nothing — the +2 tier needs a drag finish after the one miss.
  await dragTraceLetter(page);
  await expectPop(page, '+2 xu tiếng Anh');
  await tapOrClick(page.locator('.daily-next'), tap);
  await expect(page.locator('#dialog-content')).toContainText('Hôm nay bạn được +2 xu tiếng Anh.');
  expect(errors).toEqual([]);
});

test('daily trace: a demo-assisted finish pays no E coins (R289)', async ({ page }, testInfo) => {
  const tap = isTouch(testInfo);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openDailyTrace(page, tap);
  // Gợi ý twice: rung 1 only encourages, rung 2 plays the demo (R246 (3)).
  await tapOrClick(page.locator('.daily-hint'), tap);
  await tapOrClick(page.locator('.daily-hint'), tap);
  await page.waitForTimeout(1500);
  await tapTraceDots(page, tap);
  await expectNoPop(page);
  await tapOrClick(page.locator('.daily-next'), tap);
  await expect(page.locator('#dialog-content')).not.toContainText('xu tiếng Anh');
  expect(errors).toEqual([]);
});
