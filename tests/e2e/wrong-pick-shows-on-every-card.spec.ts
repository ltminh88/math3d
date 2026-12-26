// A child who picked a wrong answer sees which one it was: the button turns red with a small cross
// until the step is done, and the number just tried stands struck through in the display. Every
// level paints its answer buttons itself, so the mark is looked at on all of them, and nothing may
// move under the finger when it appears.
import { test } from '@playwright/test';
import { openStepCardLevel } from './ipad-answers-stay-measure';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  [740, 360],
  [1007, 560],
  [375, 553],
  [834, 1194],
  [1194, 834],
] as const;
const RED_GROUND = 'rgb(246, 217, 217)';

/** One question of the practice box for each kind of answer that keeps its mark. */
const PRACTICE_BOX = [
  ['num-order-1000', 1, 1],
  ['geo-midpoint', 1, 3],
  ['wp-times-then-add', 3, 2],
] as const;

interface Look {
  /** Questions of each kind that were answered wrong. */
  asked: Record<string, number>;
  faults: string[];
}

/** Answers the first step of every question of the level (or of the practice box) wrong and looks
 *  at the marks. */
function lookInPage({
  root,
  practice,
  red,
}: {
  root: string;
  practice: typeof PRACTICE_BOX | null;
  red: string;
}): Look {
  const hook = window.__levelSweep;
  const questions = practice
    ? [...practice]
    : (hook?.skills ?? []).flatMap((skill) =>
        ([1, 2, 3] as const).flatMap((tier) => [3, 11].map((seed) => [skill, seed, tier] as const)),
      );
  const inStep = (selector: string) => [
    ...document.querySelectorAll<HTMLElement>(`${root} .kit-step:last-child ${selector}`),
  ];
  // From the top of the step: a card along the bottom grows upwards by the line of a remark.
  const places = () =>
    inStep('button').map((button) => {
      const { left, top, width, height } = button.getBoundingClientRect();
      const start = button.closest('.kit-step')?.getBoundingClientRect().top ?? 0;
      return [left, top - start, width, height].map(Math.round).join('/');
    });
  const asked: Record<string, number> = {};
  const faults: string[] = [];
  for (const [skill, seed, tier] of questions) {
    const [step] = practice
      ? (window.__game?.openPracticeItem(skill, seed, tier).steps ?? [])
      : (hook?.present(skill, seed, tier) ?? []);
    // The valley asks some questions only after a tap on its board.
    if (!step || inStep('button').length === 0) continue;
    if (step.kind !== 'choice' && step.kind !== 'verdict' && step.kind !== 'number') continue;
    const name = `${skill} tier ${tier} seed ${seed}`;
    asked[step.kind] = (asked[step.kind] ?? 0) + 1;
    const before = String(places());
    if (step.kind === 'number') {
      const wrong = String(step.answer + 1);
      const [display] = inStep('.kit-pad__display');
      if (!display) throw new Error(`${name}: no display`);
      const tall = display.getBoundingClientRect().height;
      const grown = () => Math.round(display.getBoundingClientRect().height - tall);
      for (const digit of wrong)
        inStep('.kit-pad__key')
          .find((button) => button.textContent === digit)
          ?.click();
      if (grown() !== 0) faults.push(`${name}: a digit makes the display ${grown()} px higher`);
      inStep('.kit-pad__key--ok')[0]?.click();
      if (grown() !== 0) faults.push(`${name}: the number tried, ${grown()} px higher`);
      const drawn = getComputedStyle(display, '::after');
      if (display.textContent !== '') faults.push(`${name}: the display is not empty`);
      if (drawn.content !== `"${wrong}"` || !drawn.textDecoration.includes('through'))
        faults.push(`${name}: the number tried is drawn as ${drawn.content}`);
    } else {
      const buttons = inStep('.kit-choices button, .kit-verdict button');
      const isRight = (button: HTMLElement, i: number) => {
        if (step.kind === 'verdict') return button.dataset.verdict === String(step.answer);
        return 'index' in step ? step.index === i : button.textContent === step.label;
      };
      const pick = buttons.find((button, i) => !isRight(button, i));
      if (!pick) throw new Error(`${name}: no wrong button`);
      pick.style.transition = 'none';
      pick.click();
      const ground = getComputedStyle(pick).backgroundColor;
      const cross = getComputedStyle(pick, '::after');
      if (ground !== red) faults.push(`${name}: the wrong button is ${ground}`);
      if (cross.width !== '9px' || cross.position !== 'absolute')
        faults.push(`${name}: the cross is ${cross.width} wide and ${cross.position}`);
      const others = buttons.filter((button) => button !== pick);
      if (others.some((button) => getComputedStyle(button).backgroundColor === red))
        faults.push(`${name}: another button is red too`);
    }
    if (String(places()) !== before) faults.push(`${name}: the buttons moved`);
  }
  return { asked, faults };
}

for (const place of [
  'garden',
  'numberfort',
  'market',
  'workshop',
  'cave',
  'valley',
  'practice box',
])
  test(`${place}: a wrong pick shows, and nothing moves`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'sets its own frames');
    const practice = place === 'practice box' ? PRACTICE_BOX : null;
    if (practice) await startPlaying(page);
    else await openStepCardLevel(page, 'vi', place);
    const root = practice ? '#dialog-content' : `.${place}-panel`;
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const { asked, faults } = await page.evaluate(lookInPage, {
        root,
        practice,
        red: RED_GROUND,
      });
      const at = `${width}x${height} ${JSON.stringify(asked)}`;
      expect(Object.keys(asked), `${at}: the kinds asked`).toContain('number');
      expect(asked.choice, `${at}: questions with a choice`).toBeGreaterThan(0);
      if (practice) expect(asked.verdict, `${at}: right or wrong`).toBe(1);
      expect(faults, `${at}\n${faults.slice(0, 20).join('\n')}`).toEqual([]);
    }
  });
