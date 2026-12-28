// A two-step typed question ("7 gồm 3 và mấy?", then another split of 7): the second
// step must not push the card into scrolling, move the number pad under the child's
// finger, or shrink the things to touch under a finger. The step already done leaves
// the pad's column, and the box the digits stand in stands beside the step's words.
// Beside it: the choose-the-picture question stands five and three, and the recount
// button goes away when the third hint clears every number.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const SCREENS = [
  [1194, 834],
  [834, 1194],
  [1024, 694],
  [795, 834],
  [1007, 601],
  [412, 839],
  [375, 667],
  [844, 390],
  [667, 375],
] as const;

async function openMath1(page: Page, lang = 'vi'): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await giveTheDeviceAVoice(page);
  await page.setViewportSize({ width: 1194, height: 834 });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

interface Seen {
  state: string;
  scrollY: number;
  scrollX: number;
  padTop: number;
  keyMin: number;
  groundMin: number;
  displayWidth: number;
  displayBesidePrompt: boolean;
}

/** One frame, both tiers, every state, driven in the page as the sweep drives it. */
function twoStepStatesInPage(): Seen[] {
  const hook = (
    window as unknown as {
      __levelSweep: {
        present(s: string, seed: number, tier: number): { kind: string; answer?: number }[];
      };
    }
  ).__levelSweep;
  const panel = () => document.querySelector('.math1-panel') as HTMLElement;
  const seen: Seen[] = [];
  const record = (state: string) => {
    const root = panel();
    const keys = [...root.querySelectorAll('.kit-step:last-child .kit-pad__key')];
    const grounds = [...root.querySelectorAll('.g1-thing__ground')];
    const display = root
      .querySelector('.kit-step:last-child .kit-pad__display')
      ?.getBoundingClientRect();
    const prompt = root
      .querySelector('.kit-step:last-child .kit-step__prompt')
      ?.getBoundingClientRect();
    seen.push({
      state,
      scrollY: root.scrollHeight - root.clientHeight,
      scrollX: root.scrollWidth - root.clientWidth,
      padTop: keys[0]?.getBoundingClientRect().y ?? -1,
      keyMin: Math.min(
        ...keys.map((key) => {
          const r = key.getBoundingClientRect();
          return Math.min(r.width, r.height);
        }),
      ),
      groundMin: grounds.length
        ? Math.min(...grounds.map((ground) => ground.getBoundingClientRect().width))
        : 0,
      displayWidth: display?.width ?? 0,
      displayBesidePrompt: Boolean(
        display &&
          prompt &&
          Math.abs(display.y + display.height / 2 - (prompt.y + prompt.height / 2)) <
            Math.max(display.height, prompt.height) / 2,
      ),
    });
  };
  const click = (el: Element | null | undefined) => (el as HTMLElement | null)?.click();
  const type = (value: number) => {
    const row = panel().querySelector('.kit-step:last-child') as HTMLElement;
    for (const digit of String(value))
      click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === digit));
    click(row.querySelector('.kit-pad__key--ok'));
  };
  for (const tier of [2, 3]) {
    const steps = hook.present('g1-how-many-and', 7, tier);
    record(`t${tier} asking-step1`);
    for (let rung = 1; rung <= 3; rung++) {
      click(document.querySelector('.numberfort-hint-button'));
      record(`t${tier} hint${rung}-step1`);
    }
    type((steps[0]?.answer ?? 0) + 1);
    record(`t${tier} wrong-step1`);
    type(steps[0]?.answer ?? 0);
    record(`t${tier} asking-step2`);
    for (let rung = 1; rung <= 3; rung++) {
      click(document.querySelector('.numberfort-hint-button'));
      record(`t${tier} hint${rung}-step2`);
    }
    type((steps[1]?.answer ?? 0) + 1);
    record(`t${tier} wrong-step2`);
  }
  return seen;
}

for (const lang of ['vi', 'en'])
  test(`the two-step typed card fits and the pad stands still (${lang})`, async ({ page }) => {
    await openMath1(page, lang);
    const faults: string[] = [];
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      const states = await page.evaluate(twoStepStatesInPage);
      const groundFloor = width >= 701 ? 55.5 : 43.5;
      for (const tier of [2, 3]) {
        const mine = states.filter((state) => state.state.startsWith(`t${tier} `));
        const padTop = mine[0]?.padTop ?? -1;
        for (const seen of mine) {
          const where = `${width}x${height} ${seen.state}`;
          if (seen.scrollY > 1) faults.push(`${where}: scrolls ${seen.scrollY}px`);
          if (seen.scrollX > 1) faults.push(`${where}: scrolls sideways ${seen.scrollX}px`);
          if (seen.keyMin < 43.5) faults.push(`${where}: a key is ${seen.keyMin.toFixed(1)}px`);
          if (seen.groundMin < groundFloor)
            faults.push(`${where}: a thing's ground is ${seen.groundMin.toFixed(1)}px`);
          if (Math.abs(seen.padTop - padTop) > 1)
            faults.push(`${where}: the pad moved ${(seen.padTop - padTop).toFixed(1)}px`);
          if (seen.state.endsWith('asking-step2')) {
            if (!seen.displayBesidePrompt)
              faults.push(`${where}: the digit box is not beside the step's words`);
            if (seen.displayWidth > 84)
              faults.push(`${where}: the digit box is ${Math.round(seen.displayWidth)}px wide`);
          }
        }
      }
    }
    expect(faults.slice(0, 200), `${faults.length} faults`).toEqual([]);
  });

test('the choose-the-picture answers stand five and three', async ({ page }) => {
  await openMath1(page);
  const pictures = (n: number) =>
    Array.from({ length: n }, (_, i) => `${i === 5 ? '\n' : i === 0 ? '' : ' '}🐦`).join('');
  await page.evaluate(
    (question) => {
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question);
    },
    {
      skillId: 'g1-count-to-10',
      tier: 2,
      story: { key: 'Hình nào có đúng 8 con chim?' },
      steps: [
        {
          kind: 'choice',
          prompt: { key: '' },
          options: [6, 8, 10].map((n) => ({
            id: String(n),
            label: { key: pictures(n) },
            correct: n === 8,
          })),
        },
      ],
      work: [],
      hints: [[{ key: 'Đếm từng hình nhé.' }, { key: 'Hình nào đếm ra 8 thì chọn.' }]],
    },
  );
  const faults: string[] = [];
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    const lines = await page.evaluate(() =>
      [...document.querySelectorAll('.math1-panel .kit-choices button')].map((button) => {
        const node = [...button.childNodes].find((one) => one.nodeType === 3);
        if (!node) return [];
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()]
          .filter((r) => r.width > 0)
          .map((r) => Math.round(r.width));
      }),
    );
    const eight = lines[1] ?? [];
    if (eight.length !== 2)
      faults.push(`${width}x${height}: 8 birds stand in ${eight.length} lines (${eight})`);
    else if (eight[0] && eight[1] && Math.abs(eight[0] / eight[1] - 5 / 3) > 0.35)
      faults.push(`${width}x${height}: 8 birds stand ${eight[0]} over ${eight[1]}, not 5 over 3`);
  }
  expect(faults).toEqual([]);
});

test('the recount button goes away when the third hint clears the numbers', async ({ page }) => {
  await openMath1(page);
  await page.evaluate(() => {
    (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show({
      skillId: 'g1-take-some-away',
      tier: 1,
      story: { key: 'Có 7 quả táo, lấy đi 2 quả. Còn mấy quả?' },
      steps: [
        {
          kind: 'choice',
          prompt: { key: '' },
          options: [4, 5, 6].map((n) => ({
            id: String(n),
            label: { key: String(n) },
            correct: n === 5,
          })),
        },
      ],
      work: [],
      scene: { kind: 'g1-take-away', thing: 'apple', count: 7, taken: 2 },
      hints: [[{ key: 'Nhìn quả sắp đi nhé.' }, { key: 'Đếm quả còn lại nhé.' }]],
    });
  });
  const things = page.locator('.math1-panel .g1-thing');
  await expect(things).toHaveCount(7);
  await things.nth(0).tap();
  await things.nth(1).tap();
  const recount = page.locator('.math1-panel .g1-recount');
  await expect(recount).toBeVisible();
  for (let rung = 1; rung <= 3; rung++) await page.locator('.numberfort-hint-button').click();
  await expect(recount).toBeHidden();
  expect(await page.locator('.math1-panel .g1-thing__number').allTextContents()).toEqual(
    Array(7).fill(''),
  );
});
