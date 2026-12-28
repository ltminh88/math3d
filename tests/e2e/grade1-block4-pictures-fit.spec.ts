// The pictures of block 4 — bundles joining and gone, the column sum with its
// bundles beside it at both steps, the bar joining, taken away and compared,
// and the picture that only comes with a hint at the higher tiers — on the
// frames a child may hold, in both languages: the card never scrolls, opening
// every hint does not move the answer pad by more than 3 px, and the digits of
// the column sum stand at a readable size in the level and in the practice box.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

/** Frame, and the smallest the column digits may stand on it, in CSS px. */
const FRAMES = [
  [1194, 834, 24],
  [1024, 694, 18],
  [834, 1194, 24],
  [667, 375, 14],
  [375, 667, 18],
] as const;

/** The sideways phone the longest story is also measured on. */
const LONGEST_FRAME = [740, 360, 14] as const;

const COLUMN = {
  skillId: 'g1-column-sums',
  tier: 1,
  story: { key: 'add100', params: { a: 45, b: 54 } },
  steps: [
    { kind: 'number', prompt: { key: 'resultOnes' }, answer: 9 },
    { kind: 'number', prompt: { key: 'resultTens' }, answer: 9 },
  ],
  work: [],
  scene: { kind: 'g1-column-sum', op: '+', top: 45, bottom: 54, bundles: true },
  hints: [
    [{ key: 'lookStraightColumns' }, { key: 'planRightToLeft' }],
    [{ key: 'lookTensColumn' }, { key: 'planAddTens' }],
  ],
  numbers: '45+54',
} as const;

const DAD_OLDER = {
  skillId: 'g1-word-problems-100',
  story: { key: 'dadOlder', params: { a: 43, b: 3 } },
  steps: [{ kind: 'number', prompt: { key: '' }, answer: 46 }],
  work: [],
  hints: [[{ key: 'lookOlder' }, { key: 'planOlder' }]],
  numbers: '43+3',
} as const;
const DAD_BAR = {
  kind: 'g1-two-part-bar',
  mode: 'compare',
  first: 46,
  second: 43,
  unknown: 'first',
} as const;

interface Picture {
  readonly name: string;
  readonly item: unknown;
  readonly drawn: string;
  readonly count: number;
  /** The picture waits for the second hint instead of standing from the start. */
  readonly atHint?: boolean;
  /** The longest story of one language only, where the two languages differ. */
  readonly lang?: 'vi' | 'en';
  /** The ones digit to type to reach the column sum's second step. */
  readonly secondStep?: string;
  readonly digits?: boolean;
}

const PICTURES: readonly Picture[] = [
  {
    name: 'bundles joining',
    item: {
      skillId: 'g1-round-tens',
      tier: 1,
      story: { key: 'add100', params: { a: 40, b: 50 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 90 }],
      work: [],
      scene: { kind: 'g1-bundles', tens: 4, ones: 0, second: { tens: 5, ones: 0, way: 'join' } },
      hints: [[{ key: 'lookBundlesJoin' }, { key: 'planAddRoundTens', params: { x: 4, y: 5 } }]],
      numbers: '40+50',
    },
    drawn: '.math1-panel .g1-bundle',
    count: 9,
  },
  {
    name: 'bundles gone',
    item: {
      skillId: 'g1-round-tens',
      tier: 1,
      story: { key: 'subtract100', params: { a: 90, b: 50 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 40 }],
      work: [],
      scene: { kind: 'g1-bundles', tens: 9, ones: 0, second: { tens: 5, ones: 0, way: 'gone' } },
      hints: [
        [{ key: 'lookBundlesGone' }, { key: 'planSubtractRoundTens', params: { x: 9, y: 5 } }],
      ],
      numbers: '90−50',
    },
    drawn: '.math1-panel .g1-bundle',
    count: 9,
  },
  {
    name: 'the column sum with bundles, both steps',
    item: COLUMN,
    drawn: '.math1-panel .ds-highlight',
    count: 1,
    secondStep: '9',
    digits: true,
  },
  {
    name: 'the bar joining',
    item: {
      skillId: 'g1-word-problems-100',
      tier: 1,
      story: { key: 'gardenTrees', params: { a: 60, b: 39 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 99 }],
      work: [],
      scene: { kind: 'g1-two-part-bar', mode: 'join', first: 60, second: 39, unknown: 'total' },
      hints: [[{ key: 'lookBarParts' }, { key: 'planJoinParts' }]],
      numbers: '60+39',
    },
    drawn: '.math1-panel .g1-bar__part',
    count: 2,
  },
  {
    name: 'the bar taken away',
    item: {
      skillId: 'g1-word-problems-100',
      tier: 1,
      story: { key: 'treeOranges', params: { a: 87, b: 54 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 33 }],
      work: [],
      scene: { kind: 'g1-two-part-bar', mode: 'take', first: 33, second: 54, unknown: 'first' },
      hints: [[{ key: 'lookOranges' }, { key: 'planOranges' }]],
      numbers: '87−54',
    },
    drawn: '.math1-panel .g1-bar__part--taken',
    count: 1,
  },
  {
    name: 'the bars compared',
    item: { ...DAD_OLDER, tier: 1, scene: DAD_BAR },
    drawn: '.math1-panel .g1-bar__part',
    count: 2,
  },
  {
    name: 'the compared bars at the second hint, tier 2',
    item: { ...DAD_OLDER, tier: 2, hintScene: DAD_BAR },
    drawn: '.math1-panel .g1-bar__part',
    count: 2,
    atHint: true,
  },
  {
    // The longest story a child meets at tier 2 in Vietnamese, its bar waiting
    // for the second hint: the story stands in the bar's room until then.
    name: 'the longest story at the second hint, tier 2',
    lang: 'vi',
    item: {
      skillId: 'g1-word-problems-100',
      tier: 2,
      story: { key: 'treeOranges', params: { a: 69, b: 26 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 43 }],
      work: [],
      hintScene: { kind: 'g1-two-part-bar', mode: 'take', first: 43, second: 26, unknown: 'first' },
      hints: [[{ key: 'lookOranges' }, { key: 'planOranges' }]],
      numbers: '69−26',
    },
    drawn: '.math1-panel .g1-bar__part',
    count: 2,
    atHint: true,
  },
  {
    // The longest story a child meets at tier 2 in English, likewise.
    name: 'the longest story at the second hint, tier 2',
    lang: 'en',
    item: {
      skillId: 'g1-word-problems-100',
      tier: 2,
      story: { key: 'gardenTrees', params: { a: 30, b: 30 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 60 }],
      work: [],
      hintScene: { kind: 'g1-two-part-bar', mode: 'join', first: 30, second: 30, unknown: 'total' },
      hints: [[{ key: 'lookBarParts' }, { key: 'planJoinParts' }]],
      numbers: '30+30',
    },
    drawn: '.math1-panel .g1-bar__part',
    count: 2,
    atHint: true,
  },
  {
    name: 'the known bundles at the second hint, tier 3',
    item: {
      skillId: 'g1-two-digit-one-digit',
      tier: 3,
      story: { key: 'addMissingSecond', params: { a: 45, c: 49 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 4 }],
      work: [],
      hintScene: { kind: 'g1-bundles', tens: 4, ones: 5 },
      hints: [
        [{ key: 'lookMissingOnes' }, { key: 'planMissingAddOnes', params: { a: 45, c: 49 } }],
      ],
      numbers: '45+4',
    },
    drawn: '.math1-panel .g1-bundle',
    count: 4,
    atHint: true,
  },
];

async function openMath1(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

/** The column digits as they stand on the glass: font size times the svg's scale. */
async function digitPx(page: Page, root: string): Promise<number> {
  return page.evaluate((selector) => {
    const svg = document.querySelector(`${selector} svg.dialog-scene--column-calc`);
    const digit = svg?.querySelector('.ds-label.ds-digit');
    if (!svg || !digit) return -1;
    const box = svg.getBoundingClientRect();
    const view = (svg as SVGSVGElement).viewBox.baseVal;
    const scale = Math.min(box.width / view.width, box.height / view.height);
    return Number.parseFloat(getComputedStyle(digit).fontSize) * scale;
  }, root);
}

async function faultsOf(
  page: Page,
  where: string,
  padBefore: { x: number; y: number } | null,
  digitFloor: number | null,
): Promise<string[]> {
  const faults: string[] = [];
  const pad = page.locator('.math1-panel .kit-pad__key:visible').first();
  const after = await pad.boundingBox();
  if (!padBefore || !after) faults.push(`${where}: the pad is not on the glass`);
  else {
    const jump = Math.max(Math.abs(after.x - padBefore.x), Math.abs(after.y - padBefore.y));
    if (jump > 3) faults.push(`${where}: the pad jumps ${jump.toFixed(1)} px`);
  }
  const scroll = await page.evaluate(() => {
    const panel = document.querySelector('.math1-panel');
    return panel ? panel.scrollHeight - panel.clientHeight : -1;
  });
  if (scroll > 1) faults.push(`${where}: the card scrolls ${scroll} px`);
  if (digitFloor !== null) {
    const px = await digitPx(page, '.math1-panel');
    if (px < digitFloor)
      faults.push(`${where}: column digits stand ${px.toFixed(1)} px, under ${digitFloor}`);
  }
  return faults;
}

/** Opens one hint rung and lets the card settle, as the in-page sweeps drive it. */
async function openHint(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        document.querySelector<HTMLElement>('.numberfort-hint-button')?.click();
        requestAnimationFrame(() => requestAnimationFrame(() => done()));
      }),
  );
}

for (const lang of ['vi', 'en'] as const)
  test(`block 4 pictures fit every frame and the pad stays put (${lang})`, async ({ page }) => {
    await openMath1(page, lang);
    const faults: string[] = [];
    for (const [width, height, digitFloor] of [...FRAMES, LONGEST_FRAME]) {
      await page.setViewportSize({ width, height });
      for (const picture of PICTURES) {
        if (picture.lang && picture.lang !== lang) continue;
        // The sideways phone frame is for the longest story alone.
        if (width === LONGEST_FRAME[0] && !picture.lang) continue;
        await page.evaluate(
          (question) =>
            (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
          picture.item,
        );
        const where = `${width}x${height} ${picture.name}`;
        if (picture.atHint) await expect(page.locator(picture.drawn).first()).toBeHidden();
        else await expect(page.locator(picture.drawn)).toHaveCount(picture.count);
        const pad = page.locator('.math1-panel .kit-pad__key:visible').first();
        await expect(pad).toBeVisible();
        const before = await pad.boundingBox();
        for (let rung = 1; rung <= 3; rung++) {
          await openHint(page);
          if (picture.atHint && rung === 2)
            await expect(page.locator(picture.drawn)).toHaveCount(picture.count);
        }
        faults.push(...(await faultsOf(page, where, before, picture.digits ? digitFloor : null)));
        if (picture.secondStep) {
          await page.evaluate((digit) => {
            const row = document.querySelector('.math1-panel .kit-step:last-child');
            const key = [...(row?.querySelectorAll('.kit-pad__key') ?? [])].find(
              (one) => one.textContent === digit,
            ) as HTMLElement | undefined;
            key?.click();
            row?.querySelector<HTMLElement>('.kit-pad__key--ok')?.click();
          }, picture.secondStep);
          await expect(page.locator(picture.drawn)).toHaveCount(picture.count);
          await expect(pad).toBeVisible();
          const step2Before = await pad.boundingBox();
          for (let rung = 1; rung <= 3; rung++) await openHint(page);
          faults.push(...(await faultsOf(page, `${where}, second step`, step2Before, digitFloor)));
        }
      }
    }
    expect(faults, `${faults.length} faults`).toEqual([]);
  });

for (const lang of ['vi', 'en'] as const)
  test(`the column sum in the practice box fits, digits readable (${lang})`, async ({ page }) => {
    await page.addInitScript((language) => {
      Object.assign(globalThis, { __MATH1_READY__: true });
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
    }, lang);
    await giveTheDeviceAVoice(page, true);
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    await page.evaluate(async () => {
      await window.__game?.seedFactStats({ 'sk:g1-column-sums': { box: 1 } });
      await window.__game?.seedStageProgress('math1', [1]);
    });
    await page.locator('#english-home-daily').tap();
    await waitDialogSettled(page);
    await page.waitForFunction(() => '__daily' in window);
    await expect
      .poll(async () => page.evaluate(() => window.__daily?.state()?.skillId ?? ''))
      .toBe('g1-column-sums');
    await expect(page.locator('#dialog-content svg.dialog-scene--column-calc')).toBeVisible();
    const faults: string[] = [];
    for (const [width, height, digitFloor] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const where = `${width}x${height} practice box`;
      const px = await digitPx(page, '#dialog-content');
      if (px < digitFloor)
        faults.push(`${where}: column digits stand ${px.toFixed(1)} px, under ${digitFloor}`);
      const scroll = await page.evaluate(() => {
        const content = document.getElementById('dialog-content');
        return content ? content.scrollHeight - content.clientHeight : -1;
      });
      if (scroll > 1) faults.push(`${where}: the box scrolls ${scroll} px`);
    }
    expect(faults, `${faults.length} faults`).toEqual([]);
  });
