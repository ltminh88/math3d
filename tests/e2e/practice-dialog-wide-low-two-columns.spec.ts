// On wide but low frames the maths practice dialog stands in two columns, so every question
// fits without scrolling and the words keep their size.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { walkPracticeQuestions } from './practice-question-walk';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 4 });

type Measure = {
  scroll: number;
  clipped: number;
  underClose: number;
  story: number;
  hint: number;
  picture: number;
};

const FRAMES = [
  { width: 1007, height: 601 },
  { width: 1024, height: 600 },
  { width: 1280, height: 660 },
  { width: 1366, height: 605 },
  { width: 1366, height: 650 },
];

const MEASURE = `() => {
  const dialog = document.querySelector('#dialog');
  const steps = document.querySelector('.daily-steps');
  const story = document.querySelector('.kit-step-card__story');
  const hint = document.querySelector('.daily-hint-area:not([hidden])');
  const close = document.querySelector('#dialog .dialog-close');
  const scene = document.querySelector('.daily-scene svg');
  const font = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : 0);
  let clipped = 0;
  let underClose = 0;
  const d = dialog.getBoundingClientRect();
  const c = close?.getBoundingClientRect();
  for (const b of document.querySelectorAll('#dialog-content button')) {
    const r = b.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.bottom > d.bottom + 1 || r.top < d.top - 1) clipped += 1;
    if (c && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top) underClose += 1;
  }
  return {
    scroll: Math.max(dialog.scrollHeight - dialog.clientHeight, steps ? steps.scrollHeight - steps.clientHeight : 0),
    clipped,
    underClose,
    story: font(story),
    hint: hint ? font(hint) : 99,
    picture: scene ? Math.round(scene.getBoundingClientRect().height) : 0,
  };
}`;

test('every maths question fits wide low frames in two columns', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'frames set by hand');
  await page.addInitScript(() =>
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })),
  );
  await openAs(page, GRADE3_NAME);
  await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  await waitDialogSettled(page);
  const found: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    for (const asks of ['with a picture', 'in words'] as const) {
      const states = await walkPracticeQuestions<Measure>(page, asks, MEASURE);
      const at = `${frame.width}x${frame.height} ${asks}`;
      const worst = states.reduce(
        (a, s) => (s.scroll > a.scroll ? s : a),
        states[0] as (typeof states)[number],
      );
      console.log(`${at}: ${states.length} states scroll=${worst.scroll} (${worst.name})`);
      if (worst.scroll > 1) found.push(`${at}: scrolls ${worst.scroll} (${worst.name})`);
      const clipped = states.filter((s) => s.clipped > 0);
      if (clipped.length)
        found.push(
          `${at}: buttons clipped in ${clipped.length} states (${(clipped[0] as (typeof states)[number]).name})`,
        );
      const under = states.filter((s) => s.underClose > 0);
      if (under.length)
        found.push(
          `${at}: under close in ${under.length} states (${(under[0] as (typeof states)[number]).name})`,
        );
      const smallStory = states.filter((s) => s.story < 18);
      if (smallStory.length)
        found.push(
          `${at}: story ${(smallStory[0] as (typeof states)[number]).story}px (${(smallStory[0] as (typeof states)[number]).name})`,
        );
      const smallHint = states.filter((s) => s.hint < 16);
      if (smallHint.length)
        found.push(
          `${at}: hint ${(smallHint[0] as (typeof states)[number]).hint}px (${(smallHint[0] as (typeof states)[number]).name})`,
        );
    }
  }
  expect(found).toEqual([]);
});
