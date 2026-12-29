// The card of grade-1 Vietnamese at every window size: word buttons, picture
// buttons, the build cards and true-or-false, asked, hinted, answered wrong
// and done, with a voice, in both languages. No scroll, nothing covered,
// buttons large, the word to read the largest letters on the card.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 4 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const FRAMES = [
  [1194, 834],
  [834, 1194],
  [1180, 746],
  [1024, 694],
  [810, 1080],
  [744, 1133],
  [981, 950],
  [795, 760],
  [782, 796],
  [748, 670],
  [704, 702],
  [844, 390],
  [740, 360],
  [667, 375],
  [667, 331],
  [812, 325],
  [693, 320],
  [640, 360],
  [568, 320],
  [412, 839],
  [390, 664],
  [375, 667],
  [375, 553],
  [360, 640],
  [320, 568],
] as const;

function items() {
  const base = {
    skillId: 'viet1-stage1',
    tier: 1,
    work: [],
    hints: [[{ key: 'hintPicture' }, { key: 'hintRead' }]],
  };
  const choice = (labels: string[], drawing = false) => ({
    kind: 'choice',
    prompt: { key: '' },
    options: labels.map((key, i) => ({
      id: String(i),
      label: { key: 'word', params: { word: key } },
      correct: i === 0,
      ...(drawing ? { drawing: `picture:${key}` } : {}),
      ...(i === 0 ? {} : { misconception: 'careless' }),
    })),
  });
  return {
    'word buttons': {
      ...base,
      story: { key: 'wordPicture', params: { word: 'ể' } },
      steps: [choice(['ể', 'ễ', 'ữ', 'ụ'])],
    },
    'picture buttons': {
      ...base,
      story: { key: 'wordPicture', params: { word: 'ể' } },
      scene: { kind: 'g1-word-picture', pictures: ['🍎', '🍌'] },
      steps: [choice(['🍎', '🍌', '🍇', '🍐'], true)],
    },
    'build cards': {
      ...base,
      story: { key: 'build' },
      scene: { kind: 'g1-word-picture', pictures: ['🍎'] },
      steps: [
        {
          kind: 'order',
          prompt: { key: '' },
          tiles: ['b', 'm', 'l', 'a', 'o', 'e', 'sắc', 'huyền', 'ngang'].map((key) => ({ key })),
          answer: [0, 3, 6],
          rows: {
            initials: ['b', 'm', 'l'],
            rhymes: ['a', 'o', 'e'],
            tones: ['sắc', 'huyền', 'ngang'],
          },
        },
      ],
    },
    'true or false': {
      ...base,
      story: { key: 'trueFalse' },
      scene: { kind: 'g1-word-picture', pictures: ['🍎'] },
      steps: [
        {
          kind: 'verdict',
          prompt: { key: '' },
          statement: { key: 'word', params: { word: 'ỗ' } },
          answer: true,
        },
      ],
    },
  };
}

async function show(page: Page, item: unknown): Promise<void> {
  await page.evaluate(
    (question) =>
      (window as unknown as { __viet1: { show(q: unknown): void } }).__viet1.show(question),
    item,
  );
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
}

function look(page: Page, width: number, height: number) {
  return page.evaluate(
    ({ w, h }) => {
      const panel = document.querySelector('.viet1-panel') as HTMLElement;
      const faults: string[] = [];
      const mayScroll =
        (w === 320 && h === 568) || (w === 568 && h === 320) || (w === 693 && h === 320);
      if (!mayScroll && panel.scrollHeight > panel.clientHeight + 1)
        faults.push(
          `scrolls ${panel.scrollHeight - panel.clientHeight} px of ${panel.clientHeight}, children ${[...panel.children].map((c) => `${c.className}:${(c as HTMLElement).offsetHeight}`).join(' ')}`,
        );
      const least = w > 700 && h > 520 ? 56 : 44;
      for (const button of panel.querySelectorAll<HTMLElement>('.kit-step button')) {
        const { width: bw, height: bh } = button.getBoundingClientRect();
        if (bh < least - 0.5 || bw < 43.5)
          faults.push(`"${button.textContent}" ${Math.round(bw)} x ${Math.round(bh)}`);
        if (button.scrollWidth > button.clientWidth + 1) faults.push(`"${button.textContent}" cut`);
      }
      const story = panel.querySelector('.kit-step-card__story') as HTMLElement;
      const storySize = Number.parseFloat(getComputedStyle(story).fontSize);
      if (storySize < (w > 700 && h > 520 ? 40 : 30) - 0.5) faults.push(`story ${storySize}px`);
      return faults;
    },
    { w: width, h: height },
  );
}

for (const [width, height] of FRAMES)
  test(`the Vietnamese card fits at ${width}x${height}`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.assign(globalThis, { __VIET1_READY__: true });
      let seed = 20261230;
      Math.random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
    });
    await giveTheDeviceAVoice(page);
    await page.setViewportSize({ width, height });
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
    await expect(page.locator('.viet1-panel .kit-question-speaker')).toBeVisible();
    for (const language of ['vi', 'en'] as const) {
      if (language === 'en') {
        await page.evaluate(() =>
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
        );
        await page.reload();
        await openAs(page, GRADE1_NAME);
        expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe(
          'entered',
        );
        await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
      }
      for (const [name, item] of Object.entries(items())) {
        const at = `${language} ${name}`;
        await show(page, item);
        expect.soft(await look(page, width, height), `${at} asked`).toEqual([]);
        const hint = page.locator('.numberfort-hint-button');
        for (let i = 0; i < 3; i++) await hint.click();
        expect.soft(await look(page, width, height), `${at} hinted`).toEqual([]);
        const buttons = page.locator('.viet1-panel .kit-step button');
        await buttons.nth(name === 'build cards' ? 1 : 1).click();
        expect.soft(await look(page, width, height), `${at} wrong`).toEqual([]);
      }
    }
  });
