// The forest clearing and the city street must stand in the room the cards leave
// free, and opening a hint must not flip either scene to another side. The forest
// is asked in all three kinds (share, pack and the fact family) on iPad and phone
// landscape frames; the city is checked through its first two hints.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own frames');
});

interface Seen {
  side: string;
  x: number;
  y: number;
  faults: string[];
}

/**
 * Where the forest clearing stands, and everything of it (the friends or baskets,
 * their counts and the fruit pile) that is cut off or behind a card.
 */
async function forestSeen(page: Page): Promise<Seen> {
  return page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('.forest-panel');
    if (!panel) throw new Error('no forest panel');
    const card = panel.getBoundingClientRect();
    const cards = [
      '.level-leave',
      '.level-zoom',
      '.forest-guide',
      '.forest-progress',
      '.forest-panel',
    ]
      .map((name) => ({ name, box: document.querySelector(name)?.getBoundingClientRect() }))
      .filter(({ box }) => box && box.height > 0);
    const dividend = Number(panel.dataset.dividend);
    const divisor = Number(panel.dataset.divisor);
    const groups = panel.dataset.kind === 'pack' ? dividend / divisor : divisor;
    const parts = [...document.querySelectorAll('.forest-chip')].map((chip, i) => ({
      name: `count ${i + 1}`,
      box: chip.getBoundingClientRect(),
    }));
    const faults: string[] = [];
    const points: { x: number; y: number }[] = [];
    for (const id of ['pile', ...Array.from({ length: groups }, (_, i) => `group:${i}`)]) {
      const at = window.__forest?.point(id);
      if (!at) {
        faults.push(`${id} not found`);
        continue;
      }
      points.push(at);
      parts.push({ name: id, box: new DOMRect(at.x - 5, at.y - 5, 10, 10) });
    }
    if (points.length === 0) throw new Error('no forest points');
    for (const { name, box } of parts) {
      if (box.left < 2 || box.top < 0 || box.right > innerWidth - 2 || box.bottom > innerHeight)
        faults.push(`${name} at the edge of the screen`);
      for (const { name: cardName, box: cardBox } of cards)
        if (
          cardBox &&
          box.left < cardBox.right &&
          cardBox.left < box.right &&
          box.top < cardBox.bottom &&
          cardBox.top < box.bottom
        )
          faults.push(`${name} behind ${cardName}`);
    }
    const x = points.reduce((sum, at) => sum + at.x, 0) / points.length;
    const y = points.reduce((sum, at) => sum + at.y, 0) / points.length;
    // Beside the panel every friend stands left of it (their middle may still
    // be below a short panel); below it the row spreads under the panel.
    const side =
      Math.max(...points.map((at) => at.x)) < card.left
        ? 'beside'
        : Math.min(...points.map((at) => at.y)) > card.bottom
          ? 'below'
          : 'other';
    return { side, x, y, faults };
  });
}

async function answerForest(page: Page): Promise<string> {
  const panel = page.locator('.forest-panel');
  const data = await panel.evaluate((el) => ({ ...(el as HTMLElement).dataset }));
  const dividend = Number(data.dividend);
  const divisor = Number(data.divisor);
  const quotient = dividend / divisor;
  const blanks =
    data.kind !== 'family'
      ? [quotient]
      : divisor === quotient
        ? [dividend, quotient]
        : [dividend, dividend, quotient, divisor];
  const pad = page.locator('.forest-panel .kit-pad');
  for (const value of blanks) {
    for (const digit of String(value))
      await pad.getByRole('button', { name: digit, exact: true }).click();
    await pad.getByRole('button', { name: 'Xong' }).click();
  }
  await expect(page.locator('.forest-next')).toBeVisible();
  return data.kind as string;
}

for (const frame of [
  { width: 1194, height: 834 },
  { width: 1080, height: 810 },
  { width: 1366, height: 1024 },
  { width: 667, height: 375 },
  { width: 693, height: 320 },
  { width: 812, height: 325 },
  { width: 844, height: 390 },
])
  test(`the forest clearing stays in sight and keeps its side at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await startPlaying(page);
    await page.evaluate(() => {
      window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field'] });
      // Pin Math.random immediately before entering, so every frame is dealt
      // the same share, pack and family rounds.
      let state = 20261228;
      Math.random = () => {
        state |= 0;
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      window.__game?.enterLevel('forest' as never);
    });
    await expect(page.locator('.forest-panel')).toBeVisible();

    const kinds: string[] = [];
    for (let round = 0; round < 3; round++) {
      await page.waitForTimeout(600);
      const kind = await page.locator('.forest-panel').getAttribute('data-kind');
      await expect.poll(async () => (await forestSeen(page)).faults, `${kind}, asking`).toEqual([]);
      const before = await forestSeen(page);
      for (let rung = 1; rung <= 3; rung++) {
        await page.locator('.forest-hint-button').click();
        await page.waitForTimeout(400);
      }
      await expect
        .poll(async () => (await forestSeen(page)).faults, `${kind}, after three hints`)
        .toEqual([]);
      const after = await forestSeen(page);
      expect(after.side, `${kind} side after three hints`).toBe(before.side);
      kinds.push(await answerForest(page));
      if (round < 2) await page.locator('.forest-next').click();
    }
    expect(new Set(kinds)).toEqual(new Set(['share', 'pack', 'family']));
  });

/** Where the city's chips stand, and on which side of the panel their middle lies. */
async function citySeen(page: Page): Promise<Seen> {
  return page.evaluate(() => {
    const card = document.querySelector('.city-panel')?.getBoundingClientRect();
    const boxes = [...document.querySelectorAll('.city-chip')].map((el) =>
      el.getBoundingClientRect(),
    );
    if (!card || boxes.length === 0) throw new Error('no city panel or no chips');
    const x = boxes.reduce((sum, b) => sum + b.x + b.width / 2, 0) / boxes.length;
    const y = boxes.reduce((sum, b) => sum + b.y + b.height / 2, 0) / boxes.length;
    const side =
      Math.max(...boxes.map((b) => b.right)) < card.left
        ? 'beside'
        : Math.min(...boxes.map((b) => b.top)) > card.bottom
          ? 'below'
          : 'other';
    return { side, x, y, faults: [] };
  });
}

for (const frame of [
  { width: 1194, height: 834 },
  { width: 1180, height: 820 },
  { width: 1080, height: 810 },
  { width: 1194, height: 810 },
])
  test(`the city keeps its side through two hints at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await startPlaying(page);
    await page.evaluate(async () => {
      window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] });
      await window.__game?.seedStageProgress('city', [2, 2, 2, 2, 2]);
      window.__game?.enterLevel('city' as never);
    });
    await expect(page.locator('.city-panel')).toBeVisible();
    await page.waitForTimeout(600);
    const before = await citySeen(page);
    for (let rung = 1; rung <= 2; rung++) {
      await page.locator('.city-hint-button').click();
      await page.waitForTimeout(400);
      const now = await citySeen(page);
      expect(now.side, `hint ${rung}`).toBe(before.side);
      expect(Math.abs(now.x - before.x), `hint ${rung} jump`).toBeLessThan(160);
    }
  });
