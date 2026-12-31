// A wrong answer opens a remark ("Chưa đúng rồi…"). In a panel docked at the bottom of the window it
// stood under the answers and pushed all of them up by 21 to 49 px, while the finger was already on
// its way to the next one. Here each level of the older child's map asks one question in windows of
// every kind that docks its panel, and in some where the panel hangs from the top and grows the
// other way. It is answered wrong with real taps: no button may move, and the whole remark has to
// be in sight. The valley, and the forest on a phone held sideways, open their hint without moving
// a button as well. (Column sums, tile boards and iPads held sideways:
// ipad-answers-stay-under-the-finger.spec.ts; the question that ends a run:
// answers-stay-in-the-extra-question.spec.ts.)
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

type Question = readonly [skill: string, seed: number, tier: 1 | 2 | 3];
/** What each level is asked. The levels of the times tables ask what their run opens with. */
const QUESTION = {
  field: null,
  forest: null,
  city: null,
  tower: null,
  garden: ['add-sub-bar-model-wp', 2, 1],
  valley: ['geo-midpoint-length', 1, 2],
  workshop: ['meas-len-add-sub', 1, 2],
  cave: ['wp-unit-then-times', 1, 3],
  market: ['clock-read-hour-half', 5, 2],
  numberfort: ['num-read-write-1000', 1, 1],
} satisfies Record<string, Question | null>;
type Level = keyof typeof QUESTION;
const EVERY_LEVEL = Object.keys(QUESTION) as Level[];
/** Their panels are docked at the bottom of low, wide windows too. */
const TIMES_TABLES: Level[] = ['forest', 'city', 'tower'];

type Size = readonly [width: number, height: number];
const WINDOWS: Record<string, (readonly [Size, Level[]])[]> = {
  'upright phones': [
    [[390, 797], EVERY_LEVEL],
    [[360, 616], TIMES_TABLES],
  ],
  'near-square windows': [
    [[704, 786], EVERY_LEVEL],
    // Higher than that, and wider than high: these panels hang from the top.
    [
      [981, 950],
      ['forest', 'city', 'valley'],
    ],
  ],
  'upright iPads': [
    [[834, 1170], EVERY_LEVEL],
    // Beside another app.
    [
      [504, 1087],
      ['field', 'market', 'workshop', 'numberfort'],
    ],
    [[504, 1194], ['market']],
  ],
  'wide windows and phones held sideways': [
    [[1280, 720], TIMES_TABLES],
    [[844, 390], ['forest']],
    [[568, 320], ['forest']],
    // The panel hangs beside the board: the row with the bulb and the two arrows has to stay.
    [[1194, 810], ['valley']],
    [[1024, 744], ['valley']],
  ],
};
const hintStaysToo = (level: Level, [width, height]: Size): boolean =>
  level === 'valley' || (level === 'forest' && width > height && height < 520);

/** A tap lands where it was aimed: nothing moves by more than a hair. */
const A_HAIR = 2;

async function enter(page: Page, level: Level): Promise<void> {
  if (await page.evaluate(() => window.__game?.levelRunning())) {
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  expect(await page.evaluate((l) => window.__game?.enterLevel(l), level)).toBe('entered');
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

/** Asks the question and marks what makes a wrong answer, first tap to last. */
function askInPage({ level, question }: { level: string; question: Question | null }): number {
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  const all = (selector: string) => [...panel.querySelectorAll<HTMLElement>(selector)];
  const key = (digit: number) =>
    all('.kit-pad__key').find((k) => k.textContent?.trim() === String(digit));
  let taps: (HTMLElement | undefined)[] = [];
  if (question) {
    const [step] = window.__levelSweep?.present(...question) ?? [];
    if (step?.kind !== 'choice') throw new Error(`${question[0]} shows no buttons to choose from`);
    taps = [all('.kit-step:last-child .kit-choices button')[step.index === 0 ? 1 : 0]];
  } else if (level === 'field') {
    const right = window.__field?.state().correctOptions ?? [];
    const cards = all('.field-answers [data-option]');
    const wrong = cards.filter((card) => !right.includes(card.dataset.option ?? ''));
    taps = [...wrong.slice(0, 2), all('.field-equations > .primary')[0]];
  } else if (level === 'city') {
    const right = String(window.__city?.state().product);
    taps = [all('.city-choices [data-value]').find((card) => card.dataset.value !== right)];
  } else if (level === 'tower') {
    const { step, expected, choices } = window.__tower?.state() ?? {};
    const right = step === 'verdict' ? Number(!expected) : choices?.indexOf(Number(expected));
    if (step === 'number') taps = [key(expected === 9 ? 8 : 9), all('.kit-pad__key--ok')[0]];
    else taps = [all('.tower-answers .answer').find((a) => a.dataset.index !== String(right))];
  } else {
    const { dividend, divisor } = panel.dataset;
    taps = [key(Number(dividend) / Number(divisor) === 9 ? 8 : 9), all('.kit-pad__key--ok')[0]];
  }
  taps.forEach((part, i) => {
    part?.setAttribute('data-wrong-tap', String(i));
  });
  return taps.filter(Boolean).length;
}

/** Every button of the panel with its left, top, right and bottom edge, in the order of the page. */
function buttonsInPage(level: string): [name: string, edges: number[]][] {
  return [...document.querySelectorAll<HTMLElement>(`.${level}-panel button`)]
    .filter((button) => button.getClientRects().length > 0)
    .map((button) => {
      const { left, top, right, bottom } = button.getBoundingClientRect();
      return [button.textContent?.trim() ?? '', [left, top, right, bottom]];
    });
}

/** The button that went farthest from its place, if any did. */
async function moved(
  page: Page,
  level: Level,
  before: [string, number[]][],
  why: string,
): Promise<string[]> {
  // A tapped button stays pressed, two pixels lower, for half a second.
  await expect.poll(() => page.evaluate(() => !document.querySelector('button:active'))).toBe(true);
  const after = await page.evaluate(buttonsInPage, level);
  expect(after.length, `${level}: buttons after ${why}`).toBe(before.length);
  const farthest = (far: number, one: number) => (Math.abs(one) > Math.abs(far) ? one : far);
  const by = before.map(([, edges], i) =>
    Math.round(edges.map((edge, k) => (after[i]?.[1][k] ?? 0) - edge).reduce(farthest, 0)),
  );
  const most = by.reduce(farthest, 0);
  const count = by.filter((one) => Math.abs(one) > A_HAIR).length;
  return count
    ? [`${why} moved ${count} buttons, "${before[by.indexOf(most)]?.[0]}" by ${most} px`]
    : [];
}

async function faultsIn(page: Page, level: Level, size: Size): Promise<string[]> {
  const panel = page.locator(`.${level}-panel`);
  const taps = await page.evaluate(askInPage, { level, question: QUESTION[level] });
  expect(taps, `${level}: a wrong answer to tap`).toBeGreaterThan(0);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  const before = await page.evaluate(buttonsInPage, level);
  expect(before.length, `${level}: buttons`).toBeGreaterThan(3);
  const faults: string[] = [];
  if (hintStaysToo(level, size)) {
    await panel.locator(`.${level}-hint-button`).tap();
    await expect(panel.locator('.hint-area')).toBeInViewport({ ratio: 1 });
    faults.push(...(await moved(page, level, before, 'the hint')));
  }
  for (let i = 0; i < taps; i++) await panel.locator(`[data-wrong-tap="${i}"]`).tap();
  await expect(panel.locator('.feedback.gentle')).toBeInViewport({ ratio: 1 });
  faults.push(...(await moved(page, level, before, 'the remark')));
  return faults.map((fault) => `${level} ${size.join('x')}: ${fault}`);
}

for (const [kind, windows] of Object.entries(WINDOWS))
  test(`no button moves when the remark after a wrong answer opens: ${kind}`, async ({ page }) => {
    await page.addInitScript(() => {
      // The same questions every time: a run of the field may open with a plot to plant instead.
      let state = 7;
      Math.random = () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
      };
    });
    await startPlaying(page);
    await page.evaluate(
      (levels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: levels }),
      EVERY_LEVEL,
    );
    // The scenes behind the panels are not looked at. Linux draws letters a little wider than a Mac.
    const wider = process.platform === 'darwin' ? '* { letter-spacing: 0.012em !important; }' : '';
    await page.addStyleTag({ content: `canvas { display: none !important; } ${wider}` });
    const faults: string[] = [];
    for (const [size, levels] of windows)
      for (const level of levels) {
        await page.setViewportSize({ width: size[0], height: size[1] });
        await enter(page, level);
        faults.push(...(await faultsIn(page, level, size)));
      }
    expect(faults).toEqual([]);
  });
