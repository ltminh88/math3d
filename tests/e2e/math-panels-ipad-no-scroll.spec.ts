// Other iPads than the 834x1194 / 1194x834 frame the panels were tuned on:
// landscape-compact frames (1024x768, 1133x744) dock a wide bottom sheet, so the
// uncapped workshop ladder picture and the 300px market clock overflowed it;
// the 744x1133 mini portrait frame overflowed the workshop sheet and let the
// market guide card sit over the panel; taller landscape frames (1080x810,
// 1180x820) let the centred guide card overlap the panel top, and the tower
// progress card overlapped its panel on five frames. Pinned items, measured in
// asking, hint and wrong states; the regular iPad frame stays unchanged.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LONG_STORY = 'rồi viết số đo bằng các đơn vị khác nhau';

async function boot(page: Page, done: string[]): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
    done,
  );
}

async function enterGate(page: Page, region: string, tap: boolean): Promise<void> {
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await page.waitForTimeout(400);
}

type Measured = {
  y: number;
  x: number;
  hintCovered: boolean;
  small: string[];
  cap: string;
  labelHeight: number;
  guideOverlap: boolean;
  progressOverlap: boolean;
};

async function measure(page: Page, region: string, picture: string): Promise<Measured> {
  return page.evaluate(
    ([r, pic]) => {
      const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
      const p = panel.getBoundingClientRect();
      const overlaps = (el: Element | null) => {
        if (!el) return false;
        const b = el.getBoundingClientRect();
        return b.left < p.right && b.right > p.left && b.top < p.bottom && b.bottom > p.top;
      };
      const hint = document.querySelector(`.${r}-hint-button`) as HTMLElement | null;
      let hintCovered = false;
      if (hint) {
        const b = hint.getBoundingClientRect();
        const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        hintCovered = !(at === hint || hint.contains(at));
      }
      const svg = pic ? panel.querySelector(pic as string) : null;
      const labels = svg ? [...svg.querySelectorAll('text')] : [];
      return {
        y: panel.scrollHeight - panel.clientHeight,
        x: panel.scrollWidth - panel.clientWidth,
        hintCovered,
        small: [...panel.querySelectorAll('button')]
          .filter((btn) => {
            const rect = btn.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
          })
          .map((btn) => btn.className),
        cap: svg ? getComputedStyle(svg).maxHeight : 'none',
        labelHeight: labels.length
          ? Math.min(...labels.map((t) => t.getBoundingClientRect().height))
          : 0,
        guideOverlap: overlaps(document.querySelector(`.${r}-guide`)),
        progressOverlap: overlaps(document.querySelector(`.${r}-progress`)),
      };
    },
    [region, picture],
  );
}

async function expectFits(
  page: Page,
  region: string,
  picture: string,
  state: string,
  width: number,
  height: number,
): Promise<Measured> {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(200);
  const m = await measure(page, region, picture);
  const label = `${region} ${state} ${width}x${height}`;
  expect(m.y, `${label}: panel scrolls ${m.y}px`).toBeLessThanOrEqual(1);
  expect(m.x, `${label}: sideways ${m.x}px`).toBeLessThanOrEqual(1);
  expect(m.hintCovered, `${label}: hint button is covered`).toBe(false);
  expect(m.small, `${label}: buttons under 44px`).toEqual([]);
  expect(m.guideOverlap, `${label}: guide card overlaps panel`).toBe(false);
  expect(m.progressOverlap, `${label}: progress card overlaps panel`).toBe(false);
  return m;
}

async function pressHint(page: Page, region: string, tap: boolean): Promise<void> {
  const hint = page.locator(`.${region}-hint-button`);
  await hint.scrollIntoViewIfNeeded();
  if (tap) await hint.tap();
  else await hint.click();
  await page.waitForTimeout(250);
}

test('workshop ladder fits other iPad frames with hint and wrong answer', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.addInitScript(() => {
    let a = 8 >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await boot(page, ['field', 'forest', 'city', 'tower', 'garden', 'valley']);
  await page.evaluate(() =>
    window.__game?.seedFactStats({
      'sk:meas-len-ladder': { box: 1, attempts: 1, correct: 0 },
      'sk:meas-len-choose-unit': { box: 5, attempts: 5, correct: 5 },
      'sk:meas-len-convert': { box: 5, attempts: 5, correct: 5 },
      'sk:meas-ruler-read': { box: 5, attempts: 5, correct: 5 },
      'sk:meas-mm-convert': { box: 5, attempts: 5, correct: 5 },
    }),
  );
  await enterGate(page, 'workshop', tap);
  const drawn = await page.evaluate(() => window.__workshop?.state());
  expect(drawn?.skillId, 'length-ladder skill drawn').toBe('meas-len-ladder');
  expect(await page.locator('.workshop-card-host').innerText(), 'long story').toContain(LONG_STORY);
  const step = drawn?.steps[drawn?.stepIndex ?? 0];
  if (step?.kind !== 'number') throw new Error('ladder step is not a number');
  const pic = '.workshop-board--ruler svg';
  const frames: ReadonlyArray<readonly [number, number, string]> = [
    [1024, 768, '120px'],
    [1133, 744, '120px'],
    [744, 1133, '200px'],
  ];
  const check = async (state: string) => {
    for (const [w, h, cap] of frames) {
      const m = await expectFits(page, 'workshop', pic, state, w, h);
      expect(m.cap, `workshop ${state} ${w}x${h}: ladder cap`).toBe(cap);
      expect(m.labelHeight, `workshop ${state} ${w}x${h}: unit label`).toBeGreaterThanOrEqual(10.9);
    }
    for (const [w, h] of [
      [1080, 810],
      [1180, 820],
    ] as const)
      await expectFits(page, 'workshop', pic, state, w, h);
  };
  await check('asking');
  await pressHint(page, 'workshop', tap);
  await check('hint');
  const value = String(step.answer + 1);
  if (tap) {
    const pad = page.locator('.workshop-panel .kit-step').last().locator('.kit-pad');
    for (const digit of value) {
      const key = pad.getByRole('button', { name: digit, exact: true });
      await key.scrollIntoViewIfNeeded();
      await key.tap();
    }
    const ok = pad.getByRole('button', { name: 'Xong' });
    await ok.scrollIntoViewIfNeeded();
    await ok.tap();
  } else {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.type(value);
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('.workshop-panel .feedback')).toHaveClass(/gentle/);
  await page.waitForTimeout(250);
  await check('wrong');
  // The regular iPad frame keeps the uncapped ladder picture.
  for (const [w, h] of [
    [834, 1194],
    [1194, 834],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(200);
    const m = await measure(page, 'workshop', pic);
    expect(m.y, `workshop wrong ${w}x${h}: panel scrolls`).toBeLessThanOrEqual(1);
    expect(m.cap, `workshop wrong ${w}x${h}: ladder cap unchanged`).toBe('none');
  }
  expect(errors).toEqual([]);
});

test('market clock fits other iPad frames with hint and wrong answer', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 1024, height: 768 });
  await boot(page, ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop', 'cave']);
  await page.evaluate(() =>
    window.__game?.seedFactStats({
      'sk:clock-read-hour-half': { box: 1, attempts: 1, correct: 0 },
      'sk:clock-read-5min': { box: 5, attempts: 5, correct: 5 },
      'sk:clock-read-minute': { box: 5, attempts: 5, correct: 5 },
      'sk:clock-sang-chieu-24h': { box: 5, attempts: 5, correct: 5 },
      'sk:clock-elapsed-minutes': { box: 5, attempts: 5, correct: 5 },
      'sk:roman-clock-hour': { box: 5, attempts: 5, correct: 5 },
      'sk:times-order-digital': { box: 5, attempts: 5, correct: 5 },
    }),
  );
  await enterGate(page, 'market', tap);
  const drawn = await page.evaluate(() => window.__market?.state());
  expect(drawn?.skillId, 'clock skill drawn').toBe('clock-read-hour-half');
  const expected = drawn?.expected;
  if (expected?.kind !== 'choice') throw new Error('clock step is not a choice');
  const pic = '.market-scene svg';
  const check = async (state: string) => {
    for (const [w, h] of [
      [1024, 768],
      [1133, 744],
    ] as const) {
      const m = await expectFits(page, 'market', pic, state, w, h);
      expect(m.cap, `market ${state} ${w}x${h}: clock cap`).toBe('190px');
    }
    for (const [w, h] of [
      [744, 1133],
      [1080, 810],
      [1180, 820],
    ] as const)
      await expectFits(page, 'market', pic, state, w, h);
  };
  await check('asking');
  await pressHint(page, 'market', tap);
  await check('hint');
  const wrong = page.locator('.market-card .kit-choices button').nth(expected.index === 0 ? 1 : 0);
  await wrong.scrollIntoViewIfNeeded();
  if (tap) await wrong.tap();
  else await wrong.click();
  await expect(page.locator('.market-panel .feedback')).toHaveClass(/gentle/);
  await page.waitForTimeout(250);
  await check('wrong');
  for (const [w, h, cap] of [
    [834, 1194, 'none'],
    [1194, 834, '300px'],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(200);
    const m = await measure(page, 'market', pic);
    expect(m.y, `market wrong ${w}x${h}: panel scrolls`).toBeLessThanOrEqual(1);
    expect(m.cap, `market wrong ${w}x${h}: clock cap unchanged`).toBe(cap);
  }
  expect(errors).toEqual([]);
});

test('tower progress and guide cards clear the panel on other iPad frames', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 820, height: 1180 });
  await boot(page, ['field', 'forest', 'city']);
  await enterGate(page, 'tower', tap);
  const frames = [
    [768, 1024],
    [810, 1080],
    [820, 1180],
    [1080, 810],
    [1180, 820],
  ] as const;
  for (const [w, h] of frames) await expectFits(page, 'tower', '', 'asking', w, h);
  await pressHint(page, 'tower', tap);
  for (const [w, h] of frames) await expectFits(page, 'tower', '', 'hint', w, h);
  // A second guide card on the taller landscape frames.
  await boot(page, ['field']);
  await enterGate(page, 'forest', tap);
  for (const [w, h] of [
    [1080, 810],
    [1180, 820],
  ] as const)
    await expectFits(page, 'forest', '', 'asking', w, h);
  expect(errors).toEqual([]);
});
