// Phone landscape: every number-pad key in the garden, cave and numberfort must sit
// inside the frame with its centre tappable, without scrolling the panel first. Stage 1
// is played through round by round; each step that shows a pad is measured at 740x360
// and 844x390 before it is answered. Portrait and desktop panel geometry is pinned so
// the landscape fit cannot leak into those frames.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const CHAIN = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
] as const;
const SIZES: ReadonlyArray<readonly [number, number]> = [
  [740, 360],
  [844, 390],
];

async function enter(page: Page, region: string, tap: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  const done = CHAIN.slice(0, CHAIN.indexOf(region as (typeof CHAIN)[number]));
  await page.evaluate(
    (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
    done,
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await page.waitForTimeout(400);
}

type Step =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; index?: number; label?: string }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'multi'; ids: string[] };

async function currentStep(page: Page, region: string): Promise<Step | null> {
  return page.evaluate((r) => {
    if (r === 'garden') {
      const s = window.__garden?.state();
      if (!s || s.step === null) return null;
      if (s.step === 'number') return { kind: 'number', answer: s.expected as number };
      if (s.step === 'choice') return { kind: 'choice', label: s.expected as string };
      return null;
    }
    const s = r === 'cave' ? window.__cave?.state() : window.__numberfort?.state();
    const e = s?.expected;
    if (!e) return null;
    if (e.kind === 'number' || e.kind === 'choice' || e.kind === 'verdict' || e.kind === 'multi')
      return e;
    return null;
  }, region) as Promise<Step | null>;
}

async function press(target: Locator, tap: boolean): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  if (tap) await target.tap();
  else await target.click();
}

async function answer(page: Page, region: string, step: Step, tap: boolean): Promise<void> {
  const card = page.locator(`.${region}-card`);
  const row = card.locator('.kit-step:not(.kit-step--done)').first();
  const scope = (await row.count()) > 0 ? row : card;
  if (step.kind === 'number') {
    if (tap) {
      const pad = scope.locator('.kit-pad');
      for (const digit of String(step.answer))
        await press(pad.getByRole('button', { name: digit, exact: true }), true);
      await press(pad.getByRole('button', { name: 'Xong' }), true);
    } else {
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.keyboard.type(String(step.answer));
      await page.keyboard.press('Enter');
    }
    return;
  }
  if (step.kind === 'verdict') return press(scope.locator(`[data-verdict="${step.answer}"]`), tap);
  if (step.kind === 'multi') {
    for (const id of step.ids) await press(scope.locator(`[data-choice="${id}"]`), tap);
    return press(scope.locator('.kit-multi__done'), tap);
  }
  if (step.label !== undefined)
    return press(
      scope.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }),
      tap,
    );
  return press(scope.locator('.kit-choices button').nth(step.index ?? 0), tap);
}

/** Pad-key problems at the current size, panel scrolled back to its top first. */
async function padProblems(page: Page, region: string, width: number, height: number) {
  await page.evaluate((r) => {
    const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
    panel.scrollTop = 0;
  }, region);
  await page.waitForTimeout(120);
  return page.evaluate(
    ({ r, w, h }) => {
      const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
      const problems: string[] = [];
      const keys = [...panel.querySelectorAll<HTMLElement>('.kit-pad__key')].filter(
        (k) => k.getBoundingClientRect().width > 0,
      );
      for (const key of keys) {
        const b = key.getBoundingClientRect();
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        const label = key.textContent?.trim() ?? '?';
        if (b.width < 44 || b.height < 44)
          problems.push(
            `${r} ${w}x${h} key "${label}" ${Math.round(b.width)}x${Math.round(b.height)} under 44px`,
          );
        if (cx < 0 || cx > w || cy < 0 || cy > h) {
          problems.push(
            `${r} ${w}x${h} key "${label}" centre ${Math.round(cx)},${Math.round(cy)} outside frame`,
          );
          continue;
        }
        const at = document.elementFromPoint(cx, cy);
        if (!(at === key || key.contains(at)))
          problems.push(`${r} ${w}x${h} key "${label}" centre covered`);
      }
      return { count: keys.length, problems, scroll: panel.scrollHeight - panel.clientHeight };
    },
    { r: region, w: width, h: height },
  );
}

for (const region of ['garden', 'cave', 'numberfort'] as const) {
  test(`${region} pad keys fit phone landscape without scrolling`, async ({ page }, info) => {
    const tap = !!info.project.use.hasTouch;
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.setViewportSize({ width: 740, height: 360 });
    await enter(page, region, tap);

    // Portrait and desktop geometry stays as it was before any landscape fit.
    const geometry: Record<string, number[]> = {};
    for (const [w, h] of [
      [412, 839],
      [1280, 720],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(150);
      geometry[`${w}x${h}`] = await page.evaluate((r) => {
        const b = (document.querySelector(`.${r}-panel`) as HTMLElement).getBoundingClientRect();
        return [b.x, b.y, b.width, b.height].map(Math.round);
      }, region);
    }
    await page.setViewportSize({ width: 740, height: 360 });
    await page.waitForTimeout(150);
    expect(geometry['412x839']?.slice(0, 3), `${region} portrait panel x/y/width`).toEqual([
      12,
      expect.any(Number),
      388,
    ]);
    expect(geometry['1280x720']?.[0], `${region} desktop panel left`).toBe(12);
    expect(geometry['1280x720']?.[2], `${region} desktop panel width`).toBe(1256);

    const problems: string[] = [];
    let padSteps = 0;
    for (let guard = 0; guard < 80; guard++) {
      const step = await currentStep(page, region);
      if (!step) {
        const next = page.locator(`.${region}-next`);
        if ((await next.count()) > 0 && (await next.isVisible())) {
          await press(next, tap);
          await page.waitForTimeout(300);
          continue;
        }
        break;
      }
      let measured = false;
      for (const [w, h] of SIZES) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(150);
        const m = await padProblems(page, region, w, h);
        if (m.count > 0) {
          measured = true;
          problems.push(...m.problems);
          if (m.scroll > 1)
            problems.push(`${region} ${w}x${h} panel scrolls ${m.scroll}px with a pad showing`);
        }
      }
      if (measured) padSteps += 1;
      await page.setViewportSize({ width: 740, height: 360 });
      await page.waitForTimeout(120);
      await answer(page, region, step, tap);
      await page.waitForTimeout(250);
    }
    console.log(`${region} pad steps measured: ${padSteps}`);
    expect(padSteps, `${region}: no pad step was measured`).toBeGreaterThan(0);
    expect(problems).toEqual([]);
    expect(errors).toEqual([]);
  });
}
