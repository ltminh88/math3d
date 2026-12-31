// The box of a question stands in the middle of the window. A wrong answer opens a remark in it (a
// question of the tables opens its hint too), and the box grew both ways: every answer went up by
// 14 to 112 px while the finger was already on its way to the next one. Here questions of every
// kind are answered wrong with real taps, in windows of every shape: no answer may move, and the
// whole remark has to be in sight. The next question and every other dialog stand in the middle.
import { type Locator, type Page, test } from '@playwright/test';
import { answerWrongGrid, startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { openEnglishQuestion, openPracticeWithEnglish } from './practice-english-questions';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const WINDOWS = [
  { width: 390, height: 797 },
  { width: 360, height: 616 },
  { width: 834, height: 1170 },
  { width: 704, height: 786 },
  { width: 1194, height: 810 },
  { width: 1024, height: 744 },
  { width: 844, height: 390 },
];

/** Practice questions: a picture beside or above the answers, words alone, a number pad, a long
 * story, a table, a column sum, and the younger child's with a loudspeaker. */
const QUESTIONS = [
  ['geo-circle-parts', 1, 1],
  ['clock-read-minute', 6, 2],
  ['wp-times-then-add', 1, 3],
  ['table-facts-compare', 4, 2],
  ['num-compare-1000', 1, 1],
  ['sub-5digit', 1, 1],
  ['g1-add-within-10', 5, 2],
  ['g1-days-of-the-week', 133, 1],
  ['viet1-stage13', 801, 1],
] as const;

/** A tap lands where it was aimed: nothing moves by more than a hair. */
const A_HAIR = 2;

const inBox = (page: Page, selector: string): Locator =>
  page.locator(`#dialog-content ${selector}`);

/** The top edge of every answer button, in the order of the page. */
const answerTops = (page: Page): Promise<number[]> =>
  inBox(page, ':is(.daily-steps button, .answers .answer)').evaluateAll((buttons) =>
    buttons.filter((b) => b.getClientRects().length).map((b) => b.getBoundingClientRect().top),
  );

/** The box finds its place in the frame that draws the question, not before. */
const framesDrawn = (page: Page): Promise<void> =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );

/** What is wrong once the remark is there: answers that moved, a remark or a box out of sight. */
async function faultsAfter(page: Page, before: number[], what: string): Promise<string[]> {
  await expect(inBox(page, '.feedback.gentle')).toBeInViewport({ ratio: 1 });
  // A tapped button stays pressed, two pixels lower, for half a second.
  await expect.poll(() => page.evaluate(() => !document.querySelector('button:active'))).toBe(true);
  await framesDrawn(page);
  const after = await answerTops(page);
  expect(after.length, `${what}: buttons`).toBe(before.length);
  const far = Math.max(...before.map((top, i) => Math.abs((after[i] ?? 0) - top)));
  await expect(page.locator('#dialog')).toBeInViewport({ ratio: 1 });
  return far > A_HAIR ? [`${what}: an answer moved by ${Math.round(far)} px`] : [];
}

/** How far the middle of the box stands from the middle of the window. */
const offCentre = (page: Page): Promise<number> =>
  page.locator('#dialog').evaluate((box) => {
    const { top, bottom } = box.getBoundingClientRect();
    return Math.abs(top + bottom - innerHeight) / 2;
  });

test('no answer moves when a practice question is answered wrong', async ({ page }) => {
  await startPlaying(page);
  const faults: string[] = [];
  for (const size of WINDOWS) {
    await page.setViewportSize(size);
    for (const [skill, seed, tier] of QUESTIONS) {
      const asked = await page.evaluate(
        ([id, s, t]) => window.__game?.openPracticeItem(id, s, t).steps[0],
        [skill, seed, tier] as const,
      );
      await waitDialogSettled(page);
      await framesDrawn(page);
      const step = inBox(page, '.kit-step').first();
      const before = await answerTops(page);
      expect(before.length, `${skill}: buttons`).toBeGreaterThan(1);
      if (asked?.kind === 'number') {
        await step.getByRole('button', { name: asked.answer === 9 ? '8' : '9', exact: true }).tap();
        await step.locator('.kit-pad__key--ok').tap();
      } else if (asked?.kind === 'choice') {
        const right = asked.label;
        const answers = step.locator('.kit-choices button');
        const names = await answers.evaluateAll((all) =>
          all.map((b) => b.getAttribute('aria-label') ?? b.textContent?.trim()),
        );
        await answers.nth(names.findIndex((name) => name !== right)).tap();
      } else throw new Error(`${skill}: no step to answer wrong`);
      faults.push(...(await faultsAfter(page, before, `${skill} ${size.width}x${size.height}`)));
    }
  }
  expect(faults).toEqual([]);
});

test('the answers stand still at once, not only when the next frame is drawn', async ({ page }) => {
  await startPlaying(page);
  const faults: string[] = [];
  // Where the box stands upright: beside a picture the remark has room without it growing.
  for (const size of WINDOWS.slice(0, 4)) {
    await page.setViewportSize(size);
    const asked = await page.evaluate(
      () => window.__game?.openPracticeItem('geo-circle-parts', 1, 1).steps[0],
    );
    if (asked?.kind !== 'choice') throw new Error('no buttons to choose from');
    await waitDialogSettled(page);
    await framesDrawn(page);
    const moved = await page.evaluate((right) => {
      const all = [...document.querySelectorAll<HTMLElement>('.daily-steps .kit-choices button')];
      const wrong = all.find(
        (b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) !== right,
      );
      const box = document.querySelector('#dialog') as HTMLElement;
      const before = { top: wrong?.getBoundingClientRect().top ?? 0, height: box.offsetHeight };
      wrong?.click();
      const after = { top: wrong?.getBoundingClientRect().top ?? 0, height: box.offsetHeight };
      return { grown: after.height - before.height, far: Math.abs(after.top - before.top) };
    }, asked.label);
    const what = `${size.width}x${size.height}`;
    expect(moved.grown, `${what}: the remark opened below`).toBeGreaterThan(20);
    if (moved.far > A_HAIR) faults.push(`${what}: an answer moved by ${Math.round(moved.far)} px`);
  }
  expect(faults).toEqual([]);
});

test('no answer moves when a question of the tables is answered wrong', async ({ page }) => {
  await startPlaying(page);
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  await expect(page.locator('#interact')).toContainText('Nói chuyện với VLM');
  await page.locator('#interact').tap();
  await page.locator('#accept-quest').tap();
  const answer = (value: number, right: boolean): Locator =>
    inBox(page, `.answer${right ? `[data-value="${value}"]` : `:not([data-value="${value}"])`}`);
  const faults: string[] = [];
  // One piece of the bridge in each: the hint with its stones opens together with the remark.
  for (const size of WINDOWS.slice(0, 5)) {
    await page.setViewportSize(size);
    await expect(inBox(page, '.answer:enabled')).toHaveCount(3);
    await waitDialogSettled(page);
    await framesDrawn(page);
    // With room to spare it stands in the middle; in lower windows a bit higher, for the hint.
    if (size.height > 1000) expect(await offCentre(page), 'a new question').toBeLessThan(1.5);
    const stones = Number((await inBox(page, '.equation').textContent())?.match(/\d+/)?.[0]);
    const before = await answerTops(page);
    await answer(stones, false).first().tap();
    await expect(inBox(page, '.hint-area')).toBeVisible();
    faults.push(...(await faultsAfter(page, before, `tables ${size.width}x${size.height}`)));
    await answer(stones, true).tap();
    await expect(page.locator('#next-question')).toBeInViewport({ ratio: 1 });
    await page.locator('#next-question').tap();
  }
  expect(faults).toEqual([]);
  await answer(-1, false).first().tap();
  await page.locator('#close-dialog').tap();
  await page.evaluate(() => window.__game?.openStickerBook());
  await waitDialogSettled(page);
  await framesDrawn(page);
  expect(await offCentre(page), 'another dialog').toBeLessThan(1.5);
});

test('no answer moves when an English question is answered wrong', async ({ page }) => {
  await openPracticeWithEnglish(page);
  const faults: string[] = [];
  let answered = 0;
  for (const size of WINDOWS)
    for (const seed of [1, 2, 3]) {
      await page.setViewportSize(size);
      await openEnglishQuestion(page, { skillId: 'en-pattern-this-is', box: 1, seed });
      await framesDrawn(page);
      const before = await answerTops(page);
      if (!(await answerWrongGrid(page, true))) continue;
      answered += 1;
      faults.push(...(await faultsAfter(page, before, `English ${size.width}x${size.height}`)));
    }
  expect(answered, 'questions answered wrong').toBeGreaterThanOrEqual(WINDOWS.length);
  expect(faults).toEqual([]);
});
