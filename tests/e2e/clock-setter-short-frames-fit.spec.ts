// "Đặt đồng hồ" (set the clock) in the daily and lesson dialog must fit the frame. On landscape
// phones the face shrank but its hands did not: the minute hand stuck out past the rim, over the
// question, and the hour and minute buttons and "Xong" lay below the fold of the item area. Short
// upright phones and tablets held sideways cut off the hint button. Measured asking, with each
// hint open, and after a wrong time (a right one replaces the clock by the time it was set to).
import { type Page, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { boot, openPicker } from './lesson-walkthrough-helpers';
import { pinProfileUuid } from './pin-profile-uuid';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

/** Phones held sideways, phones held upright, tablets held sideways and a small laptop. */
const FRAMES = [
  [740, 360],
  [667, 375],
  [844, 390],
  [915, 412],
  [932, 430],
  [360, 640],
  [390, 664],
  [375, 667],
  [360, 740],
  [360, 800],
  [412, 839],
  [1024, 768],
  [1133, 744],
  [1180, 820],
  [1280, 720],
] as const;

/** Boot profile whose first lesson 66 item is "set the clock to 8:45". */
const PROFILE_UUID = '00000000-0000-4000-8000-000000000064';

/** Opens lesson 66 on its set-clock item: the lesson's other skills are already strong. */
async function openSetClock(page: Page): Promise<void> {
  await pinProfileUuid(page, PROFILE_UUID);
  await boot(page);
  const others = skillsOfLesson(66).filter((k) => k !== 'sk:time-set-clock');
  const stats = Object.fromEntries(others.map((k) => [k, { box: 4, attempts: 3, correct: 3 }]));
  await page.evaluate((s) => window.__game?.seedFactStats(s), stats);
  await openPicker(page, true);
  const topic = page.locator('details.lesson-topic[data-topic="13"]');
  if (!(await topic.evaluate((el) => (el as HTMLDetailsElement).open)))
    await topic.locator('summary').tap();
  await page.locator('button.lesson-row[data-lesson="66"]').tap();
  await expect(page.locator('.kit-clock-setter')).toBeVisible();
  await waitDialogSettled(page);
}

/** What a child cannot see or press on this frame, in words; empty when all of it fits. */
const problems = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const content = document.getElementById('dialog-content') as HTMLElement;
    const find = (s: string) => content.querySelector(s) as HTMLElement;
    const steps = find('.daily-steps');
    const found: string[] = [];
    for (const [name, box] of [
      ['dialog', content],
      ['item area', steps],
    ] as const) {
      const hidden = box.scrollHeight - box.clientHeight;
      if (hidden > 1) found.push(`${name} scrolls ${hidden}px`);
    }
    const area = steps.getBoundingClientRect();
    const frame = content.getBoundingClientRect();
    const face = find('.kit-clock-setter__face').getBoundingClientRect();
    const own = ['.kit-step__prompt', '.kit-clock-setter__face', '.kit-clock-setter__readout'];
    const buttons = [...content.querySelectorAll('.kit-clock-setter button')] as HTMLElement[];
    for (const el of [...own.map(find), ...buttons]) {
      const name = el.className.includes('__') ? el.className : (el.textContent ?? '');
      const r = el.getBoundingClientRect();
      if (r.top < area.top - 1 || r.bottom > area.bottom + 1 || r.right > area.right + 1)
        found.push(`${name} is cut off`);
      if (el.tagName === 'BUTTON') {
        if (r.width < 44 || r.height < 44)
          found.push(`${name} is ${Math.round(r.width)}x${Math.round(r.height)}`);
        const label = document.createRange();
        label.selectNodeContents(el);
        const ink = label.getBoundingClientRect();
        if (ink.left < r.left + 2 || ink.right > r.right - 2)
          found.push(`the label of ${name} touches the edge`);
      }
      const onFace =
        r.left < face.right - 1 &&
        r.right > face.left + 1 &&
        r.top < face.bottom - 1 &&
        r.bottom > face.top + 1;
      if (onFace && !el.classList.contains('kit-clock-setter__face'))
        found.push(`${name} lies on the face`);
    }
    // The hands turn about the centre, so one that is longer than the radius leaves the face.
    const reach = (hand: string) => find(`.kit-clock-setter__hand--${hand}`).offsetHeight;
    if (reach('minute') > face.width / 2 - 6) found.push(`minute hand ${reach('minute')}px`);
    if (reach('hour') > reach('minute') * 0.8) found.push(`hour hand ${reach('hour')}px`);
    for (const el of content.querySelectorAll('.feedback, .daily-footer button')) {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && (r.bottom > frame.bottom + 1 || r.top < frame.top - 1))
        found.push(`${el.className} is cut off`);
    }
    return found;
  });

test('the clock, its buttons and "Xong" fit the frame in every state', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set here; one project');
  await openSetClock(page);
  const seen: string[] = [];
  const check = async (state: string) => {
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      for (const p of await problems(page)) seen.push(`${state} ${width}x${height}: ${p}`);
    }
    await page.setViewportSize({ width: 412, height: 839 });
  };
  await check('asking');
  for (const rung of [1, 2, 3]) {
    await page.locator('.daily-hint').tap();
    await check(`hint ${rung}`);
  }
  await page.locator('.kit-clock-setter__done').tap();
  await expect(page.locator('#dialog-content .feedback')).not.toBeEmpty();
  await check('wrong time');
  expect(seen).toEqual([]);
});

test('on the small face a drag still grabs the hand under the finger', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frame is set here; one project');
  await openSetClock(page);
  await page.setViewportSize({ width: 740, height: 360 });
  const readout = page.locator('.kit-clock-setter__readout');
  /** Drags from the hand's tip at `from` degrees to `to` (0 is 12 o'clock, clockwise). */
  const drag = async (hand: 'hour' | 'minute', from: number, to: number) => {
    const { cx, cy, reach } = await page.evaluate((h) => {
      const face = document.querySelector('.kit-clock-setter__face') as HTMLElement;
      const r = face.getBoundingClientRect();
      const el = document.querySelector(`.kit-clock-setter__hand--${h}`) as HTMLElement;
      return { cx: r.x + r.width / 2, cy: r.y + r.height / 2, reach: el.offsetHeight - 3 };
    }, hand);
    const at = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      return [cx + reach * Math.sin(a), cy - reach * Math.cos(a)] as const;
    };
    await page.mouse.move(...at(from));
    await page.mouse.down();
    await page.mouse.move(...at(to), { steps: 12 });
    await page.mouse.up();
  };
  // Both hands start on 12, one over the other: only the drawn lengths tell the tips apart.
  await drag('minute', 0, 90);
  await expect(readout).toContainText('12:15');
  // At a quarter past, the hour hand has moved a quarter of the way to the next number.
  await drag('hour', 7.5, 127.5);
  await expect(readout).toContainText('4:15');
});

// The clock was the tallest step of the dialog. Now that it fits, hold it taller than the item
// area: a step that must scroll keeps its question in sight while the phone turns and the address
// bar comes and goes. Every scroll is recorded, because two wrong ones can cancel out.
test('a step taller than the item area never scrolls its question away', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set here; one project');
  await openSetClock(page);
  await page.addStyleTag({ content: '#dialog-content .kit-step { min-height: 290px }' });
  await page.evaluate(() => {
    const area = document.querySelector('#dialog-content .daily-steps') as HTMLElement;
    const prompt = area.querySelector('.kit-step__prompt') as HTMLElement;
    const lost: string[] = [];
    Object.assign(window, { __lost: lost });
    area.addEventListener('scroll', () => {
      const above = area.getBoundingClientRect().top - prompt.getBoundingClientRect().top;
      if (above > 1) lost.push(`${innerWidth}x${innerHeight}: ${Math.round(above)}px above`);
    });
  });
  for (const [width, height] of [
    [740, 360],
    [740, 372],
    [740, 360],
    [667, 375],
  ] as const) {
    await page.setViewportSize({ width, height });
    const over = await page.evaluate(async () => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const area = document.querySelector('#dialog-content .daily-steps') as HTMLElement;
      const step = area.querySelector('.kit-step') as HTMLElement;
      return step.offsetHeight - area.clientHeight;
    });
    expect(over, `the step is much taller than its area at ${width}x${height}`).toBeGreaterThan(12);
  }
  const lost = await page.evaluate(() => (window as unknown as { __lost: string[] }).__lost);
  expect(lost).toEqual([]);
});
