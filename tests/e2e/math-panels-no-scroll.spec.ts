// The math question panels must fit without scrolling inside the frame on a phone
// (portrait and landscape) and keep their regular size on iPad. Each level's stage 1 is
// entered through its gate, then measured while asking and with the hint showing at six
// sizes: panel overflow, panel/guide/progress inside the viewport and clear of each
// other, every visible panel button a >= 44 px target, and the hint button reachable
// (nothing painted over its centre). The field's hint is a tool button that some rounds
// disable; it is clicked when enabled.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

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
  [412, 839],
  [360, 740],
  [844, 390],
  [740, 360],
  [834, 1194],
  [1194, 834],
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

type Measured = {
  overflowY: number;
  overflowX: number;
  panel: [number, number, number, number];
  guide: [number, number, number, number] | null;
  progress: [number, number, number, number] | null;
  smallButtons: string[];
  hintCovered: boolean | null;
  panelFont: number;
};

function measure(page: Page, region: string): Promise<Measured> {
  return page.evaluate((r) => {
    const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
    const box = (e: Element | null): [number, number, number, number] | null => {
      if (!e) return null;
      const b = e.getBoundingClientRect();
      return [b.x, b.y, b.width, b.height];
    };
    const smallButtons = [...panel.querySelectorAll('button')]
      .filter((b) => {
        const rect = b.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
      })
      .map((b) => {
        const rect = b.getBoundingClientRect();
        return `${b.className} ${Math.round(rect.width)}x${Math.round(rect.height)}`;
      });
    const hint = document.querySelector(`.${r}-hint-button`) as HTMLElement | null;
    let hintCovered: boolean | null = null;
    if (hint) {
      const b = hint.getBoundingClientRect();
      if (b.width > 0) {
        const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        hintCovered = !(at === hint || hint.contains(at));
      }
    }
    return {
      overflowY: panel.scrollHeight - panel.clientHeight,
      overflowX: panel.scrollWidth - panel.clientWidth,
      panel: box(panel) as [number, number, number, number],
      guide: box(document.querySelector(`.${r}-guide`)),
      progress: box(document.querySelector(`.${r}-progress`)),
      smallButtons,
      hintCovered,
      panelFont: Number.parseFloat(getComputedStyle(panel).fontSize),
    };
  }, region);
}

function overlaps(
  a: [number, number, number, number],
  b: [number, number, number, number],
): boolean {
  return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
}

async function expectFits(
  page: Page,
  region: string,
  state: string,
  width: number,
  height: number,
): Promise<void> {
  const label = `${region} ${state} ${width}x${height}`;
  const m = await measure(page, region);
  expect(m.overflowY, `${label}: panel scrolls ${m.overflowY}px`).toBeLessThanOrEqual(1);
  expect(m.overflowX, `${label}: panel scrolls sideways ${m.overflowX}px`).toBeLessThanOrEqual(1);
  const [x, y, w, h] = m.panel;
  expect(x, `${label}: panel left ${x}`).toBeGreaterThanOrEqual(0);
  expect(y, `${label}: panel top ${y}`).toBeGreaterThanOrEqual(0);
  expect(x + w, `${label}: panel right ${x + w}`).toBeLessThanOrEqual(width + 1);
  expect(y + h, `${label}: panel bottom ${y + h}`).toBeLessThanOrEqual(height + 1);
  for (const [name, rect] of [
    ['guide', m.guide],
    ['progress', m.progress],
  ] as const) {
    if (!rect || rect[2] === 0) continue;
    expect(rect[0], `${label}: ${name} left`).toBeGreaterThanOrEqual(0);
    expect(rect[1], `${label}: ${name} top`).toBeGreaterThanOrEqual(0);
    expect(rect[0] + rect[2], `${label}: ${name} right`).toBeLessThanOrEqual(width + 1);
    expect(rect[1] + rect[3], `${label}: ${name} bottom`).toBeLessThanOrEqual(height + 1);
    if (height < 834) {
      expect(overlaps(rect, m.panel), `${label}: ${name} overlaps the panel`).toBe(false);
    }
  }
  if (height < 834) {
    expect(m.smallButtons, `${label}: buttons under 44px`).toEqual([]);
  }
  if (m.hintCovered !== null) {
    expect(m.hintCovered, `${label}: hint button is covered`).toBe(false);
  }
  // iPad keeps the regular panel: a side column, not the phone sheet or dock.
  if (height >= 834) {
    if (width > height) {
      expect(w, `${label}: iPad panel width ${w}`).toBeLessThanOrEqual(400);
    }
    expect(h, `${label}: iPad panel height ${h}`).toBeLessThan(height - 100);
    expect(m.panelFont, `${label}: iPad panel font ${m.panelFont}`).toBeGreaterThanOrEqual(15);
  }
}

for (const region of CHAIN) {
  test(`${region} panel fits without inner scrolling, asking and with hint`, async ({
    page,
  }, testInfo) => {
    const tap = !!testInfo.project.use.hasTouch;
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.setViewportSize({ width: 412, height: 839 });
    await enter(page, region, tap);

    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      await expectFits(page, region, 'asking', width, height);
    }

    await page.setViewportSize({ width: 412, height: 839 });
    await page.waitForTimeout(150);
    const hint =
      region === 'field'
        ? page.locator('.field-tools button').nth(1)
        : page.locator(`.${region}-hint-button`);
    if (await hint.isEnabled()) {
      if (tap) await hint.tap();
      else await hint.click();
      await page.waitForTimeout(250);
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        await expectFits(page, region, 'hint', width, height);
      }
    }
    expect(errors).toEqual([]);
  });
}
