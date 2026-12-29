// Lesson mode (phase 06): the "Ôn theo bài" picker — 81 lessons in 16 topics, stars 1-3,
// "Học tiếp" points at the first unfinished lesson, a 10-item run through the extracted
// daily run loop, coins +5 per correct answer, no streak/daily-finish reward. Entry is the
// HUD button by tap, plus the VLM dialog entry. All 81 lessons are playable since
// phase 21 (B7 reviews).
// Lesson mode is open from day one (no field stage 1 needed) and introduces untaught
// skills (unlike daily), so the spec seeds no facts.
import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { solveSetClock } from './lesson-walkthrough-helpers';
import { readTableQuestionAnswer } from './table-question-parser';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'build-syllable'; initial: string; rhyme: string; tone: string }
  | { kind: 'order'; tiles: string[]; answer: number[] }
  | { kind: 'match'; left: string[]; right: string[]; pairs: number[] };

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function boot(page: Page): Promise<void> {
  await page.goto('/');
  // The world build + store open can take over 30 s under parallel load on this VM; the
  // shared waitForStoreBoot helper only allows 30 s, so this spec waits longer here.
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function openPicker(page: Page, touch: boolean): Promise<void> {
  const button = page.locator('#open-lesson');
  await expect(button).toBeVisible();
  if (touch) await button.tap();
  else await button.click();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
}

const blur = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

async function press(page: Page, target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else {
    await target.focus();
    await page.keyboard.press('Enter');
  }
}

async function typeNumber(page: Page, pad: Locator, value: number, touch: boolean) {
  if (touch) {
    for (const digit of String(value))
      await pad.getByRole('button', { name: digit, exact: true }).tap();
    await pad.getByRole('button', { name: 'Xong' }).tap();
  } else {
    await blur(page);
    await page.keyboard.type(String(value));
    await page.keyboard.press('Enter');
  }
}

async function solveQuizItem(page: Page, touch: boolean): Promise<void> {
  const content = page.locator('#dialog-content');
  // The shown form decides the answer (R188) — parsed by the shared helper.
  const answer = await readTableQuestionAnswer(content);
  const answers = content.locator('.answers .answer');
  const values = await answers.evaluateAll((els) =>
    els.map((el) => Number((el as HTMLElement).dataset.value)),
  );
  const index = values.indexOf(answer);
  if (index === -1) throw new Error(`answer ${answer} not among ${values}`);
  if (touch) await answers.nth(index).tap();
  else await answers.nth(index).click();
  await expect(content.locator('#feedback')).toHaveClass(/success/);
}

async function solveSkillItem(page: Page, touch: boolean): Promise<void> {
  const hook = await page.evaluate(() => {
    const h = window.__lesson;
    return h ? { steps: h.steps() as PlannedStep[] | null } : null;
  });
  if (!hook?.steps) throw new Error('lesson skill hook missing');
  const panel = page.locator('#dialog-content');
  const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  if (coarse) await expect(panel).not.toContainText(/phím|Enter|nhấn [A-Z]\b/);
  const hint = panel.locator('.daily-hint');
  if (touch) await hint.tap();
  else await hint.click();
  await expect(panel.locator('.daily-hint-area')).toBeVisible();
  for (const [i, step] of hook.steps.entries()) {
    const row = panel.locator('.daily-steps .kit-step').nth(i);
    if (step.kind === 'number') await typeNumber(page, row.locator('.kit-pad'), step.answer, touch);
    else if (step.kind === 'choice')
      await press(
        page,
        row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }),
        touch,
      );
    else if (step.kind === 'verdict')
      await press(page, row.locator(`[data-verdict="${step.answer}"]`), touch);
    else if (step.kind === 'set-clock') await solveSetClock(page, row, step, touch);
    else if (step.kind === 'order') {
      for (const ti of step.answer)
        await press(
          page,
          row
            .locator('.kit-order__bank')
            .getByRole('button', { name: step.tiles[ti], exact: true }),
          touch,
        );
      await press(page, row.locator('.kit-order__done'), touch);
    } else if (step.kind === 'match') {
      // Tap each left tile, then its paired right tile (the hook's `pairs`
      // map left index to right index), then "Xong" (step-kit pattern).
      const left = (label: string) =>
        row.locator('.kit-match__column').first().getByRole('button', { name: label, exact: true });
      const right = (label: string) =>
        row.locator('.kit-match__column').nth(1).getByRole('button', { name: label, exact: true });
      for (let li = 0; li < step.left.length; li++) {
        await press(page, left(step.left[li] as string), touch);
        await press(page, right(step.right[step.pairs[li] as number] as string), touch);
      }
      await press(page, row.locator('.kit-match__done'), touch);
    } else if (step.kind === 'build-syllable') {
      for (const value of [step.initial, step.rhyme, step.tone])
        await press(page, row.locator(`.viet1-build-card[data-value="${value}"]`), touch);
      await press(page, row.locator('.viet1-build-check'), touch);
    } else {
      for (const id of step.ids) await press(page, row.locator(`[data-choice="${id}"]`), touch);
      await press(page, row.locator('.kit-multi__done'), touch);
    }
    await expect(row).toHaveClass(/kit-step--done/);
  }
  await expect(panel.locator('.feedback')).toHaveClass(/success/);
}

/** Plays one whole lesson run and leaves the finish screen showing. */
async function playLessonRun(
  page: Page,
  touch: boolean,
  onItem?: (skillId: string | undefined) => void,
  onForm?: (form: string) => void,
): Promise<number> {
  let items = 0;
  for (;;) {
    const state = await page.evaluate(() => window.__lesson?.state() ?? null);
    if (!state) throw new Error('lesson hook missing');
    if (state.index >= state.total) break;
    onItem?.(state.skillId);
    items += 1;
    if (state.kind === 'quiz') {
      if (onForm) onForm(await formOfQuizItem(page));
      await solveQuizItem(page, touch);
    } else await solveSkillItem(page, touch);
    const nextQuiz = page.locator('#dialog-content #next-question');
    const nextSkill = page.locator('#dialog-content .daily-next');
    if (await nextQuiz.isVisible()) {
      if (touch) await nextQuiz.tap();
      else await nextQuiz.click();
    } else if (await nextSkill.isVisible()) {
      if (touch) await nextSkill.tap();
      else await nextSkill.click();
    } else throw new Error('no next button after solving an item');
  }
  return items;
}

// Hotfix P0 (22/11): the profile id is pinned (crypto.randomUUID stubbed) so a fresh
// run is deterministic (the profile id is the only seed input a fresh run has).
// Without the pin, the seed varies per run and a 4-digit answer only shows up by
// luck (that is how it slipped past #51's green CI and only failed on #52's
// tablet-landscape shard). The pin's old B2 claim ("700 + 300" = 1000 in run 1)
// died when skills were added: the 13-skill B2 chain's first >= 1000 number step
// lands in replay 8 (verified offline 28/11 with lessonSeed + planLessonRun +
// skillPlan; the 12-skill chain's first one landed in run 24). The 4-digit-answer
// tests therefore live on B54, whose five skills all play in run 1 and whose
// add-4digit answers are always >= 2000 by construction.
const PINNED_PROFILE_UUID = '00000000-0000-4000-8000-000000000005';

/** Crypto.prototype with the pinned-UUID override state (see pinProfileUuid). */
type PinnedCryptoPrototype = Crypto & {
  __pinnedUuid?: string;
};

async function pinProfileUuid(page: Page): Promise<void> {
  await page.addInitScript((uuid: string) => {
    const proto = Crypto.prototype as unknown as PinnedCryptoPrototype;
    // Keep the real generator: the pinned value is only for the profile id
    // created at boot, so it is given once. The grade-1 child's profile, made
    // right after it, needs an id of its own (one id would merge the two
    // children), and session batches use newId() too: the store dedupes by
    // batchId, so a repeated id would drop every replay as an "already
    // committed" retry.
    const orig = Crypto.prototype.randomUUID as (this: Crypto) => string;
    proto.__pinnedUuid = uuid;
    Object.defineProperty(Crypto.prototype, 'randomUUID', {
      value: function (this: Crypto) {
        const p = Crypto.prototype as unknown as PinnedCryptoPrototype;
        const id = p.__pinnedUuid ?? orig.call(this);
        delete p.__pinnedUuid;
        return id;
      },
      configurable: true,
    });
  }, PINNED_PROFILE_UUID);
}

/** Restores real randomUUIDs once boot has created the pinned profile. */
async function unpinProfileUuid(page: Page): Promise<void> {
  await page.evaluate(() => {
    const proto = Crypto.prototype as unknown as PinnedCryptoPrototype;
    delete proto.__pinnedUuid;
  });
}

/** Like playLessonRun, but also reports whether a number step with a ≥ 1000 answer was solved. */
async function playLessonRunTracked(
  page: Page,
  touch: boolean,
): Promise<{ items: number; sawThousand: boolean }> {
  let items = 0;
  let sawThousand = false;
  for (;;) {
    const state = await page.evaluate(() => window.__lesson?.state() ?? null);
    if (!state) throw new Error('lesson hook missing');
    if (state.index >= state.total) break;
    items += 1;
    if (state.kind === 'quiz') await solveQuizItem(page, touch);
    else {
      const steps = await page.evaluate(() => {
        const h = window.__lesson;
        return h ? (h.steps() as PlannedStep[] | null) : null;
      });
      if (steps?.some((s) => s.kind === 'number' && s.answer >= 1000)) sawThousand = true;
      await solveSkillItem(page, touch);
    }
    const nextQuiz = page.locator('#dialog-content #next-question');
    const nextSkill = page.locator('#dialog-content .daily-next');
    if (await nextQuiz.isVisible()) {
      if (touch) await nextQuiz.tap();
      else await nextQuiz.click();
    } else if (await nextSkill.isVisible()) {
      if (touch) await nextSkill.tap();
      else await nextSkill.click();
    } else throw new Error('no next button after solving an item');
  }
  return { items, sawThousand };
}

async function openTopic(page: Page, topic: number, touch: boolean): Promise<void> {
  const summary = page.locator(`details.lesson-topic[data-topic="${topic}"] summary`);
  const details = page.locator(`details.lesson-topic[data-topic="${topic}"]`);
  if (!(await details.evaluate((el) => (el as HTMLDetailsElement).open))) {
    if (touch) await summary.tap();
    else await summary.click();
    await expect(details).toHaveAttribute('open', '');
  }
}

async function pickLesson(page: Page, n: number, touch: boolean): Promise<void> {
  const row = page.locator(`button.lesson-row[data-lesson="${n}"]`);
  await expect(row).toBeVisible();
  if (touch) await row.tap();
  else await row.click();
}

async function openMilo(page: Page, touch: boolean): Promise<void> {
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Nói chuyện với VLM');
  if (touch) await interact.tap();
  else await interact.click();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#dialog-content')).toContainText('Chào bạn, mình là VLM!');
}

const coins = (page: Page) => page.locator('#coins');

test('HUD button: at least 44 px, inside the HUD, right after the daily button, never over the movement controls', async ({
  page,
}, info) => {
  await boot(page);
  const button = page.locator('#hud #open-lesson');
  await expect(button).toBeVisible();
  await expect(button).toContainText('Ôn theo bài');
  expect(
    await page.evaluate(() => document.getElementById('open-daily')?.nextElementSibling?.id ?? ''),
    'lesson button sits right after the daily button',
  ).toBe('open-lesson');
  const box = await button.boundingBox();
  if (!box) throw new Error('lesson button has no box');
  expect(box.height, 'button height').toBeGreaterThanOrEqual(44);
  expect(box.width, 'button width').toBeGreaterThanOrEqual(44);
  for (const id of ['#joystick', '#interact', '#jump']) {
    const other = await page.locator(id).boundingBox();
    if (!other) continue;
    const overlap =
      box.x < other.x + other.width &&
      box.x + box.width > other.x &&
      box.y < other.y + other.height &&
      box.y + box.height > other.y;
    expect(overlap, `lesson button overlaps ${id}`).toBe(false);
    expect(box.y + box.height, `lesson button sits above ${id}`).toBeLessThanOrEqual(other.y);
  }
  await page.screenshot({ path: info.outputPath(`hud-${info.project.name}.png`) });
});

test('picker: 81 lessons in 16 topics, "Học tiếp" points at B1, all lessons playable', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await expect(page.locator('#lesson-continue')).toContainText('Học tiếp: Bài 1');
  await expect(page.locator('details.lesson-topic')).toHaveCount(16);
  await expect(page.locator('button.lesson-row')).toHaveCount(81);
  // Topic 1 (B1's topic) is open; B1 and B2 are playable at 0 stars.
  await expect(page.locator('details.lesson-topic[data-topic="1"]')).toHaveAttribute('open', '');
  const b1 = page.locator('button.lesson-row[data-lesson="1"]');
  await expect(b1).toBeEnabled();
  await expect(b1.locator('.lesson-row__stars')).toHaveAttribute('data-stars', '0');
  const b2 = page.locator('button.lesson-row[data-lesson="2"]');
  await expect(b2).toBeEnabled();
  await expect(b2).toContainText('Cộng, trừ trong phạm vi 1 000');
  // B7 reviews now (phase 21 + boost 1B): twelve geometry/measurement skills, playable.
  const b7 = page.locator('button.lesson-row[data-lesson="7"]');
  await expect(b7).toBeEnabled();
  await expect(b7).toContainText('Ôn tập hình học và đo lường');
  // No lesson is "Sắp có" any more: all 81 rows are enabled.
  await expect(page.locator('button.lesson-row:disabled')).toHaveCount(0);
  // Topic 4 opens on tap; B25 is playable there.
  await openTopic(page, 4, touch);
  const b25 = page.locator('button.lesson-row[data-lesson="25"]');
  await expect(b25).toBeVisible();
  await expect(b25).toBeEnabled();
  await expect(b25).toContainText('Phép chia hết, phép chia có dư');
  await page.screenshot({ path: info.outputPath(`picker-${info.project.name}.png`) });
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('VLM entry: the Milo dialog opens the picker by tap', async ({ page }, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openMilo(page, touch);
  const button = page.locator('#dialog-content #lesson-guide-button');
  await expect(button).toBeVisible();
  const box = await button.boundingBox();
  if (!box) throw new Error('lesson guide button has no box');
  expect(box.height, 'guide button height').toBeGreaterThanOrEqual(44);
  if (touch) await button.tap();
  else await button.click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await expect(page.locator('#lesson-continue')).toContainText('Học tiếp: Bài 1');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B2: replays cover all 13 skills, stars show once covered, coins in store, picker stars update', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  // Up to 40 items × 2 taps: under SwiftShader the dialog's backdrop blur holds the world near
  // 1 frame/s, so Playwright's stability check alone costs seconds per click (same
  // reason daily-practice sets a long budget for its multi-run test). Desktop needs
  // ~4.3 min; tablets run ~3× slower here and the 12-min default cuts the test off
  // mid-run-4, so the budget is 20 minutes.
  test.setTimeout(SLOW_TEST_MS * 5);
  // The pinned profile makes the replay sequence deterministic: B2 is a
  // 'skills' lesson (not 'mix'), so each run shuffles the 13 skills and plays
  // 10 — a replay does NOT prefer the unseen ones. The seed chain (profile +
  // total attempts) covers all 13 within a few replays (lessonSeed +
  // planLessonRun; the slow regime — answers over 8 s, so the
  // Leitner box never advances mid-run — is what the pinned chain assumes).
  // The assert is ≤ so a planner change that covers faster does not break it
  // (R105) — the loop's own cap of 8 is the hard bound.
  await pinProfileUuid(page);
  await boot(page);
  await unpinProfileUuid(page);
  await openPicker(page, touch);
  await pickLesson(page, 2, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 2 · Cộng, trừ trong phạm vi 1 000 · Câu 1/10',
  );
  const played: (string | undefined)[] = [];
  // B2 has thirteen skills since boost 3A (six legacy + five 1A formats +
  // column-calc + match), so one 10-item run cannot earn the first star: it needs every
  // skill attempted. Replay until all 13 have been played, then the star lands.
  let runs = 0;
  for (;;) {
    expect(await playLessonRun(page, touch, (id) => played.push(id))).toBe(10);
    runs++;
    if (new Set(played).size >= 13) break;
    if (runs >= 8) throw new Error('B2 did not cover all 13 skills in 8 runs');
    const replay = page.locator('#lesson-replay');
    if (touch) await replay.tap();
    else await replay.click();
    await expect(page.locator('#dialog-content')).toContainText(
      'Bài 2 · Cộng, trừ trong phạm vi 1 000 · Câu 1/10',
    );
  }
  expect(runs, 'pinned profile covers B2 in at most 4 replays').toBeLessThanOrEqual(4);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 2!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+20 xu');
  // Coins follow the run count, they are not a fixed total: the day's first
  // all-correct 10-item run pays 10 × 5 = 50 xu and every same-day replay of the
  // lesson pays half, 10 × 2 = 20 xu (13 skills never fit one run, so the star
  // lands on a replay). A planner change that covers faster still passes, a
  // lost award still fails (derived, not loosened).
  await expect(coins(page)).toHaveText(String(50 + (runs - 1) * 20));
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const key of skillsOfLesson(2))
    expect(snap?.factStats[key]?.attempts ?? 0, key).toBeGreaterThanOrEqual(1);
  expect(new Set(played).size, 'all runs together play all 13 skills').toBe(13);
  // Back to the picker: B2 now shows 1 star.
  const back = page.locator('#lesson-back');
  if (touch) await back.tap();
  else await back.click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await expect(
    page.locator('button.lesson-row[data-lesson="2"] .lesson-row__stars'),
  ).toHaveAttribute('data-stars', '1');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B7: one 10-item run covers all 9 skills and earns the star, coins in store, picker stars update', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await pickLesson(page, 7, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 7 · Ôn tập hình học và đo lường · Câu 1/10',
  );
  const played: (string | undefined)[] = [];
  // B7 has ten skills: three geometry + ruler-read + polyline + collinear, the grade-2
  // clock/calendar reading (hour/half-hour, morning/afternoon, weekday) and the kilogram
  // scale. One 10-item run plays every skill once (one round-robin pass), so the first run
  // attempts them all and earns the first star.
  expect(await playLessonRun(page, touch, (id) => played.push(id))).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 7!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const key of skillsOfLesson(7))
    expect(snap?.factStats[key]?.attempts ?? 0, key).toBeGreaterThanOrEqual(1);
  expect(new Set(played).size, 'the run plays all 10 skills').toBe(10);
  // Back to the picker: B7 now shows 1 star.
  const back = page.locator('#lesson-back');
  if (touch) await back.tap();
  else await back.click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await expect(
    page.locator('button.lesson-row[data-lesson="7"] .lesson-row__stars'),
  ).toHaveAttribute('data-stars', '1');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B7: the polyline item draws its path and is solved by tap (Math P10)', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await pinProfileUuid(page);
  await boot(page);
  await unpinProfileUuid(page);
  // Every other B7 skill is seeded at box 5, so the run leads with the two
  // unseen Math P10 skills and always plays the polyline; a fresh polyline
  // (box 1) shows its T1 form: lengths in the text, the path drawn bare.
  const others = skillsOfLesson(7).filter(
    (k) => k !== 'sk:geo-polyline-length' && k !== 'sk:geo-collinear',
  );
  const seeded = Object.fromEntries(others.map((k) => [k, { box: 5, attempts: 5, correct: 5 }]));
  await page.evaluate((st) => window.__game?.seedFactStats(st), seeded);
  await openPicker(page, touch);
  await pickLesson(page, 7, touch);
  await expect(page.locator('#dialog-content')).toContainText('Bài 7 ·');
  let sawPolyline = 0;
  for (;;) {
    const state = await page.evaluate(() => window.__lesson?.state() ?? null);
    if (!state) throw new Error('lesson hook missing');
    if (state.index >= state.total) break;
    if (state.skillId === 'geo-polyline-length') {
      sawPolyline += 1;
      const scene = page.locator('#dialog-content .daily-scene svg.dialog-scene');
      await expect(scene).toHaveAttribute('data-paths', '1');
      await expect(page.locator('#dialog-content')).toContainText('Đường gấp khúc');
      const sides = await scene.locator('line.ds-line').count();
      expect(sides).toBeGreaterThanOrEqual(2);
      await expect(scene.locator('circle.ds-point')).toHaveCount(sides + 1);
      const box = await scene.boundingBox();
      const vw = page.viewportSize()?.width ?? 0;
      expect(box && box.x >= 0 && box.x + box.width <= vw, 'scene fits the screen').toBe(true);
    }
    await solveSkillItem(page, touch);
    const next = page.locator('#dialog-content .daily-next');
    if (touch) await next.tap();
    else await next.click();
  }
  expect(sawPolyline).toBeGreaterThanOrEqual(1);
  await expect(page.locator('#dialog-content')).toContainText('Xong bài 7!');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

/** Which Math P11 picture the item on screen shows, after checking it fits the screen. */
async function p11SceneKind(page: Page): Promise<'round' | 'lettered' | 'square' | null> {
  const scene = page.locator('#dialog-content .daily-scene svg.dialog-scene');
  if ((await scene.count()) === 0) return null;
  const box = await scene.boundingBox();
  const vw = page.viewportSize()?.width ?? 0;
  expect(box && box.x >= 0 && box.x + box.width <= vw, 'scene fits the screen').toBe(true);
  if ((await scene.locator('ellipse.ds-solid-top').count()) > 0) {
    await expect(scene.locator('path.ds-solid-equator')).toHaveCount(2);
    return 'round';
  }
  if ((await scene.getAttribute('aria-label')) === 'Hình có các điểm') {
    const dots = await scene.locator('circle.ds-point').count();
    await expect(scene.locator('text')).toHaveCount(dots);
    return 'lettered';
  }
  if ((await scene.locator('rect.ds-shape').count()) === 1) {
    for (const l of ['A', 'B', 'C', 'D'])
      await expect(scene.locator('text', { hasText: new RegExp(`^${l}$`) })).toHaveCount(1);
    return 'square';
  }
  return null;
}

test('run B22: round solids, a lettered figure and a circle in a square, solved by tap (Math P11)', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await pinProfileUuid(page);
  await boot(page);
  await unpinProfileUuid(page);
  // B22 mixes B16-B21. Every skill but the three Math P11 ones sits at box 5, so the runs
  // lead with them; geo-radius-diameter at box 3 plays tier 2, where the circle in a
  // square can show. The pinned profile makes every run's seed fixed.
  const targets = ['sk:geo-solid-identify', 'sk:geo-shape-classify', 'sk:geo-radius-diameter'];
  const seeded: Record<string, { box: number; attempts: number; correct: number }> =
    Object.fromEntries(
      skillsOfLesson(22)
        .filter((k) => !targets.includes(k))
        .map((k) => [k, { box: 5, attempts: 5, correct: 5 }]),
    );
  seeded['sk:geo-radius-diameter'] = { box: 3, attempts: 3, correct: 3 };
  await page.evaluate((st) => window.__game?.seedFactStats(st), seeded);
  await openPicker(page, touch);
  await openTopic(page, 3, touch);
  await pickLesson(page, 22, touch);
  const seen = new Set<string>();
  for (let run = 0; seen.size < 3; run++) {
    if (run >= 6) throw new Error(`B22 showed only ${[...seen].join(', ')} in 6 runs`);
    if (run > 0) {
      const replay = page.locator('#lesson-replay');
      if (touch) await replay.tap();
      else await replay.click();
    }
    await expect(page.locator('#dialog-content')).toContainText('Bài 22 ·');
    for (;;) {
      const state = await page.evaluate(() => window.__lesson?.state() ?? null);
      if (!state) throw new Error('lesson hook missing');
      if (state.index >= state.total) break;
      if (state.kind === 'skill') {
        const kind = await p11SceneKind(page);
        if (kind) seen.add(kind);
        await solveSkillItem(page, touch);
      } else await solveQuizItem(page, touch);
      const nextQuiz = page.locator('#dialog-content #next-question');
      const next = (await nextQuiz.isVisible())
        ? nextQuiz
        : page.locator('#dialog-content .daily-next');
      if (touch) await next.tap();
      else await next.click();
    }
    await expect(page.locator('#dialog-content')).toContainText('Xong bài 22!');
  }
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('B54 four-digit answer: run 1 has a 4-digit answer and typing it completes the step', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  test.setTimeout(SLOW_TEST_MS * 5);
  await pinProfileUuid(page);
  await boot(page);
  await unpinProfileUuid(page);
  await openPicker(page, touch);
  await openTopic(page, 10, touch);
  await pickLesson(page, 54, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 54 · Phép cộng trong phạm vi 10 000 · Câu 1/10',
  );
  // B54 has only four skills, so run 1 plays all of them — and add-4digit
  // always answers >= 2000 by construction (add-sub-10000-wp can top 1000
  // too). Verified offline with lessonSeed + planLessonRun + skillPlan: run 1
  // is [find-error, 10000-wp, missing-digit, add-4digit] in both box regimes.
  // The replay loop below is a safety net, not luck: the premise holds by
  // construction, and the run assert is ≤ (R105).
  let sawThousand = false;
  let runs = 0;
  for (let r = 0; r < 6 && !sawThousand; r++) {
    const { items, sawThousand: saw } = await playLessonRunTracked(page, touch);
    expect(items).toBe(10);
    sawThousand = saw;
    runs++;
    if (!sawThousand) {
      const replay = page.locator('#lesson-replay');
      if (touch) await replay.tap();
      else await replay.click();
      await expect(page.locator('#dialog-content')).toContainText(
        'Bài 54 · Phép cộng trong phạm vi 10 000 · Câu 1/10',
      );
    }
  }
  expect(sawThousand, 'a B54 run contains a 4-digit answer step').toBe(true);
  expect(runs, 'pinned profile finds the 4-digit answer in run 1').toBeLessThanOrEqual(1);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 54!');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('B54 pad fits six digits: typing 100000 shows all six, keys stay ≥ 44 px, no overflow', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  test.setTimeout(SLOW_TEST_MS * 5);
  await pinProfileUuid(page);
  await boot(page);
  await unpinProfileUuid(page);
  await openPicker(page, touch);
  await openTopic(page, 10, touch);
  await pickLesson(page, 54, touch);
  // Run 1 plays all four B54 skills, so a 4-digit number step is in run 1
  // (add-4digit always answers >= 2000; verified offline). Check the pad on
  // that step: type six digits without submitting, then clear and answer it
  // with its own four-digit answer. The replay loop is a safety net only.
  let runs = 0;
  for (;;) {
    const state = await page.evaluate(() => window.__lesson?.state() ?? null);
    if (!state) throw new Error('lesson hook missing');
    if (state.index >= state.total) {
      runs++;
      if (runs >= 6) throw new Error('4-digit-answer item not found in B54 run');
      const replay = page.locator('#lesson-replay');
      if (touch) await replay.tap();
      else await replay.click();
      await expect(page.locator('#dialog-content')).toContainText(
        'Bài 54 · Phép cộng trong phạm vi 10 000 · Câu 1/10',
      );
      continue;
    }
    if (state.kind === 'quiz') await solveQuizItem(page, touch);
    else {
      const steps = await page.evaluate(() => {
        const h = window.__lesson;
        return h ? (h.steps() as PlannedStep[] | null) : null;
      });
      const bigIndex = steps?.findIndex((s) => s.kind === 'number' && s.answer >= 1000) ?? -1;
      if (bigIndex >= 0) {
        const bigStep = steps?.[bigIndex];
        if (!bigStep || bigStep.kind !== 'number')
          throw new Error('4-digit step vanished between reads');
        const panel = page.locator('#dialog-content');
        const row = panel.locator('.daily-steps .kit-step').nth(bigIndex);
        const pad = row.locator('.kit-pad');
        await expect(pad).toBeVisible();
        // Type six digits without submitting: the display must show all six.
        if (touch) {
          for (const digit of '100000')
            await pad.getByRole('button', { name: digit, exact: true }).tap();
        } else {
          await blur(page);
          await page.keyboard.type('100000');
        }
        await expect(pad.locator('.kit-pad__display')).toHaveText('100000');
        // The pad stays inside the dialog and its keys stay tappable (≥ 44 px).
        const padBox = await pad.boundingBox();
        const dialogBox = await panel.boundingBox();
        if (!padBox || !dialogBox) throw new Error('pad/dialog have no box');
        expect(padBox.x, 'pad inside dialog (left)').toBeGreaterThanOrEqual(dialogBox.x - 1);
        expect(padBox.x + padBox.width, 'pad inside dialog (right)').toBeLessThanOrEqual(
          dialogBox.x + dialogBox.width + 1,
        );
        const keys = pad.locator('.kit-pad__key');
        expect(await keys.count()).toBe(12);
        for (let i = 0; i < 12; i++) {
          const keyBox = await keys.nth(i).boundingBox();
          if (!keyBox) throw new Error('pad key has no box');
          expect(keyBox.width, `pad key ${i} width`).toBeGreaterThanOrEqual(44);
          expect(keyBox.height, `pad key ${i} height`).toBeGreaterThanOrEqual(44);
        }
        // Clear the six digits, then answer the step correctly with its own
        // four-digit answer.
        if (touch) {
          for (let i = 0; i < 6; i++) await pad.locator('.kit-pad__key', { hasText: '⌫' }).tap();
        } else {
          for (let i = 0; i < 6; i++) await page.keyboard.press('Backspace');
        }
        await expect(pad.locator('.kit-pad__display')).toHaveText('');
        await typeNumber(page, pad, bigStep.answer, touch);
        await expect(row).toHaveClass(/kit-step--done/);
        return;
      }
      await solveSkillItem(page, touch);
    }
    const nextQuiz = page.locator('#dialog-content #next-question');
    const nextSkill = page.locator('#dialog-content .daily-next');
    if (await nextQuiz.isVisible()) {
      if (touch) await nextQuiz.tap();
      else await nextQuiz.click();
    } else if (await nextSkill.isVisible()) {
      if (touch) await nextSkill.tap();
      else await nextSkill.click();
    } else throw new Error('no next button after solving an item');
  }
});

test('run B26: answer all 10, remainder two-step by tap, stars before/after show, coins in store, picker stars update', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 4, touch);
  await pickLesson(page, 26, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 26 · Chia số hai chữ số cho số một chữ số · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 26!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of [
    'div-2d-1d',
    'div-2d-1d-remainder',
    'div-tens-mental',
    'div-2d-1d-wp',
    'mul-div-find-error',
  ])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  // Back to the picker: B26 now shows 1 star.
  const back = page.locator('#lesson-back');
  if (touch) await back.tap();
  else await back.click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await expect(
    page.locator('button.lesson-row[data-lesson="26"] .lesson-row__stars'),
  ).toHaveAttribute('data-stars', '1');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B25: answer all 10, stars before/after show, coins in store, picker stars update', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 4, touch);
  await pickLesson(page, 25, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 25 · Phép chia hết, phép chia có dư · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 25!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['div-rem-floor', 'div-rem-ceil', 'choose-all-correct', 'tf-explain'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  // Back to the picker: B25 now shows 1 star, and "Học tiếp" moved on from B1.
  const back = page.locator('#lesson-back');
  if (touch) await back.tap();
  else await back.click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await openTopic(page, 4, touch);
  await expect(
    page.locator('button.lesson-row[data-lesson="25"] .lesson-row__stars'),
  ).toHaveAttribute('data-stars', '1');
  await page.screenshot({ path: info.outputPath(`finish-${info.project.name}.png`) });
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B47: answer all 10, Roman numerals, stars before/after show, coins in store', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 8, touch);
  await pickLesson(page, 47, touch);
  await expect(page.locator('#dialog-content')).toContainText('Bài 47 · Số La Mã · Câu 1/10');
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 47!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['roman-to-number', 'number-to-roman', 'roman-sequence', 'roman-clock-hour'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B48: answer all 10, rounding to tens/hundreds, stars before/after show', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 8, touch);
  await pickLesson(page, 48, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 48 · Làm tròn số đến hàng chục, hàng trăm · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 48!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['round-tens', 'round-hundreds'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B61: answer all 10, rounding to thousands/ten-thousands, 6-digit pad', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 11, touch);
  await pickLesson(page, 61, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 61 · Làm tròn đến hàng nghìn, chục nghìn · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 61!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['round-thousands', 'round-ten-thousands', 'round-which-place'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B56: answer all 10, mul 4-digit by 1-digit, stars before/after show, coins in store', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 10, touch);
  await pickLesson(page, 56, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 56 · Nhân số bốn chữ số với số một chữ số · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 56!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['mul-4d-1d', 'mul-thousands-mental', 'mul-div-large-wp', 'mul-chain-operators'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B57: answer all 10, div 4-digit by 1-digit, stars before/after show, coins in store', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 10, touch);
  await pickLesson(page, 57, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 57 · Chia số bốn chữ số cho số một chữ số · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 57!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of [
    'div-4d-1d',
    'div-4d-1d-remainder',
    'div-thousands-mental',
    'mul-div-large-wp',
    'mul-chain-operators',
  ])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B70: answer all 10, mul 5-digit by 1-digit, stars before/after show, coins in store', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 14, touch);
  await pickLesson(page, 70, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 70 · Nhân số năm chữ số với số một chữ số · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 70!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['mul-5d-1d', 'mul-div-large-wp', 'mul-chain-operators'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('run B71: answer all 10, div 5-digit by 1-digit, stars before/after show, coins in store', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 14, touch);
  await pickLesson(page, 71, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 71 · Chia số năm chữ số cho số một chữ số · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 71!');
  await expect(content).toContainText('☆☆☆ → ★☆☆');
  await expect(content).toContainText('+50 xu');
  await expect(coins(page)).toHaveText('50');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  for (const id of ['div-5d-1d', 'div-5d-1d-remainder', 'mul-div-large-wp', 'mul-chain-operators'])
    expect(snap?.factStats[`sk:${id}`]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('leaving mid-run keeps the answered items and pays their coins', async ({ page }, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 4, touch);
  await pickLesson(page, 25, touch);
  const first = await page.evaluate(() => window.__lesson?.state().factKey ?? '');
  if ((await page.evaluate(() => window.__lesson?.state().kind)) === 'quiz')
    await solveQuizItem(page, touch);
  else await solveSkillItem(page, touch);
  const nextQuiz = page.locator('#dialog-content #next-question');
  const nextSkill = page.locator('#dialog-content .daily-next');
  if (await nextQuiz.isVisible()) {
    if (touch) await nextQuiz.tap();
    else await nextQuiz.click();
  } else {
    if (touch) await nextSkill.tap();
    else await nextSkill.click();
  }
  const leave = page.locator('#dialog-content .daily-leave');
  if (touch) await leave.tap();
  else await leave.click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  const snap = await page.evaluate(() => window.__game?.snapshot());
  expect(snap?.factStats[first]?.attempts ?? 0).toBeGreaterThanOrEqual(1);
  expect(snap?.wallet.coins).toBe(5);
});

/** The shown form of the current quiz item (R188), from the hook's factKey + the dialog. */
async function formOfQuizItem(page: Page): Promise<string> {
  const factKey = await page.evaluate(() => window.__lesson?.state().factKey ?? '');
  const content = page.locator('#dialog-content');
  if ((await content.locator('.quiz-word-story').count()) > 0) return 'groups';
  // The two new forms have no story and no equation — read the ask.
  // Direct templates have no .quiz-word-ask (only .question-intro + .equation),
  // so check it exists first: textContent() would wait forever on a missing node.
  if ((await content.locator('.quiz-word-ask').count()) > 0) {
    const ask = ((await content.locator('.quiz-word-ask').textContent()) ?? '').trim();
    if (ask.startsWith('Phép tính nào') || ask.startsWith('Phép chia nào')) return 'which-fact';
    if (ask.startsWith('Điền dấu')) return 'compare-sign';
  }
  const eq = ((await content.locator('.equation').textContent()) ?? '').trim();
  if (/,/.test(eq)) return 'count-on';
  if (eq.startsWith('?')) return eq.includes('×') ? 'find-factor-a' : 'div-link';
  if (eq.includes('× ?')) return 'find-factor-b';
  if (eq.includes(':')) return factKey.startsWith('div:') ? 'direct' : 'div-link';
  return 'direct';
}

test('tables lesson B5: quiz items play through the same run loop', async ({ page }, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await pickLesson(page, 5, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 5 · Bảng nhân 3, bảng chia 3 · Câu 1/10',
  );
  expect(await playLessonRun(page, touch)).toBe(10);
  await expect(page.locator('#dialog-content')).toContainText('Xong bài 5!');
  await expect(coins(page)).toHaveText('50');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('R188: B5 table forms — easy forms first, hard forms once boxes advance', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  // Up to 5 runs of 10 items: B5 has 16 table facts, so the first runs play
  // box-1 facts (easy forms only) and a later run reaches the box-2 facts again.
  test.setTimeout(SLOW_TEST_MS * 5);
  await boot(page);
  await openPicker(page, touch);
  await pickLesson(page, 5, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 5 · Bảng nhân 3, bảng chia 3 · Câu 1/10',
  );
  const seen = new Set<string>();
  const hard = ['find-factor-a', 'find-factor-b', 'count-on', 'which-fact', 'compare-sign'];
  let runs = 0;
  for (;;) {
    expect(await playLessonRun(page, touch, undefined, (f) => seen.add(f))).toBe(10);
    runs++;
    if (seen.has('direct') && seen.has('div-link') && hard.some((f) => seen.has(f))) break;
    if (runs >= 5)
      throw new Error(
        `B5 did not show both easy forms and a hard form in 5 runs (seen: ${[...seen]})`,
      );
    const replay = page.locator('#lesson-replay');
    if (touch) await replay.tap();
    else await replay.click();
    await expect(page.locator('#dialog-content')).toContainText(
      'Bài 5 · Bảng nhân 3, bảng chia 3 · Câu 1/10',
    );
  }
  await expect(page.locator('#dialog-content')).toContainText('Xong bài 5!');
});

declare global {
  interface Window {
    __lesson?: {
      state(): {
        index: number;
        total: number;
        kind: 'quiz' | 'skill';
        factKey: string;
        skillId?: string;
      };
      steps(): PlannedStep[] | null;
    };
  }
}

test('R8: B3 run mixes two skills (unknown-add-sub + unknown-add-sub-wp), 5 + 5', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openPicker(page, touch);
  await openTopic(page, 1, touch);
  await pickLesson(page, 3, touch);
  await expect(page.locator('#dialog-content')).toContainText(
    'Bài 3 · Tìm thành phần trong phép cộng, trừ · Câu 1/10',
  );
  const skills: (string | undefined)[] = [];
  expect(await playLessonRun(page, touch, (id) => skills.push(id))).toBe(10);
  expect(skills.filter((s) => s === 'unknown-add-sub')).toHaveLength(5);
  expect(skills.filter((s) => s === 'unknown-add-sub-wp')).toHaveLength(5);
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Xong bài 3!');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});
