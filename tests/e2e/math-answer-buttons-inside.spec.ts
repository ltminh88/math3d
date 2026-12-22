// Math answer buttons must keep their whole label inside the button and
// the item inside its frame. The widest labels are the choose-all-correct
// statements (118 chars en) and the match tiles; on the practice dialog
// they used to scroll the item area and hide the done button. Measured on
// real items in the real dialog (lesson 25 choose-all-correct, lesson 2
// add-sub-match, each seeded oldest at box 5 so it leads its run), asking
// and after a wrong answer, at ten frames; one fake-frame case keeps the
// longest English labels, which no Vietnamese lesson item deals. Checks:
// text at least 2 px from every button edge (Range rects), no story or
// prompt line under the close button (Range rects again), buttons >= 44
// px, text >= 13 px (18 px for the statements on the wide frames, two
// columns), and no scrolling inside the dialog or the item area.
import { type Page, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { pinProfileUuid } from './pin-profile-uuid';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES = [
  [667, 375],
  [740, 360],
  [844, 390],
  [375, 667],
  [360, 640],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1194, 834],
  [1280, 720],
] as const;
const WIDE = new Set(['1024x768', '1194x834', '1280x720']);

const LONGEST = [
  'The big basket has 20 mangoes and the small one has 4 mangoes. The big basket has 16 times as many as the small one.',
  'The big basket has 40 oranges and the small one has 10 oranges. The big basket has 30 times as many as the small one.',
  'The big basket has 30 mangoes and the small one has 10 mangoes. The big basket has 3 more mangoes than the small one.',
  'The big basket has 35 bananas and the small one has 7 bananas. The big basket has 28 more bananas than the small one.',
];

interface Measured {
  worst: number;
  small: number;
  font: number;
  scroll: number;
  underClose: number;
  twoColumns: boolean;
  storyPadRight: number;
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const content = document.getElementById('dialog-content') as HTMLElement;
    const close = document.getElementById('close-dialog')?.getBoundingClientRect();
    const hitsClose = (r: DOMRect) =>
      !!close &&
      r.width > 0 &&
      r.left < close.right &&
      r.right > close.left &&
      r.top < close.bottom &&
      r.bottom > close.top;
    let worst = 999;
    let small = 0;
    let font = 99;
    let underClose = 0;
    const buttons = content.querySelectorAll(
      '.kit-multi__option, .kit-match__left, .kit-match__right',
    );
    for (const b of buttons) {
      const box = b.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      if (box.width < 44 || box.height < 44) small += 1;
      font = Math.min(font, Number.parseFloat(getComputedStyle(b).fontSize));
      const range = document.createRange();
      range.selectNodeContents(b);
      for (const r of range.getClientRects()) {
        if (!r.width) continue;
        worst = Math.min(
          worst,
          r.left - box.left,
          box.right - r.right,
          r.top - box.top,
          box.bottom - r.bottom,
        );
      }
      if (hitsClose(box)) underClose += 1;
    }
    // No line of the story or the prompt may run under the close button.
    for (const el of content.querySelectorAll('.kit-step-card__story, .kit-step__prompt')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) if (hitsClose(r)) underClose += 1;
    }
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    const first = buttons[0]?.getBoundingClientRect();
    const second = buttons[1]?.getBoundingClientRect();
    return {
      worst: Math.round(worst * 10) / 10,
      small,
      font,
      scroll: Math.max(
        content.scrollHeight - content.clientHeight,
        steps ? steps.scrollHeight - steps.clientHeight : 0,
      ),
      underClose,
      twoColumns: !!(
        first &&
        second &&
        Math.abs(first.top - second.top) < 2 &&
        second.left > first.left + 10
      ),
      storyPadRight: Math.min(
        ...[...content.querySelectorAll('.kit-step-card__story, .kit-step__prompt')].map((el) =>
          Number.parseFloat(getComputedStyle(el).paddingRight),
        ),
      ),
    };
  });
}

const failures: string[] = [];
const lines: string[] = [];

async function checkFrames(page: Page, label: string, wideFont = false): Promise<void> {
  for (const [w, h] of FRAMES) {
    await page.setViewportSize({ width: w, height: h });
    const m = await measure(page);
    const at = `${label} ${w}x${h}`;
    lines.push(`${at}: scroll ${m.scroll} font ${m.font} worst ${m.worst}`);
    if (m.worst < 2) failures.push(`${at}: text ${m.worst} px from a button edge`);
    if (m.scroll > 1) failures.push(`${at}: scrolls ${m.scroll} px`);
    if (m.small > 0) failures.push(`${at}: ${m.small} buttons under 44 px`);
    if (m.font < 13) failures.push(`${at}: text ${m.font} px under 13 px`);
    if (m.underClose > 0) failures.push(`${at}: ${m.underClose} lines/buttons under close`);
    if (h <= 520 && m.storyPadRight < 52)
      failures.push(`${at}: story leaves only ${m.storyPadRight} px for the close button`);
    if (wideFont && WIDE.has(`${w}x${h}`)) {
      if (m.font < 18) failures.push(`${at}: statement text ${m.font} px under 18 px`);
      if (!m.twoColumns) failures.push(`${at}: statements not in two columns`);
    }
  }
  await page.setViewportSize({ width: 1280, height: 720 });
}

/** Seeds `target` oldest at box 5, then opens its lesson so it leads. */
async function openLesson(
  page: Page,
  lesson: number,
  topic: number,
  target: string,
): Promise<void> {
  await page.evaluate((key) => window.__game?.seedFactStats({ [key]: { box: 5 } }), `sk:${target}`);
  await page.waitForTimeout(400);
  const others = skillsOfLesson(lesson).filter((k) => k !== `sk:${target}`);
  await page.evaluate(
    (stats) => window.__game?.seedFactStats(stats),
    Object.fromEntries(others.map((k) => [k, { box: 5 }])),
  );
  await page.locator('#open-lesson').click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
  const details = page.locator(`details.lesson-topic[data-topic="${topic}"]`);
  if (!(await details.evaluate((el) => (el as HTMLDetailsElement).open)))
    await details.locator('summary').click();
  const row = page.locator(`button.lesson-row[data-lesson="${lesson}"]`);
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await page.waitForFunction(() => '__lesson' in window);
  await waitDialogSettled(page);
  const state = await page.evaluate(() => window.__lesson?.state());
  expect(state?.skillId, `lesson ${lesson} leads with ${target}`).toBe(target);
}

test('math answer labels stay inside their buttons without scrolling', async ({
  page,
}, testInfo) => {
  test.skip(
    !['desktop-chromium', 'tablet-portrait'].includes(testInfo.project.name),
    'frames are resized inside the test',
  );
  failures.length = 0;
  lines.length = 0;
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000964');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);

  // Real four-statement item, lesson 25.
  await openLesson(page, 25, 4, 'choose-all-correct');
  await expect(page.locator('.kit-multi__option')).toHaveCount(4);
  await checkFrames(page, 'choose-all-correct asking', true);
  const multi = await page.evaluate(() => window.__lesson?.steps());
  const step = multi?.find((s) => s.kind === 'multi');
  if (step?.kind !== 'multi') throw new Error('multi step missing');
  const wrongId = await page
    .locator('.kit-multi__option')
    .evaluateAll(
      (els, ids) =>
        els.map((el) => (el as HTMLElement).dataset.choice).find((id) => id && !ids.includes(id)),
      step.ids,
    );
  if (!wrongId) throw new Error('no wrong statement to pick');
  await page.locator(`.kit-multi__option[data-choice="${wrongId}"]`).click();
  await page.locator('.kit-multi__done').click();
  await expect(page.locator('#dialog-content .feedback')).not.toBeEmpty();
  await checkFrames(page, 'choose-all-correct wrong', true);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');

  // Real match board, lesson 2.
  await openLesson(page, 2, 1, 'add-sub-match');
  await expect(page.locator('.kit-match__left')).toHaveCount(4);
  await checkFrames(page, 'add-sub-match asking');
  const match = await page.evaluate(() => window.__lesson?.steps());
  const mStep = match?.find((s) => s.kind === 'match');
  if (mStep?.kind !== 'match') throw new Error('match step missing');
  // Pair every letter with the next box over: a complete, wrong board.
  const lefts = page.locator('.kit-match__column').first().locator('button');
  const rights = page.locator('.kit-match__column').nth(1).locator('button');
  for (let li = 0; li < mStep.left.length; li++) {
    await lefts.nth(li).click();
    await rights.nth(((mStep.pairs[li] as number) + 1) % mStep.right.length).click();
  }
  await page.locator('.kit-match__done').click();
  await expect(page.locator('#dialog-content .feedback')).not.toBeEmpty();
  await checkFrames(page, 'add-sub-match wrong');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');

  // Fake frame, longest English labels only; plus the table-quiz answers
  // margin, which belongs to the practice box (daily-leave), not the bridge.
  await page.evaluate((labels) => {
    const content = document.getElementById('dialog-content') as HTMLElement;
    const options = labels
      .map((l) => `<button type="button" class="kit-multi__option">${l}</button>`)
      .join('');
    content.innerHTML =
      `<h2 id="dialog-title">Luyện tập hôm nay</h2><div class="dialog-eyebrow">CÂU 1/10</div>` +
      `<p class="daily-badge">🧠 Toán</p><div class="daily-scene"></div>` +
      `<div class="daily-steps"><section class="kit-step-card">` +
      `<p class="kit-step-card__story">Choose every correct statement.</p>` +
      `<ol class="kit-step-card__steps"><li class="kit-step"><p class="kit-step__prompt">Tick all that are true.</p>` +
      `<div class="kit-multi">${options}<button type="button" class="kit-multi__done primary">Done</button></div>` +
      `</li></ol></section></div><div class="daily-hint-area" hidden></div>` +
      `<p class="feedback" role="status"></p>` +
      `<div class="daily-footer"><button type="button" class="secondary daily-hint">💡 Gợi ý</button>` +
      `<button type="button" class="text-button daily-leave">Rời</button></div>`;
    (document.getElementById('dialog') as HTMLDialogElement).showModal();
  }, LONGEST);
  await checkFrames(page, 'longest en statements', true);
  await page.setViewportSize({ width: 844, height: 390 });
  const margins = await page.evaluate(() => {
    const content = document.getElementById('dialog-content') as HTMLElement;
    const answers =
      '<div class="answers"><button type="button" class="answer"><span>100</span></button></div>';
    content.innerHTML = `<h2 id="dialog-title">Cầu</h2><p class="equation">10 × 10 = ?</p>${answers}`;
    const bridge = getComputedStyle(content.querySelector('.answers') as HTMLElement).marginRight;
    content.innerHTML =
      `<h2 id="dialog-title">Luyện tập hôm nay</h2><p class="equation">10 × 10 = ?</p>${answers}` +
      '<button type="button" class="text-button daily-leave">Rời</button>';
    const practice = getComputedStyle(content.querySelector('.answers') as HTMLElement).marginRight;
    return { bridge, practice };
  });
  if (margins.bridge !== '0px')
    failures.push(`bridge answers margin-right ${margins.bridge}, want 0px`);
  if (margins.practice !== '52px')
    failures.push(`practice answers margin-right ${margins.practice}, want 52px`);

  console.log(lines.join('\n'));
  expect(failures).toEqual([]);
});
