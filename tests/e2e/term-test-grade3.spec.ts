// The grade-3 term practice test: the card on top of the lesson picker, ten
// questions with no hint button, a wrong-then-right answer scoring nothing,
// the result screen with its review button opening the missed skill's own
// lesson, and the coin wallet untouched. A second walk measures the question
// and result screens at every frame size in the plan, both languages, with
// every area missed (three review buttons, the tallest result).
import { type Locator, type Page, test } from '@playwright/test';
import { reviewLessonOf } from '../../src/learning/term-test-grade3-slots';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  boot,
  isTouch,
  type PlannedStep,
  solveMatchStep,
  solveSetClock,
} from './lesson-walkthrough-helpers';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'desktop and tablet portrait carry this walk; sizes are set in the test',
  );
});

const SIZES: [number, number][] = [
  [740, 360],
  [667, 375],
  [852, 393],
  [667, 331],
  [812, 325],
  [874, 352],
  [693, 320],
  [640, 360],
  [800, 360],
  [844, 390],
  [360, 640],
  [375, 553],
  [320, 568],
  [412, 839],
  [748, 670],
  [782, 796],
  [795, 760],
  [795, 810],
  [981, 950],
  [853, 533],
  [962, 601],
  [1250, 800],
  [1194, 834],
  [834, 1194],
  [1024, 694],
];

async function press(_page: Page, target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else await target.click();
}

async function typeNumber(page: Page, pad: Locator, value: number, touch: boolean) {
  if (touch) {
    for (const digit of String(value))
      await pad.getByRole('button', { name: digit, exact: true }).tap();
    await pad.locator('.kit-pad__key--ok').tap();
  } else {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.type(String(value));
    await page.keyboard.press('Enter');
  }
}

const hookState = (page: Page) => page.evaluate(() => window.__lesson?.state() ?? null);
const hookSteps = (page: Page) =>
  page.evaluate(() => (window.__lesson?.steps() ?? null) as PlannedStep[] | null);

/** One wrong attempt on the first step, whatever kind it is. */
async function missFirstStep(page: Page, touch: boolean): Promise<void> {
  const steps = await hookSteps(page);
  if (!steps?.length) throw new Error('term-test hook missing');
  const step = steps[0] as PlannedStep;
  const row = page.locator('#dialog-content .daily-steps .kit-step').first();
  if (step.kind === 'number')
    await typeNumber(page, row.locator('.kit-pad'), step.answer + 1, touch);
  else if (step.kind === 'choice') {
    const buttons = row.locator('.kit-choices button');
    const labels = await buttons.evaluateAll((els) => els.map((el) => el.textContent?.trim()));
    const wrong = labels.findIndex((label) => label !== step.label);
    if (wrong === -1) throw new Error('choice step without a wrong option');
    await press(page, buttons.nth(wrong), touch);
  } else if (step.kind === 'verdict')
    await press(page, row.locator(`[data-verdict="${!step.answer}"]`), touch);
  else if (step.kind === 'order') {
    for (const ti of [...step.answer].reverse())
      await press(
        page,
        row.locator('.kit-order__bank').getByRole('button', { name: step.tiles[ti], exact: true }),
        touch,
      );
    await press(page, row.locator('.kit-order__done'), touch);
  } else if (step.kind === 'multi') {
    const ids = await row
      .locator('[data-choice]')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.choice as string));
    const wrong = ids.find((id) => !step.ids.includes(id)) ?? ids[0];
    await press(page, row.locator(`[data-choice="${wrong}"]`), touch);
    await press(page, row.locator('.kit-multi__done'), touch);
  } else if (step.kind === 'match') {
    const left = (label: string) =>
      row.locator('.kit-match__column').first().getByRole('button', { name: label, exact: true });
    const right = (label: string) =>
      row.locator('.kit-match__column').nth(1).getByRole('button', { name: label, exact: true });
    const wrongRight = step.right.findIndex((_, j) => j !== step.pairs[0]);
    await press(page, left(step.left[0] as string), touch);
    await press(page, right(step.right[wrongRight] as string), touch);
    for (let li = 1; li < step.left.length; li++) {
      const ri = li === wrongRight ? (step.pairs[0] as number) : (step.pairs[li] as number);
      await press(page, left(step.left[li] as string), touch);
      await press(page, right(step.right[ri] as string), touch);
    }
    await press(page, row.locator('.kit-match__done'), touch);
  } else {
    await press(page, row.locator('[data-clock="hour-plus"]'), touch);
    await press(page, row.locator('.kit-clock-setter__done'), touch);
  }
  await expect(page.locator('#dialog-content .feedback')).toContainText(/Chưa đúng|Not quite/);
}

async function solveQuestion(page: Page, touch: boolean): Promise<void> {
  const steps = await hookSteps(page);
  if (!steps) throw new Error('term-test hook missing');
  const panel = page.locator('#dialog-content');
  for (const [i, step] of steps.entries()) {
    const row = panel.locator('.daily-steps .kit-step').nth(i);
    if (await row.evaluate((el) => el.classList.contains('kit-step--done'))) continue;
    if (step.kind === 'number') await typeNumber(page, row.locator('.kit-pad'), step.answer, touch);
    else if (step.kind === 'choice')
      await press(
        page,
        row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }),
        touch,
      );
    else if (step.kind === 'verdict')
      await press(page, row.locator(`[data-verdict="${step.answer}"]`), touch);
    else if (step.kind === 'set-clock') await solveSetClock(page, row, step, touch);
    else if (step.kind === 'order') {
      // A missed order leaves its tiles placed; tap each back to the bank.
      const placed = row.locator('.kit-order__slot .kit-order__tile');
      while (await placed.count()) await press(page, placed.first(), touch);
      for (const ti of step.answer)
        await press(
          page,
          row
            .locator('.kit-order__bank')
            .getByRole('button', { name: step.tiles[ti], exact: true }),
          touch,
        );
      await press(page, row.locator('.kit-order__done'), touch);
    } else if (step.kind === 'match') {
      // A missed match leaves its pairs tied; tap each paired left tile loose.
      const tied = row.locator('.kit-match__left[aria-pressed="true"]');
      while (await tied.count()) await press(page, tied.first(), touch);
      await solveMatchStep(page, row, step, touch);
    } else {
      // A missed multi leaves its wrong choice pressed; unpress it first.
      const pressed = await row
        .locator('[data-choice][aria-pressed="true"]')
        .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.choice as string));
      for (const id of pressed)
        if (!step.ids.includes(id)) await press(page, row.locator(`[data-choice="${id}"]`), touch);
      for (const id of step.ids)
        if (!pressed.includes(id)) await press(page, row.locator(`[data-choice="${id}"]`), touch);
      await press(page, row.locator('.kit-multi__done'), touch);
    }
    await expect(row).toHaveClass(/kit-step--done/);
  }
  await expect(panel.locator('.feedback')).toHaveClass(/success/);
}

/** Answers the question on screen (missing it first when asked), then goes on. */
async function answerQuestion(page: Page, touch: boolean, miss: boolean): Promise<string> {
  const state = await hookState(page);
  if (!state?.skillId) throw new Error('term-test hook missing');
  await expect(page.locator('#dialog-content .daily-hint')).toBeHidden();
  if (miss) await missFirstStep(page, touch);
  await solveQuestion(page, touch);
  const next = page.locator('#dialog-content .daily-next');
  await expect(next).toBeVisible();
  await press(page, next, touch);
  return state.skillId;
}

async function openTermTest(page: Page, touch: boolean): Promise<void> {
  const button = page.locator('#open-lesson');
  await expect(button).toBeVisible();
  await press(page, button, touch);
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  const card = page.locator('#lesson-term-test');
  await expect(card).toBeVisible();
  await expect(card).toHaveClass(/secondary/);
  await press(page, card, touch);
  await expect(page.locator('#dialog-title')).toContainText(/Câu 1\/10|Question 1\/10/);
}

test('a whole test: wrong then right scores nothing, review opens the missed skill lesson, no coins', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  const coinsBefore = await page.locator('#coins').textContent();
  await openTermTest(page, touch);
  const missedSkill = await answerQuestion(page, touch, true);
  for (let q = 1; q < 10; q++) await answerQuestion(page, touch, false);

  const content = page.locator('#dialog-content');
  await expect(content.locator('.term-test-score')).toContainText('9/10');
  await expect(content.locator('.term-test-area.is-review')).toHaveCount(1);
  await expect(content.locator('.term-test-area.is-right')).toHaveCount(9);
  const review = content.locator('[data-review-n]');
  await expect(review).toHaveCount(1);
  const lesson = reviewLessonOf(missedSkill);
  await expect(review).toContainText(`(Bài ${lesson})`);
  await expect(page.locator('#coins')).toHaveText(coinsBefore ?? '');

  await press(page, review, touch);
  await expect(page.locator('#dialog-title')).toContainText(`Bài ${lesson} ·`);
  await expect(page.locator('#dialog-content .daily-hint')).toBeVisible();
});

interface FrameMeasure {
  heights: Record<string, number>;
  contentScroll: number;
  gridScroll: number | null;
  smallestButton: number;
  reviewLines: number;
  scoreAndActionsInDialog: boolean;
  closeOverlaps: {
    score: boolean;
    praise: boolean;
    actions: boolean;
    close: number[] | undefined;
    praiseRect: number[] | undefined;
  };
}

const measure = (page: Page): Promise<FrameMeasure> =>
  page.evaluate(() => {
    const content = document.querySelector('#dialog-content') as HTMLElement;
    const dialog = document.querySelector('#dialog') as HTMLElement;
    const grid = document.querySelector('.term-test-areas') as HTMLElement | null;
    const buttons = [
      ...document.querySelectorAll<HTMLElement>(
        '.term-test-review, .term-test-actions button, .daily-next:not([hidden])',
      ),
    ];
    const review = document.querySelector('.term-test-review') as HTMLElement | null;
    const dialogRect = dialog.getBoundingClientRect();
    const inside = (el: Element | null) => {
      if (!el) return true;
      const r = el.getBoundingClientRect();
      return r.top >= dialogRect.top - 1 && r.bottom <= dialogRect.bottom + 1;
    };
    const close = document.querySelector('#close-dialog')?.getBoundingClientRect();
    const overlaps = (el: Element | null) => {
      if (!el || !close) return false;
      // The words themselves, not the full-width box they centre in.
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      return (
        r.left < close.right && r.right > close.left && r.top < close.bottom && r.bottom > close.top
      );
    };
    const h = (sel: string) =>
      Math.round(document.querySelector(sel)?.getBoundingClientRect().height ?? -1);
    return {
      heights: {
        dialog: Math.round(dialogRect.height),
        contentClient: content.clientHeight,
        contentScrollH: content.scrollHeight,
        h2: h('#dialog-title'),
        head: h('.term-test-head'),
        grid: h('.term-test-areas'),
        reviews: h('.term-test-reviews'),
        actions: h('.term-test-actions'),
        result: h('.term-test-result'),
      },
      contentScroll: content.scrollHeight - content.clientHeight,
      gridScroll: grid ? grid.scrollHeight - grid.clientHeight : null,
      smallestButton: buttons.length
        ? Math.min(...buttons.map((b) => b.getBoundingClientRect().height))
        : 0,
      reviewLines: review
        ? Math.round(
            (() => {
              const range = document.createRange();
              range.selectNodeContents(review);
              return range.getBoundingClientRect().height;
            })() / (parseFloat(getComputedStyle(review).lineHeight) || 20),
          )
        : 0,
      scoreAndActionsInDialog:
        inside(document.querySelector('.term-test-score')) &&
        inside(document.querySelector('.term-test-actions')),
      closeOverlaps: {
        score: overlaps(document.querySelector('.term-test-score')),
        praise: overlaps(document.querySelector('.term-test-praise')),
        actions: overlaps(document.querySelector('.term-test-actions')),
        close: close && [close.left, close.top, close.right, close.bottom].map(Math.round),
        praiseRect: (() => {
          const el = document.querySelector('.term-test-praise');
          if (!el) return undefined;
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = range.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          return [r.left, r.top, r.right, r.bottom, box.left, box.right].map(Math.round);
        })(),
      },
    };
  });

for (const lang of ['vi', 'en'] as const) {
  test(`question and result fit every frame size (${lang}), every area missed`, async ({
    page,
  }, info) => {
    const touch = isTouch(info);
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await boot(page);
    await openTermTest(page, touch);

    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      const m = await measure(page);
      expect(m.contentScroll, `question ${lang} ${width}x${height} scrolls`).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: 1194, height: 834 });

    for (let q = 0; q < 10; q++) await answerQuestion(page, touch, true);
    await expect(page.locator('.term-test-score')).toContainText('0/10');
    await expect(page.locator('[data-review-n]')).toHaveCount(3);

    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      const m = await measure(page);
      const gridMayScroll = height < 360 || (width <= 700 && height >= 521 && height <= 568);
      expect(
        m.contentScroll,
        `result ${lang} ${width}x${height} scrolls whole ${JSON.stringify(m)}`,
      ).toBeLessThanOrEqual(1);
      if (!gridMayScroll)
        expect(m.gridScroll, `result grid ${lang} ${width}x${height} scrolls`).toBeLessThanOrEqual(
          1,
        );
      expect(m.scoreAndActionsInDialog, `score/actions ${lang} ${width}x${height}`).toBe(true);
      expect(
        m.closeOverlaps.score || m.closeOverlaps.praise || m.closeOverlaps.actions,
        `close button overlaps ${lang} ${width}x${height} ${JSON.stringify(m.closeOverlaps)}`,
      ).toBe(false);
      expect(
        m.reviewLines,
        `review label lines ${lang} ${width}x${height} ${JSON.stringify(m.heights)}`,
      ).toBeLessThanOrEqual(2);
      const minButton = width > 560 && height > 520 ? 56 : 44;
      expect(m.smallestButton, `buttons ${lang} ${width}x${height}`).toBeGreaterThanOrEqual(
        minButton - 1,
      );
    }
  });
}

const SCROLL_LAW_SIZES: [number, number][] = [
  [740, 360],
  [667, 375],
  [693, 320],
  [360, 640],
  [375, 553],
  [1194, 834],
  [748, 670],
];

async function assertResultFits(page: Page, sizes: [number, number][]): Promise<void> {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(60);
    const m = await measure(page);
    const gridMayScroll = height < 360 || (width <= 700 && height >= 521 && height <= 568);
    expect(m.contentScroll, `result ${width}x${height} scrolls whole`).toBeLessThanOrEqual(1);
    if (!gridMayScroll)
      expect(m.gridScroll, `result grid ${width}x${height} scrolls`).toBeLessThanOrEqual(1);
    expect(m.scoreAndActionsInDialog, `score/actions ${width}x${height}`).toBe(true);
  }
  await page.setViewportSize({ width: 1194, height: 834 });
}

test('result scroll law with none and three missed, and another test deals new skills', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openTermTest(page, touch);
  const firstSkills: string[] = [];
  for (let q = 0; q < 10; q++) firstSkills.push(await answerQuestion(page, touch, false));
  await expect(page.locator('.term-test-score')).toContainText('10/10');
  await expect(page.locator('[data-review-n]')).toHaveCount(0);
  await assertResultFits(page, SCROLL_LAW_SIZES);

  await press(page, page.locator('#term-test-again'), touch);
  await expect(page.locator('#dialog-title')).toContainText(/Câu 1\/10/);
  const secondSkills: string[] = [];
  for (let q = 0; q < 10; q++) secondSkills.push(await answerQuestion(page, touch, q < 3));
  expect(secondSkills.join()).not.toBe(firstSkills.join());
  await expect(page.locator('.term-test-score')).toContainText('7/10');
  await expect(page.locator('[data-review-n]')).toHaveCount(3);
  await assertResultFits(page, SCROLL_LAW_SIZES);
});

for (const lang of ['vi', 'en'] as const) {
  test(`the term-test card stands beside continue on low frames (${lang})`, async ({
    page,
  }, info) => {
    const touch = isTouch(info);
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await boot(page);
    await press(page, page.locator('#open-lesson'), touch);
    await expect(page.locator('#lesson-term-test')).toBeVisible();
    for (const [width, height] of [
      [375, 667],
      [360, 640],
      [740, 360],
    ] as const) {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate(() => {
        const card = document.querySelector('#lesson-term-test') as HTMLElement;
        const cont = document.querySelector('#lesson-continue') as HTMLElement;
        const a = card.getBoundingClientRect();
        const b = cont.getBoundingClientRect();
        const clipped = (el: HTMLElement) =>
          el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
        return {
          overlap: a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
          cardHeight: a.height,
          continueHeight: b.height,
          cardClipped: clipped(card),
          continueClipped: clipped(cont),
        };
      });
      expect(seen.overlap, `${lang} ${width}x${height}`).toBe(false);
      expect(seen.cardHeight, `${lang} ${width}x${height}`).toBeGreaterThanOrEqual(44);
      expect(seen.continueHeight, `${lang} ${width}x${height}`).toBeGreaterThanOrEqual(44);
      expect(seen.cardClipped, `${lang} ${width}x${height}`).toBe(false);
      expect(seen.continueClipped, `${lang} ${width}x${height}`).toBe(false);
    }
  });
}
