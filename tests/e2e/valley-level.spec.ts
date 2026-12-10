// Valley level "Thung Lũng Hình Học" (chapter 2 phase 06): seed chapter 1 + the garden, enter
// through the valley gate, play six rounds (midpoint stone, ê-ke on turned corners, choose-all by
// tapping shapes, circle parts, lifting a block, a revealed round) by taps only on phones and
// tablets and by keys on desktop, come back with the level completed, `sk:geo-*` stats stored and
// the workshop next on the quest card. Uses `window.__valley` / `__valleyPlan` / `__game`.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const DRAW_CALL_BUDGET = 60;
const PLAN = [
  { skillId: 'geo-midpoint', tier: 1 },
  { skillId: 'geo-right-angle', tier: 2 },
  { skillId: 'geo-shape-classify', tier: 2 },
  { skillId: 'geo-circle-parts', tier: 3 },
  { skillId: 'geo-solid-parts', tier: 3 },
  { skillId: 'geo-count-right-angles', tier: 1 },
] as const;
const SHOTS = process.env.VALLEY_SHOTS;

type ValleyState = NonNullable<ReturnType<NonNullable<Window['__valley']>['state']>>;
const state = (page: Page) => page.evaluate(() => window.__valley?.state()) as Promise<ValleyState>;
const blur = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

async function press(target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else await target.click();
}

/** Keyboard path to a board target: arrows walk the targets, Enter taps the focused one. */
async function keyToTarget(page: Page, id: string): Promise<void> {
  await blur(page);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('ArrowRight');
    const focused = await page.evaluate(
      () => (document.activeElement as HTMLElement | null)?.dataset.target,
    );
    if (focused === id) break;
  }
  await page.keyboard.press('Enter');
}

async function tapTarget(page: Page, id: string, touch: boolean): Promise<void> {
  if (touch) await page.locator(`[data-target="${id}"]`).tap();
  else await keyToTarget(page, id);
}

/** Index of the card button for `label` in the current step (keys 1-4 follow this order). */
const choiceIndex = (page: Page, label: string) =>
  page
    .locator('.valley-card .kit-step:last-child .kit-choices button')
    .evaluateAll((all, l) => all.findIndex((b) => b.textContent === l), label);

async function answerStep(page: Page, s: ValleyState, touch: boolean): Promise<void> {
  const step = s.step;
  const row = page.locator('.valley-card .kit-step:last-child');
  if (!step) throw new Error('no step');
  if (step.kind === 'number') {
    if (touch) {
      for (const d of String(step.answer))
        await row.locator('.kit-pad__key', { hasText: new RegExp(`^${d}$`) }).tap();
      await row.locator('.kit-pad__key--ok').tap();
    } else {
      await blur(page);
      await page.keyboard.type(String(step.answer));
      await page.keyboard.press('Enter');
    }
  } else if (step.kind === 'verdict') {
    if (touch) await row.locator(`[data-verdict="${step.answer}"]`).tap();
    else {
      await blur(page);
      await page.keyboard.press(step.answer ? '1' : '2');
    }
  } else if (step.kind === 'choice') {
    if (touch) await row.getByRole('button', { name: step.label, exact: true }).tap();
    else {
      await blur(page);
      await page.keyboard.press(String((await choiceIndex(page, step.label)) + 1));
    }
  } else if (step.kind === 'multi') {
    // Choose-all: shapes/blocks on the board stand for the options (touch), keys 1-4 on desktop.
    const boardOptions = s.targets.some((t) => t.startsWith('shape:') || t.startsWith('block:'));
    for (const option of step.options) {
      const i = Number(option.slice(1));
      if (touch && boardOptions) await page.locator(`[data-target$=":${i}"]`).tap();
      else if (touch) await row.locator(`[data-choice="${option}"]`).tap();
      else {
        await blur(page);
        await page.keyboard.press(String(i + 1));
      }
    }
    await expect
      .poll(async () => (await state(page)).selected.sort())
      .toEqual([...step.options].sort());
    if (touch) await row.locator('.kit-multi__done').tap();
    else await page.keyboard.press('Enter');
  } else {
    throw new Error('valley spec: set-clock steps are not played (valley skills only)');
  }
}

/** Once the view settles, right angles drawn on the board are right angles on screen (±1°). */
async function expectTrueAngles(page: Page): Promise<void> {
  await expect.poll(async () => (await state(page)).viewSettled).toBe(true);
  const angles = await page.evaluate(() =>
    [0, 30, 45, 70].flatMap((deg) =>
      (
        [
          [0, 0],
          [-3.5, 2],
          [3, -2],
        ] as [number, number][]
      ).map(([x, z]) => {
        const r = (deg * Math.PI) / 180;
        const arm = (t: number): [number, number] => [x + Math.cos(t), z - Math.sin(t)];
        return window.__valley?.screenAngle([x, z], arm(r), arm(r + Math.PI / 2)) ?? 0;
      }),
    ),
  );
  for (const angle of angles) expect(Math.abs(angle - 90)).toBeLessThan(1);
}

async function wrongNumber(page: Page, value: number, touch: boolean): Promise<void> {
  await answerStep(page, { step: { kind: 'number', answer: value } } as ValleyState, touch);
}

async function playRound(page: Page, index: number, touch: boolean, project: string) {
  await expect(page.locator(`.valley-panel[data-round="${index}"]`)).toBeVisible();
  let s = await state(page);
  expect(s.skillId).toBe(PLAN[index]?.skillId);
  // Flat figures are judged top-down (solids keep their 3/4 view). Either way the eased
  // camera must settle before a tap: the DOM targets follow it frame by frame.
  if (s.kind !== 'solids') await expectTrueAngles(page);
  else await expect.poll(async () => (await state(page)).viewSettled).toBe(true);
  if (s.phase === 'action') {
    if (index === 0) {
      // A wrong stone: gentle words, a hint offered and taken (rung 1).
      await tapTarget(page, 'stone:1', touch);
      await expect(page.locator('.valley-panel .feedback')).toHaveClass(/gentle/);
      await expect(page.locator('.valley-hint-button')).toHaveClass(/offer/);
      if (touch) await page.locator('.valley-hint-button').tap();
      else {
        await blur(page);
        await page.keyboard.press('h');
      }
      await expect(page.locator('.valley-hint')).toHaveAttribute('data-rung', '1');
    }
    const corner = s.corners.find((c) => !c.fits) ?? s.corners[0];
    const target = s.action === 'set-square' && corner ? corner.id : (s.rightTargets[0] as string);
    await tapTarget(page, target, touch);
    s = await state(page);
    if (s.action === 'set-square') {
      expect(s.eke).toBe(target);
      await expect(page.locator(`[data-target="${target}"]`)).toHaveClass(
        corner?.fits ? /is-fit/ : /is-miss/,
      );
      // The ✓ / ✗ on a tried corner never covers its letter: letter chips paint above targets.
      const chipsAbove = await page.evaluate(() => {
        const z = (sel: string) =>
          Number(getComputedStyle(document.querySelector(sel) as Element).zIndex) || 0;
        return z('.valley-chips') > z('.valley-targets');
      });
      expect(chipsAbove).toBe(true);
      if (index === 1) {
        // Turn the view: tap ⟳ (R on desktop).
        if (touch) await page.locator('.valley-turn').nth(1).tap();
        else await page.keyboard.press('r');
        await expect.poll(async () => (await state(page)).turnSteps).toBe(1);
        // Turned top-down, the board spins in its own plane: angles stay true.
        await expectTrueAngles(page);
        if (SHOTS) {
          // Let the eased turn settle so the canvas and the DOM targets show the same frame.
          await page.waitForTimeout(2500);
          await page.screenshot({ path: `${SHOTS}/valley-eke-${project}.png` });
        }
      }
    }
    expect(s.phase).toBe('steps');
  }
  if (index === 2 && SHOTS)
    await page.screenshot({ path: `${SHOTS}/valley-shapes-${project}.png` });
  if (index === PLAN.length - 1) {
    // Three misses reveal the round: the stone still comes back, not counted as correct.
    const answer = (s.step as { answer: number }).answer;
    await wrongNumber(page, answer + 1, touch);
    await wrongNumber(page, answer + 2, touch);
    await wrongNumber(page, answer + 3, touch);
    await expect(page.locator('.valley-panel .feedback')).toContainText('Mình cùng xem');
  } else {
    while (s.phase === 'steps') {
      await answerStep(page, s, touch);
      await expect
        .poll(async () => JSON.stringify((await state(page)).step))
        .not.toBe(JSON.stringify(s.step));
      s = await state(page);
    }
    await expect(page.locator('.valley-panel .feedback')).toContainText('Đúng rồi!');
  }
  await expect(page.locator('.valley-next')).toBeFocused();
  expect((await state(page)).gardenStones).toBe(index + 1);
}

/**
 * A round of any stage plan: the action, then the card steps until the round ends. `onStep`
 * runs on each live step before it is answered (the stage tests use it to watch for a
 * multi-select step). No plan is assumed: the round's skill comes from the stage plan.
 */
async function playStageRound(
  page: Page,
  index: number,
  touch: boolean,
  onStep?: (s: ValleyState) => Promise<void>,
): Promise<void> {
  await expect(page.locator(`.valley-panel[data-round="${index}"]`)).toBeVisible();
  let s = await state(page);
  // Flat figures are judged top-down (solids keep their 3/4 view). Either way the eased
  // camera must settle before a tap: the DOM targets follow it frame by frame.
  if (s.kind !== 'solids') await expectTrueAngles(page);
  else await expect.poll(async () => (await state(page)).viewSettled).toBe(true);
  if (s.phase === 'action') {
    const corner = s.corners.find((c) => !c.fits) ?? s.corners[0];
    const target = s.action === 'set-square' && corner ? corner.id : (s.rightTargets[0] as string);
    await tapTarget(page, target, touch);
    s = await state(page);
    if (s.action === 'set-square') expect(s.eke).toBe(target);
    expect(s.phase).toBe('steps');
  }
  while (s.phase === 'steps') {
    await onStep?.(s);
    await answerStep(page, s, touch);
    await expect
      .poll(async () => JSON.stringify((await state(page)).step))
      .not.toBe(JSON.stringify(s.step));
    s = await state(page);
  }
  await expect(page.locator('.valley-panel .feedback')).toContainText('Đúng rồi!');
  await expect(page.locator('.valley-next')).toBeFocused();
  expect((await state(page)).gardenStones).toBe(index + 1);
}

test('the valley plays six geometry rounds by taps or keys and records sk:geo-* skills', async ({
  page,
}, info) => {
  const touch = info.project.use.hasTouch === true;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    }),
  );
  expect(await page.evaluate(() => window.__game?.gateStatus('valley'))).toBe('open');
  await page.evaluate(
    (plan) => {
      window.__valleyPlan = plan.map((r) => ({ ...r }));
    },
    PLAN as unknown as { skillId: string; tier: 1 | 2 | 3 }[],
  );
  await page.evaluate(() => window.__game?.teleportToGate('valley'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Thung Lũng Hình Học');
  await press(interact, touch);
  await expect(page.locator('.valley-panel')).toBeVisible();
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
  if (info.project.name === 'tablet-portrait') {
    // Portrait tablet: the panel runs along the bottom (as on phones), not as a narrow right
    // column that pushes the board into a small area on the left.
    const vp = page.viewportSize() ?? { width: 0, height: 0 };
    const box = await page.locator('.valley-panel').boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(vp.width * 0.8);
    expect(box?.y ?? 0).toBeGreaterThan(vp.height / 2);
  }

  const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  await expect(page.locator('.valley-keys')).toBeVisible({ visible: !coarse });
  if (coarse) {
    // Every control a child taps is at least 44 × 44 px.
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('.level-layer button')]
        .filter((b) => (b as HTMLElement).offsetParent !== null)
        .map((b) => ({ r: b.getBoundingClientRect(), t: b.className }))
        .filter(({ r }) => r.width < 44 || r.height < 44)
        .map(({ t, r }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small).toEqual([]);
  }
  const plan = (await page.evaluate(() => window.__valley?.plan())) ?? [];
  expect(plan.map((r) => r.skillId)).toEqual(PLAN.map((r) => r.skillId));

  for (let i = 0; i < PLAN.length; i++) {
    await playRound(page, i, touch, info.project.name);
    await press(page.locator('.valley-next'), touch);
  }
  const done = page.locator('.valley-done');
  await expect(done).toBeVisible();
  await expect(done).toContainText('Vườn đá dựng xong rồi!');
  await expect(done.locator('.valley-bonus')).toHaveText(
    'Thưởng lần đầu hoàn thành: +50 XP · +10 xu',
  );
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/valley-done-${info.project.name}.png` });
  const maxCalls = Number(await page.locator('.level-layer').getAttribute('data-max-draw-calls'));
  expect(maxCalls).toBeGreaterThan(0);
  expect(maxCalls).toBeLessThanOrEqual(DRAW_CALL_BUDGET);
  console.log(`valley max draw calls (${info.project.name}): ${maxCalls}`);

  const back = page.locator('.valley-back');
  if (touch) await back.tap();
  else {
    await expect(back).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  await expect
    .poll(() => page.evaluate(() => window.__game?.gateStatus('valley')))
    .toBe('completed');
  // The workshop gate is no longer locked (its level ships in phase 07).
  expect(await page.evaluate(() => window.__game?.gateStatus('workshop'))).not.toBe('locked');
  const keys = await page.evaluate(() => Object.keys(window.__game?.snapshot()?.factStats ?? {}));
  for (const { skillId } of PLAN) expect(keys).toContain(`sk:${skillId}`);
  await expect(page.locator('#quest-title')).toHaveText('Xưởng Đo Đạc');
  expect(await page.evaluate(() => window.__valley)).toBeUndefined();
  expect(errors).toEqual([]);
});

// R42: a forced geo-midpoint-length round shows a midpoint-specific explanation
// (not the generic sentence) for a wrong step answer. The skill is forced through
// window.__valleyPlan (Q6): the level's own stage plan plays geo-midpoint (the
// board-tap skill), not geo-midpoint-length (the step-answer skill).
test('a wrong midpoint-length step shows a midpoint-specific explanation', async ({
  page,
}, info) => {
  const touch = info.project.use.hasTouch === true;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    }),
  );
  expect(await page.evaluate(() => window.__game?.gateStatus('valley'))).toBe('open');
  await page.evaluate(() => {
    window.__valleyPlan = [{ skillId: 'geo-midpoint-length', tier: 1 }];
  });
  await page.evaluate(() => window.__game?.teleportToGate('valley'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Thung Lũng Hình Học');
  await press(interact, touch);
  await expect(page.locator('.valley-panel')).toBeVisible();
  let s = await state(page);
  expect(s.skillId).toBe('geo-midpoint-length');
  // The eased camera must settle before a tap: the DOM targets follow it frame by frame.
  await expect.poll(async () => (await state(page)).viewSettled).toBe(true);
  if (s.phase === 'action') {
    await tapTarget(page, s.rightTargets[0] as string, touch);
    s = await state(page);
  }
  expect(s.phase).toBe('steps');
  expect(s.step?.kind).toBe('number');
  // One wrong number: MB + 1 is never the whole, a part, or the sum, so the
  // explanation is the midpoint fallback (or the not-the-midpoint note).
  const answer = (s.step as { answer: number }).answer;
  await wrongNumber(page, answer + 1, touch);
  const feedback = page.locator('.valley-panel .feedback');
  await expect(feedback).toHaveClass(/gentle/);
  await expect(feedback).toBeVisible();
  await expect(feedback).toContainText(/M không nằm chính giữa AB|điểm M nằm ở đâu trên đoạn AB/);
  // The round still finishes: answer the step right.
  s = await state(page);
  await answerStep(page, s, touch);
  await expect(page.locator('.valley-panel .feedback')).toContainText('Đúng rồi!');
  expect(errors).toEqual([]);
});

// Stage 4 (phase 08): seed stages 1-3 done, enter stage 4 with no forced plan, so the stage
// plan decides the rounds. Every round drills the S4 subset (classify/count), the classify
// rounds are choose-all (multi-select) by the tier floor, and only stage 4's stars are added.
test('stage 4 plays choose-all rounds by tap and records only its own stage stars', async ({
  page,
}, info) => {
  const touch = info.project.use.hasTouch === true;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    }),
  );
  await page.evaluate(() => window.__game?.seedStageProgress('valley', [3, 3, 3]));
  await expect(page.locator('#gate-valley-label small')).toHaveText(
    'Đã hoàn thành ★★★ · Chặng 4/5',
  );
  await page.evaluate(() => window.__game?.teleportToGate('valley'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Thung Lũng Hình Học');
  await press(interact, touch);
  await expect(page.locator('.valley-panel')).toBeVisible();
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);

  let multiSeen = false;
  let checked44 = false;
  for (let i = 0; i < 6; i++) {
    const s = await state(page);
    expect(['geo-shape-classify', 'geo-shape-count']).toContain(s.skillId);
    await playStageRound(page, i, touch, async (step) => {
      if (step.step?.kind !== 'multi') return;
      multiSeen = true;
      if (touch && !checked44) {
        // The multi-select toggles a child taps are at least 44 × 44 px.
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('.level-layer button')]
            .filter((b) => (b as HTMLElement).offsetParent !== null)
            .map((b) => ({ r: b.getBoundingClientRect(), t: b.className }))
            .filter(({ r }) => r.width < 44 || r.height < 44)
            .map(({ t, r }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
        );
        expect(small).toEqual([]);
        checked44 = true;
      }
    });
    await press(page.locator('.valley-next'), touch);
  }
  expect(multiSeen).toBe(true);
  const done = page.locator('.valley-done');
  await expect(done).toBeVisible();
  await expect(done).toContainText('Chặng 4/5');
  // Later stages pay no first-clear bonus.
  await expect(done.locator('.valley-bonus')).toHaveCount(0);
  const maxCalls = Number(await page.locator('.level-layer').getAttribute('data-max-draw-calls'));
  expect(maxCalls).toBeGreaterThan(0);
  expect(maxCalls).toBeLessThanOrEqual(DRAW_CALL_BUDGET);
  console.log(`valley stage 4 max draw calls (${info.project.name}): ${maxCalls}`);

  const back = page.locator('.valley-back');
  if (touch) await back.tap();
  else {
    await expect(back).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  // The commit runs in the background after the level closes: poll the store until it lands.
  await expect
    .poll(() => page.evaluate(() => window.__game?.snapshot()?.levelProgress.valley?.stageStars))
    .toEqual([3, 3, 3, expect.any(Number)]);
  const valley = await page.evaluate(() => window.__game?.snapshot()?.levelProgress.valley);
  expect(valley?.stageStars?.[3]).toBeGreaterThanOrEqual(1);
  // A stage-4 run never overwrites the earlier stages' stars (the level's `stars` stay 3).
  expect(valley?.stars).toBe(3);
  await expect(page.locator('#gate-valley-label small')).toHaveText(/Chặng 5\/5/);
  expect(errors).toEqual([]);
});
