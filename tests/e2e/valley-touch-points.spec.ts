// Valley board tap targets on phones: the first round's corners (ê-ke) and points
// (pond centre and ring points) must be tappable where they are drawn. On short
// landscape phones the answer panel docks on the right and on a short portrait
// phone the leave button sits top-left; neither may cover a target's centre, or
// the child taps and nothing happens. Every target centre stays inside the
// viewport, is the topmost element at that point, and a tap there takes effect.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const SIZES = [
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
  { width: 375, height: 667 },
] as const;

type ValleyState = NonNullable<ReturnType<NonNullable<Window['__valley']>['state']>>;
const state = (page: Page) => page.evaluate(() => window.__valley?.state()) as Promise<ValleyState>;

async function enterValley(page: Page, skillId: string): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    }),
  );
  await page.evaluate((skill) => {
    window.__valleyPlan = [{ skillId: skill, tier: 1 }];
  }, skillId);
  await page.evaluate(() => window.__game?.teleportToGate('valley'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Thung Lũng Hình Học');
  await interact.tap();
  await expect(page.locator('.valley-panel')).toBeVisible();
  await expect(page.locator('.valley-target').first()).toBeVisible();
}

/** Faults for every board target: centre off screen, or covered by something else. */
async function targetFaults(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const faults: string[] = [];
    for (const target of document.querySelectorAll<HTMLElement>('.valley-target')) {
      if (!target.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const r = target.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const id = target.dataset.target ?? target.className;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
        faults.push(`${id} centre ${Math.round(x)},${Math.round(y)} off screen`);
        continue;
      }
      const top = document.elementFromPoint(x, y);
      if (!top || !(top === target || target.contains(top)))
        faults.push(
          `${id} centre ${Math.round(x)},${Math.round(y)} covered by ${
            top ? (top as HTMLElement).className || top.tagName : 'nothing'
          }`,
        );
    }
    return faults;
  });
}

const targetCentres = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.valley-target')]
      .filter((t) => t.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
      .map((t) => {
        const r = t.getBoundingClientRect();
        return {
          id: t.dataset.target ?? '',
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
        };
      }),
  );

/** Resize, then wait until the camera settles and the targets stop moving. */
async function resizeAndSettle(page: Page, size: { width: number; height: number }) {
  const before = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.valley-target')].map((t) => t.style.transform),
  );
  const resized =
    page.viewportSize()?.width !== size.width || page.viewportSize()?.height !== size.height;
  await page.setViewportSize(size);
  if (resized && before.some((t) => t !== ''))
    await expect
      .poll(() =>
        page.evaluate(
          (old) =>
            [...document.querySelectorAll<HTMLElement>('.valley-target')].some(
              (t, i) => t.style.transform !== old[i],
            ),
          before,
        ),
      )
      .toBe(true);
  await expect.poll(async () => (await state(page)).viewSettled).toBe(true);
  // The DOM targets are projected on the render loop: wait until each target's
  // box sits where its transform puts it (a still-unplaced target sits at 0,0).
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.valley-target')].every((t) => {
          const placed = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)$/.exec(t.style.transform);
          if (!placed) return false;
          const r = t.getBoundingClientRect();
          return (
            Math.abs(r.left + r.width / 2 - Number(placed[1])) < 2 &&
            Math.abs(r.top + r.height / 2 - Number(placed[2])) < 2
          );
        }),
      ),
    )
    .toBe(true);
  let previous = '';
  await expect
    .poll(async () => {
      const current = JSON.stringify(
        (await targetCentres(page)).map((c) => [c.id, Math.round(c.x), Math.round(c.y)]),
      );
      const stable = current === previous && current !== '[]';
      previous = current;
      return stable;
    })
    .toBe(true);
}

/** True when the guide strip and the round counter boxes overlap. */
const guideOverlapsProgress = (page: Page) =>
  page.evaluate(() => {
    const guide = document.querySelector('.valley-guide')?.getBoundingClientRect();
    const progress = document.querySelector('.valley-progress')?.getBoundingClientRect();
    if (!guide || !progress) return true;
    return (
      guide.left < progress.right &&
      progress.left < guide.right &&
      guide.top < progress.bottom &&
      progress.top < guide.bottom
    );
  });

async function tapCentre(page: Page, id: string): Promise<void> {
  const centre = (await targetCentres(page)).find((c) => c.id === id);
  if (!centre) throw new Error(`no target ${id}`);
  await page.touchscreen.tap(centre.x, centre.y);
}

test('the first round corners stay tappable on short phones', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'short frames measured on mobile-pixel');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize(SIZES[0]);
  await enterValley(page, 'geo-right-angle');
  const s = await state(page);
  expect(s.skillId).toBe('geo-right-angle');
  expect(s.corners).toHaveLength(4);
  for (const [i, size] of SIZES.entries()) {
    await resizeAndSettle(page, size);
    expect(await targetFaults(page), `${size.width}x${size.height}`).toEqual([]);
    // The guide strip over the top must not cover the round counter.
    if (size.width > size.height)
      expect(await guideOverlapsProgress(page), `${size.width}x${size.height} guide`).toBe(false);
    // A tap on a corner centre lays the ê-ke there.
    const corner = s.corners[i % s.corners.length]?.id as string;
    await tapCentre(page, corner);
    await expect.poll(async () => (await state(page)).eke).toBe(corner);
  }
  expect(errors).toEqual([]);
});

test('the first round points stay tappable on short phones', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'short frames measured on mobile-pixel');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize(SIZES[3]);
  await enterValley(page, 'geo-circle-parts');
  const s = await state(page);
  expect(s.skillId).toBe('geo-circle-parts');
  expect(s.targets.length).toBeGreaterThanOrEqual(3);
  const ring = s.targets.find((t) => t.startsWith('pt:')) as string;
  // Just entered on the short portrait phone, before any turn of the view.
  await resizeAndSettle(page, SIZES[3]);
  expect(await targetFaults(page), '375x667 on entry').toEqual([]);
  for (const size of SIZES) {
    await resizeAndSettle(page, size);
    expect(await targetFaults(page), `${size.width}x${size.height}`).toEqual([]);
  }
  // Back on the short portrait phone: a ring point answers with gentle words,
  // then the centre point completes the action.
  await resizeAndSettle(page, SIZES[3]);
  await tapCentre(page, ring);
  await expect(page.locator('.valley-panel .feedback')).toHaveClass(/gentle/);
  await tapCentre(page, 'centre');
  await expect.poll(async () => (await state(page)).phase).toBe('steps');
  expect(errors).toEqual([]);
});
