// A child who taps the right answer twice answers one step, not two. In a panel along the bottom of
// the screen, and in the practice dialog, the answers of the next step often stand exactly where the
// last ones did, so the second tap used to give the next step an answer nobody had chosen.
import { type CDPSession, type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const FRAMES: Array<[number, number]> = [
  [390, 664],
  [667, 375],
  [744, 1133],
];
const DIALOG_SKILLS = ['expr-order', 'expr-brackets', 'tf-explain', 'num-order-1000'];

interface Question {
  level: string | null;
  skill: string;
  tier: 1 | 2 | 3;
}

/** Asks the question; the middle of the right answer to its first step, if that is a button. */
function askInPage({ level, skill, tier }: Question): { x: number; y: number } | null {
  const steps = level
    ? window.__levelSweep?.present(skill, 1, tier)
    : window.__game?.openPracticeItem(skill, 1, tier).steps;
  const step = steps?.[0];
  if (!steps || steps.length < 2 || !step) return null;
  const row = document.querySelector(`${level ? `.${level}-panel` : '#dialog-content'} .kit-step`);
  const answers = [...(row?.querySelectorAll<HTMLElement>('.kit-choices button') ?? [])];
  const right =
    step.kind === 'choice'
      ? answers.find((b, i) =>
          'index' in step ? i === step.index : b.textContent?.trim() === step.label.trim(),
        )
      : step.kind === 'verdict'
        ? row?.querySelector<HTMLElement>(`[data-verdict="${step.answer}"]`)
        : null;
  if (!right) return null;
  right.scrollIntoView({ block: 'nearest' });
  const { left, top, width, height } = right.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

/** Counts the taps on answers, and those of them that got through to the answer. */
function countTapsInPage(): void {
  const taps = { given: 0, taken: 0 };
  Object.assign(window, { __tapsOnAnswers: taps });
  // Asked on the way down: an answer that was taken has left the page on the way back up.
  let onAnswer = false;
  window.addEventListener(
    'click',
    (e) => {
      onAnswer = (e.target as Element).closest('.kit-step button') !== null;
      if (onAnswer) taps.given += 1;
    },
    true,
  );
  window.addEventListener('click', () => {
    if (onAnswer) taps.taken += 1;
  });
}

/** Two taps of one finger, the second on its way before the first is dealt with. */
async function tapTwice(cdp: CDPSession, at: { x: number; y: number }): Promise<void> {
  const touch = (type: 'touchStart' | 'touchEnd') =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [at] : [] });
  await Promise.all([
    touch('touchStart'),
    touch('touchEnd'),
    touch('touchStart'),
    touch('touchEnd'),
  ]);
}

async function expectSpared(page: Page, level: string | null): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(countTapsInPage);
  let twice = 0;
  for (const [width, height] of FRAMES) {
    await page.setViewportSize({ width, height });
    const skills = level
      ? await page.evaluate(() => [...(window.__levelSweep?.skills ?? [])])
      : DIALOG_SKILLS;
    for (const skill of skills)
      for (const tier of [1, 3] as const) {
        const question = { level, skill, tier };
        const at = await page.evaluate(askInPage, question);
        if (!at) continue;
        // Tried out first with a click from a script: does an answer of the next step stand there?
        const sameplace = await page.evaluate(({ x, y }) => {
          const under = () =>
            document.elementFromPoint(x, y)?.closest<HTMLElement>('.kit-step button');
          under()?.click();
          return Boolean(under());
        }, at);
        if (!sameplace) continue;
        const again = await page.evaluate(askInPage, question);
        if (!again) throw new Error('the question is not the same the second time');
        const before = await page.evaluate(() => ({ ...window.__tapsOnAnswers }));
        await tapTwice(cdp, again);
        await expect
          .poll(() => page.evaluate(() => window.__tapsOnAnswers.given))
          .toBe(before.given + 2);
        const taken = await page.evaluate(() => window.__tapsOnAnswers.taken);
        expect.soft(taken - before.taken, `${width}x${height} ${skill} t${tier}`).toBe(1);
        twice += 1;
      }
  }
  expect(twice, 'questions whose next answers stand where the last ones did').toBeGreaterThan(5);
}

for (const level of ['cave', 'numberfort'])
  test(`${level}: a second tap leaves the next step alone`, async ({ page }) => {
    await startPlaying(page);
    await page.evaluate(
      (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
      ['field', 'forest', 'city', 'tower', 'garden', 'cave', 'market', 'numberfort'],
    );
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel`)).toBeVisible();
    await expectSpared(page, level);
  });

/**
 * Answers a question of number steps the way a child does who knows the numbers: the first digit of
 * the next one follows the tick at once. Returns the steps answered right, and how many there were.
 */
function typeOnInPage({ level, skill, tier }: Question): { right: number; steps: number } | null {
  const steps = window.__levelSweep?.present(skill, 1, tier) ?? [];
  const numbers = steps.flatMap((step) => (step.kind === 'number' ? [String(step.answer)] : []));
  if (numbers.length < 2 || numbers.length < steps.length) return null;
  if (numbers.slice(1).every((digits) => digits.length < 2)) return null;
  const tap = (key: string): void => {
    const keys = [...document.querySelectorAll<HTMLElement>(`.${level}-panel .kit-pad button`)];
    const button = keys.find((k) => k.textContent?.trim() === key);
    const box = button?.getBoundingClientRect();
    if (!button || !box) throw new Error(`no key ${key} in ${skill}`);
    const clientX = box.left + box.width / 2;
    const clientY = box.top + box.height / 2;
    button.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX, clientY }),
    );
  };
  for (const digits of numbers) for (const key of [...digits, '✓']) tap(key);
  const right = document.querySelectorAll(`.${level}-panel .kit-step--done`).length;
  return { right, steps: steps.length };
}

test('numberfort: a number typed right after the last one keeps its first digit', async ({
  page,
}) => {
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', 'garden', 'cave', 'market', 'numberfort'],
  );
  await page.evaluate(() => window.__game?.enterLevel('numberfort' as never));
  await expect(page.locator('.numberfort-panel')).toBeVisible();
  let typed = 0;
  for (const [width, height] of FRAMES) {
    await page.setViewportSize({ width, height });
    const skills = await page.evaluate(() => [...(window.__levelSweep?.skills ?? [])]);
    for (const skill of skills)
      for (const tier of [1, 2, 3] as const) {
        const done = await page.evaluate(typeOnInPage, { level: 'numberfort', skill, tier });
        if (!done) continue;
        expect.soft(done.right, `${width}x${height} ${skill} t${tier}`).toBe(done.steps);
        typed += 1;
      }
  }
  expect(typed, 'questions of several numbers').toBeGreaterThan(5);
});

test('practice dialog: a second tap leaves the next step alone', async ({ page }) => {
  await startPlaying(page);
  await expectSpared(page, null);
  // The rest is short and ends by itself: the next step is answered with a plain tap.
  const steps = await page.evaluate(
    () => window.__game?.openPracticeItem('expr-order', 1, 1).steps ?? [],
  );
  const rows = page.locator('#dialog-content .kit-step');
  for (const [i, step] of steps.slice(0, 2).entries()) {
    if (step.kind !== 'choice' || !('label' in step)) break;
    await rows.nth(i).getByRole('button', { name: step.label, exact: true }).tap();
    await expect(rows.nth(i)).toHaveClass(/kit-step--done/);
  }
});

declare global {
  interface Window {
    __tapsOnAnswers: { given: number; taken: number };
  }
}
