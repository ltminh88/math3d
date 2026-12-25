// The city prompt on a narrow upright phone, long answers that must not stand in
// pairs, and the valley round card clear of its question panel.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openChallengeRound } from './open-challenge-round';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
});

const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const next = (left: number): void => {
          if (left) requestAnimationFrame(() => next(left - 1));
          else done();
        };
        next(4);
      }),
  );

test('the city windows prompt stays whole and a floor stays tall enough to tap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await startPlaying(page);
  await page.evaluate(async () => {
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] });
    await window.__game?.seedStageProgress('city', [2, 2, 2, 2, 2]);
    let state = 6004;
    Math.random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    window.__game?.enterLevel('city' as never);
  });
  await expect(page.locator('.city-panel')).toBeVisible();
  const first = await page.evaluate(() => window.__city?.state());
  await page.locator(`.city-choices [data-value="${first?.product}"]`).click();
  await expect(page.locator('.city-next')).toBeVisible();
  await page.waitForTimeout(700);
  await page.locator('.city-next').click();
  await expect.poll(() => page.evaluate(() => window.__city?.state().kind)).toBe('windows');

  const measure = async (state: string) => {
    await settle(page);
    const seen = await page.evaluate(() => {
      const prompt = document.querySelector('.city-panel .question-intro') as HTMLElement;
      const panel = document.querySelector('.city-panel') as HTMLElement;
      const box = prompt.getBoundingClientRect();
      const panelBox = panel.getBoundingClientRect();
      const floors = [0, 1].map((f) => window.__city?.point(`floor:${f}`)?.y ?? 0);
      return {
        display: getComputedStyle(prompt).display,
        text: prompt.textContent?.trim() ?? '',
        whole:
          box.height > 0 &&
          box.top >= panelBox.top - 1 &&
          box.bottom <= panelBox.bottom + 1 &&
          box.left >= panelBox.left - 1 &&
          box.right <= panelBox.right + 1 &&
          prompt.scrollHeight <= prompt.clientHeight + 1,
        floor: (floors[0] ?? 0) - (floors[1] ?? 0),
      };
    });
    expect(seen.display, `prompt shown while ${state}`).not.toBe('none');
    expect(seen.text, `prompt words while ${state}`).toContain('cửa sổ');
    expect(seen.whole, `prompt whole while ${state}`).toBe(true);
    expect(seen.floor, `one floor while ${state}`).toBeGreaterThanOrEqual(16);
  };

  await measure('asking');
  for (let hint = 1; hint <= 3; hint++) {
    await page.locator('.city-hint-button').click();
    await measure(`hint ${hint} is open`);
  }
  const product = (await page.evaluate(() => window.__city?.state().product)) ?? 0;
  const type = async (value: number) => {
    for (const digit of String(value))
      await page.locator('.city-panel .kit-pad').getByRole('button', { name: digit }).click();
    await page.locator('.city-panel .kit-pad__key--ok').click();
    await settle(page);
  };
  await type(product + 1);
  await measure('the answer is wrong');
  await type(product);
  await expect(page.locator('.city-next')).toBeVisible();
  await measure('the round is solved');
});

const longAnswerFaults = (page: Page, panelSelector: string) =>
  page.evaluate((selector) => {
    const panel = document.querySelector(selector) as HTMLElement;
    const choices = panel.querySelector('.kit-choices--sentences') as HTMLElement | null;
    if (!choices) return { missing: true, broken: [] as string[], tallerBy: 0 };
    const broken: string[] = [];
    for (const button of choices.querySelectorAll('button')) {
      const node = button.firstChild;
      if (!node) continue;
      const text = node.textContent ?? '';
      for (const match of text.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const tops = [...range.getClientRects()].map((r) => Math.round(r.top));
        if (new Set(tops).size > 1) broken.push(match[0]);
      }
    }
    const height = panel.getBoundingClientRect().height;
    const style = document.createElement('style');
    style.textContent = '.kit-choices__pair { display: contents !important; }';
    document.head.append(style);
    const unpaired = panel.getBoundingClientRect().height;
    style.remove();
    return { missing: false, broken, tallerBy: height - unpaired };
  }, panelSelector);

test('four long answers do not stand in pairs on phones', async ({ page }) => {
  for (const lang of ['vi', 'en'] as const) {
    const labels =
      lang === 'vi'
        ? [
            '15 nhóm, còn thừa 5',
            '16 nhóm, còn thừa 5',
            '15 nhóm, còn thừa 1',
            '14 nhóm, còn thừa 11',
          ]
        : [
            '15 groups, 5 left over',
            '16 groups, 5 left over',
            '15 groups, 1 left over',
            '14 groups, 11 left over',
          ];
    await page.setViewportSize({ width: 375, height: 667 });
    await openLevel(page, 'garden', lang);
    await page.evaluate(() => window.__levelSweep?.present('unknown-mul-div', 1, 1));
    await settle(page);
    await page.evaluate((words) => {
      const choices = document.querySelector('.garden-panel .kit-choices') as HTMLElement;
      choices.classList.add('kit-choices--sentences');
      [...choices.querySelectorAll('button')].forEach((button, i) => {
        button.textContent = words[i] ?? '';
      });
    }, labels);
    await settle(page);
    const garden = await longAnswerFaults(page, '.garden-panel');
    expect(garden.missing, `long garden answers in ${lang}`).toBe(false);
    expect(garden.broken, `garden words broken in ${lang}`).toEqual([]);
    expect(garden.tallerBy, `garden panel taller in ${lang}`).toBeLessThanOrEqual(1);
    await page.locator('.level-leave').click();
    await page.waitForTimeout(500);

    // The challenge is reached in Vietnamese; the long labels above are what is measured.
    await page.addInitScript(() =>
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })),
    );
    await openChallengeRound(page, 'tower');
    await page.evaluate((words) => {
      let choices = document.querySelector('.reasoning-round .kit-choices') as HTMLElement | null;
      if (!choices) {
        // This challenge may ask with a multi-select or a verdict; stand four
        // buttons as the four-choice set whose rows are being measured.
        const host = document.querySelector(
          '.reasoning-round .kit-multi, .reasoning-round .kit-verdict, .reasoning-round .kit-pad',
        ) as HTMLElement;
        choices = document.createElement('div');
        choices.className = 'kit-choices';
        const buttons = [...host.querySelectorAll('button')].slice(0, 4);
        while (buttons.length < 4) buttons.push(document.createElement('button'));
        for (const row of [buttons.slice(0, 2), buttons.slice(2)]) {
          const pair = document.createElement('div');
          pair.className = 'kit-choices__pair';
          pair.append(...row);
          choices.append(pair);
        }
        host.replaceWith(choices);
      }
      choices.classList.add('kit-choices--sentences');
      [...choices.querySelectorAll('button')].forEach((button, i) => {
        button.textContent = words[i] ?? '';
      });
    }, labels);
    for (const [width, height] of [
      [640, 360],
      [667, 375],
    ] as const) {
      await page.setViewportSize({ width, height });
      await settle(page);
      const challenge = await longAnswerFaults(page, '.reasoning-round');
      expect(challenge.missing, `long challenge answers at ${width}x${height} in ${lang}`).toBe(
        false,
      );
      expect(challenge.broken, `challenge words broken at ${width}x${height} in ${lang}`).toEqual(
        [],
      );
      expect(
        challenge.tallerBy,
        `challenge panel taller at ${width}x${height} in ${lang}`,
      ).toBeLessThanOrEqual(1);
    }
    await page.locator('.level-leave').click();
    await page.waitForTimeout(500);
  }
});

test('the valley round card does not touch the question panel', async ({ page }) => {
  for (const lang of ['vi', 'en'] as const) {
    await openLevel(page, 'valley', lang);
    for (const [width, height] of [
      [568, 320],
      [640, 360],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.__levelSweep?.present('geo-shape-classify', 1, 1));
      await settle(page);
      const overlap = await page.evaluate(() => {
        const card = document.querySelector('.valley-progress')?.getBoundingClientRect();
        const panel = document.querySelector('.valley-panel')?.getBoundingClientRect();
        if (!card || !panel) throw new Error('valley card or panel missing');
        return {
          x: Math.min(card.right, panel.right) - Math.max(card.left, panel.left),
          y: Math.min(card.bottom, panel.bottom) - Math.max(card.top, panel.top),
        };
      });
      expect(
        overlap.x <= 0 || overlap.y <= 0,
        `round card clear at ${width}x${height} in ${lang}: ${JSON.stringify(overlap)}`,
      ).toBe(true);
    }
    await page.locator('.level-leave').click();
    await page.waitForTimeout(500);
  }
});
