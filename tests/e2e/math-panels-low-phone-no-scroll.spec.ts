// Short portrait phones (375x667, 390x664) are lower than the 360x740 frame the
// compact panels were tuned on. Two pinned items still scrolled inside the sheet
// there: the workshop ruler length-ladder with the two-line story (hint and wrong
// states, the hint button painted over by the sheet edge) and the market clock
// choice item (wrong state). The spec pins both skills with seeded fact stats,
// seeds Math.random for the two-line story, and measures asking, hint and wrong
// at both low sizes; the taller 360x740 frame keeps its regular picture caps.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LOW: ReadonlyArray<readonly [number, number]> = [
  [375, 667],
  [390, 664],
];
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
  pictureHeight: number;
  labelHeight: number;
  guideClear: boolean;
};

function measure(page: Page, region: string, picture: string): Promise<Measured> {
  return page.evaluate(
    ([r, pic]) => {
      const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
      const hint = document.querySelector(`.${r}-hint-button`) as HTMLElement;
      const b = hint.getBoundingClientRect();
      const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
      const small = [...panel.querySelectorAll('button')]
        .filter((btn) => {
          const rect = btn.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
        })
        .map((btn) => btn.className);
      const svg = panel.querySelector(pic as string);
      const guide = document.querySelector(`.${r}-guide`) as HTMLElement | null;
      const labels = svg ? [...svg.querySelectorAll('text')] : [];
      return {
        y: panel.scrollHeight - panel.clientHeight,
        x: panel.scrollWidth - panel.clientWidth,
        hintCovered: !(at === hint || hint.contains(at)),
        small,
        cap: svg ? getComputedStyle(svg).maxHeight : 'none',
        pictureHeight: svg ? svg.getBoundingClientRect().height : 0,
        labelHeight: labels.length
          ? Math.min(...labels.map((t) => t.getBoundingClientRect().height))
          : 0,
        guideClear:
          !guide || panel.getBoundingClientRect().top >= guide.getBoundingClientRect().bottom,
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
  expect(m.guideClear, `${label}: panel covers the guide card`).toBe(true);
  return m;
}

async function pressHint(page: Page, region: string, tap: boolean): Promise<void> {
  const hint = page.locator(`.${region}-hint-button`);
  await hint.scrollIntoViewIfNeeded();
  if (tap) await hint.tap();
  else await hint.click();
  await page.waitForTimeout(250);
}

test('workshop ruler ladder fits short portrait phones with hint and wrong answer', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 375, height: 667 });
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
  expect(drawn?.station, 'ruler station drawn').toBe('ruler');
  expect(drawn?.skillId, 'length-ladder skill drawn').toBe('meas-len-ladder');
  expect(await page.locator('.workshop-card-host').innerText(), 'long story').toContain(LONG_STORY);
  const step = drawn?.steps[drawn?.stepIndex ?? 0];
  if (step?.kind !== 'number') throw new Error('ladder step is not a number');
  const pic = '.workshop-board--ruler svg';

  // The ladder picture stays tall enough for its unit labels to read: cap and
  // rendered height at least 90px, smallest rendered label about 11px.
  const expectReadable = (m: Measured, state: string, w: number, h: number) => {
    expect(m.cap, `workshop ${state} ${w}x${h}: ladder cap`).toBe('90px');
    expect(m.pictureHeight, `workshop ${state} ${w}x${h}: ladder height`).toBeGreaterThanOrEqual(
      90,
    );
    expect(m.labelHeight, `workshop ${state} ${w}x${h}: unit label height`).toBeGreaterThanOrEqual(
      10.9,
    );
  };
  for (const [w, h] of LOW)
    expectReadable(await expectFits(page, 'workshop', pic, 'asking', w, h), 'asking', w, h);
  await pressHint(page, 'workshop', tap);
  for (const [w, h] of LOW)
    expectReadable(await expectFits(page, 'workshop', pic, 'hint', w, h), 'hint', w, h);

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
  const feedback = page.locator('.workshop-panel .feedback');
  await expect(feedback).toHaveClass(/gentle/);
  await page.waitForTimeout(250);
  for (const [w, h] of LOW)
    expectReadable(await expectFits(page, 'workshop', pic, 'wrong', w, h), 'wrong', w, h);

  // The taller portrait frame keeps the regular ladder picture cap.
  const tall = await expectFits(page, 'workshop', pic, 'wrong', 360, 740);
  expect(tall.cap, '360x740 ladder cap stays regular').toBe('100px');
  expect(errors).toEqual([]);
});

test('market clock choice fits short portrait phones with hint and wrong answer', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 375, height: 667 });
  await boot(page, ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop', 'cave']);
  // Pin the clock-reading choice skill: weakest box in the stage-1 clock family.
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

  for (const [w, h] of LOW) await expectFits(page, 'market', pic, 'asking', w, h);
  await pressHint(page, 'market', tap);
  for (const [w, h] of LOW) await expectFits(page, 'market', pic, 'hint', w, h);

  const wrong = page.locator('.market-card .kit-choices button').nth(expected.index === 0 ? 1 : 0);
  await wrong.scrollIntoViewIfNeeded();
  if (tap) await wrong.tap();
  else await wrong.click();
  const feedback = page.locator('.market-panel .feedback');
  await expect(feedback).toHaveClass(/gentle/);
  await page.waitForTimeout(250);
  for (const [w, h] of LOW) await expectFits(page, 'market', pic, 'wrong', w, h);

  const tall = await expectFits(page, 'market', pic, 'wrong', 360, 740);
  expect(tall.cap, '360x740 clock cap stays regular').toBe('190px');
  expect(errors).toEqual([]);
});
