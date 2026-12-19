// The math question panels must fit without scrolling inside the frame on a phone
// (portrait and landscape) and keep their regular size on iPad. Each level's stage 1 is
// entered through its gate, then measured while asking and with the hint showing at six
// sizes; workshop, numberfort, market and field are also measured after a wrong answer
// (the explanation is the tallest feedback), again at the six sizes.
// sizes: panel overflow, panel/guide/progress inside the viewport and clear of each
// other, every visible panel button a >= 44 px target, and the hint button reachable
// (nothing painted over its centre). The field's hint is a tool button that some rounds
// disable; it is clicked when enabled.
import { type Locator, type Page, test } from '@playwright/test';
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

const WRONG = new Set(['field', 'workshop', 'market', 'numberfort']);

const blur = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

async function press(target: Locator, tap: boolean): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  if (tap) await target.tap();
  else await target.click();
}

/** Types a wrong number on the pad (taps) or the keyboard. */
async function wrongNumber(page: Page, card: Locator, answer: number, tap: boolean) {
  const value = String(answer + 1);
  if (tap) {
    const pad = card.locator('.kit-pad');
    for (const digit of value)
      await press(pad.getByRole('button', { name: digit, exact: true }), true);
    await press(pad.getByRole('button', { name: 'Xong' }), true);
  } else {
    await blur(page);
    await page.keyboard.type(value);
    await page.keyboard.press('Enter');
  }
}

type Expected =
  | { kind: 'number'; answer: number }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'choice'; index: number }
  | { kind: 'multi'; ids: string[]; all: string[] };

/** A wrong answer on a reasoning card (market / numberfort). */
async function wrongOnCard(page: Page, region: string, e: Expected, tap: boolean) {
  const card = page.locator(`.${region}-card`);
  if (e.kind === 'number') return wrongNumber(page, card, e.answer, tap);
  if (e.kind === 'verdict') return press(card.locator(`[data-verdict="${!e.answer}"]`), tap);
  if (e.kind === 'choice') {
    return press(card.locator('.kit-choices button').nth(e.index === 0 ? 1 : 0), tap);
  }
  const ids = e.ids.length < e.all.length ? e.all : e.all.slice(0, 1);
  for (const id of ids) await press(card.locator(`[data-choice="${id}"]`), tap);
  return press(card.locator('.kit-multi__done'), tap);
}

async function wrongWorkshop(page: Page, tap: boolean) {
  const s = await page.evaluate(() => window.__workshop?.state());
  if (!s) throw new Error('workshop state missing');
  if (s.station === 'fence') {
    await press(page.locator('.ws-side[role="button"]').first(), tap);
    for (let i = 0; i < 4 && !(await page.locator('.workshop-walk-next').isDisabled()); i++) {
      await press(page.locator('.workshop-walk-next'), tap);
    }
  }
  if (s.tiling) {
    await press(page.locator('.ws-cell').last(), tap);
    await press(page.locator('.ws-cell').first(), tap);
    await press(page.locator('.workshop-place-row'), tap);
  }
  const step = s.steps[s.stepIndex] ?? s.steps[0];
  if (!step) throw new Error('workshop step missing');
  const row = page.locator('.workshop-panel .kit-step').last();
  if (step.kind === 'number') return wrongNumber(page, row, step.answer, tap);
  if (step.kind === 'choice')
    return press(row.locator('.kit-choices button').nth(step.wrongIndex), tap);
  if (step.kind === 'verdict') return press(row.locator(`[data-verdict="${!step.answer}"]`), tap);
  if (step.kind === 'multi') {
    const options = row.locator('.kit-multi__option');
    const total = await options.count();
    const picks = step.indexes.length < total ? total : 1;
    for (let i = 0; i < picks; i++) await press(options.nth(i), tap);
    return press(row.locator('.kit-multi__done'), tap);
  }
  if (step.kind === 'order') {
    for (const tileIndex of [...step.answer].reverse()) {
      const label = step.tiles[tileIndex] as string;
      await press(
        row.locator('.kit-order__bank').getByRole('button', { name: label, exact: true }),
        tap,
      );
    }
    return press(row.locator('.kit-order__done'), tap);
  }
  if (step.kind === 'match') {
    const n = step.left.length;
    for (let i = 0; i < n; i++) {
      const right = step.right[((step.pairs[i] ?? 0) + 1) % n] as string;
      await press(
        row
          .locator('.kit-match__column')
          .first()
          .getByRole('button', { name: step.left[i] as string, exact: true }),
        tap,
      );
      await press(
        row.locator('.kit-match__column').nth(1).getByRole('button', { name: right, exact: true }),
        tap,
      );
    }
    return press(row.locator('.kit-match__done'), tap);
  }
  throw new Error(`workshop ${step.kind} step is not driven wrong here`);
}

async function wrongField(page: Page, tap: boolean) {
  let s = await page.evaluate(() => window.__field?.state());
  if (!s) throw new Error('field state missing');
  if (s.phase === 'planting') {
    if (tap) {
      for (let guard = 0; guard < 12; guard++) {
        const rows = await page.evaluate(() => window.__field?.openRows() ?? []);
        if (rows.length === 0) break;
        const point = await page.evaluate((id) => window.__field?.point(id), rows[0] as string);
        if (!point) throw new Error('no screen point for a field row');
        await page.touchscreen.tap(point.x, point.y);
      }
    } else {
      await blur(page);
      await page.keyboard.press('ArrowRight');
      for (let r = 0; r < s.rows; r++) {
        for (let k = 0; k < s.cols; k++) {
          await page.keyboard.press('Enter');
          if (k < s.cols - 1) await page.keyboard.press(r % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
        }
        if (r < s.rows - 1) await page.keyboard.press('ArrowDown');
      }
    }
    await page.waitForFunction(() => window.__field?.state().phase === 'answer');
    s = await page.evaluate(() => window.__field?.state());
    if (!s) throw new Error('field state missing');
  }
  if (s.type === 'equations') {
    const ids = await page.evaluate(() =>
      [...document.querySelectorAll('.field-answers [data-option]')].map(
        (e) => (e as HTMLElement).dataset.option as string,
      ),
    );
    const id = ids.find((x) => !s.correctOptions.includes(x)) ?? ids[0];
    await press(page.locator(`.field-answers [data-option="${id}"]`), tap);
    return press(page.getByRole('button', { name: 'Kiểm tra' }), tap);
  }
  const value = String(s.answer + 1);
  if (tap) {
    const pad = page.locator('.field-pad');
    for (const digit of value)
      await press(pad.getByRole('button', { name: digit, exact: true }), true);
    return press(pad.getByRole('button', { name: 'Xong' }), true);
  }
  await blur(page);
  await page.keyboard.type(value);
  return page.keyboard.press('Enter');
}

/** Drives one wrong answer so the explanation feedback shows. */
async function answerWrong(page: Page, region: string, tap: boolean) {
  if (region === 'workshop') return wrongWorkshop(page, tap);
  if (region === 'field') return wrongField(page, tap);
  const e = await page.evaluate(
    (r) =>
      r === 'market' ? window.__market?.state().expected : window.__numberfort?.state().expected,
    region,
  );
  if (
    !e ||
    (e.kind !== 'number' && e.kind !== 'verdict' && e.kind !== 'choice' && e.kind !== 'multi')
  ) {
    throw new Error(`${region} ${e?.kind ?? 'missing'} step is not driven wrong here`);
  }
  return wrongOnCard(page, region, e as Expected, tap);
}

for (const region of CHAIN) {
  test(`${region} panel fits without inner scrolling, asking, hint and wrong`, async ({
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
    if (WRONG.has(region)) {
      await page.setViewportSize({ width: 412, height: 839 });
      await page.waitForTimeout(150);
      await answerWrong(page, region, tap);
      const feedback = page.locator(`.${region}-panel .feedback`);
      await expect(feedback).toHaveClass(/gentle/);
      await expect(feedback).not.toHaveText('');
      await page.waitForTimeout(250);
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        await expectFits(page, region, 'wrong', width, height);
      }
    }
    expect(errors).toEqual([]);
  });
}
