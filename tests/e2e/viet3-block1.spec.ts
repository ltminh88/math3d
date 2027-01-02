// Block 1 of grade-3 Vietnamese as a child meets it: no test flag, real taps, on a
// landscape tablet and an upright phone. The older child goes in by the door, stages
// open one after another with their stars and coins, leaving mid-run keeps old stars,
// the younger child sees nothing new, a save code carries the stars to a blank
// machine, and the daily sitting asks Vietnamese questions but never a reading one.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { passParentPin } from './save-code-pin-helper';
import { GRADE1_NAME, GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';
import { answerDailyVietnamese, sortIntoGroups } from './viet3-answer-by-taps';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(async ({ page }, info) => {
  test.skip(
    info.project.name !== 'tablet-landscape' && info.project.name !== 'mobile-pixel',
    'a landscape tablet and an upright phone',
  );
  await page.setViewportSize(
    info.project.name === 'mobile-pixel'
      ? { width: 412, height: 839 }
      : { width: 1194, height: 834 },
  );
});

const card = (page: Page, stage: number): Locator =>
  page.locator(`#english-home .english-home-card[data-stage="${stage}"]`);
const coins = (page: Page) => page.evaluate(() => window.__game?.snapshot()?.wallet.coins ?? -1);
const viet3 = async (page: Page) => {
  await page.waitForFunction(() => '__viet3' in window, undefined, { timeout: 30_000 });
  const state = await page.evaluate(() => window.__viet3?.state());
  if (!state) throw new Error('no vietnamese stage on the screen');
  return state;
};

/** Answers the question on the panel right, by taps, whatever kind of answer it wants. */
async function answerRight(page: Page, press: Press): Promise<void> {
  for (let state = await viet3(page); !state.answered; state = await viet3(page)) {
    const step = state.steps[state.stepIndex];
    const row = page.locator('.kit-step:not(.kit-step--done)').last();
    if (!step) throw new Error('a question with no step to answer');
    if (step.kind === 'choice') await press(row.locator('.kit-choices button').nth(step.index));
    else if (step.kind === 'multi') {
      for (const id of step.ids) await press(row.locator(`[data-choice="${id}"]`));
      await press(row.locator('.kit-multi__done'));
    } else if (step.kind === 'order') {
      for (const tile of step.answer) await press(row.locator(`[data-tile="${tile}"]`));
      await press(row.locator('.kit-order__done'));
    } else if (step.kind === 'match') await sortIntoGroups(row, step.pairs);
    else throw new Error(`a ${step.kind} question in block 1`);
    await expect
      .poll(
        async () =>
          (await viet3(page)).stepIndex !== state.stepIndex || (await viet3(page)).answered,
      )
      .toBe(true);
  }
}

/** Plays the stage the child just entered: eight questions, "Câu n/8" on each. */
async function playStage(page: Page, press: Press, stage: number): Promise<void> {
  const before = await coins(page);
  for (let round = 0; round < 8; round++) {
    await expect.poll(async () => (await viet3(page)).round).toBe(round);
    await expect(page.locator('.numberfort-progress')).toContainText(`Câu ${round + 1}/8`);
    await answerRight(page, press);
    await press(page.locator('.numberfort-next'));
  }
  await expect(page.locator('.numberfort-done')).toBeVisible();
  await expect(page.locator('.numberfort-stars')).toHaveAttribute('data-stars', '3');
  await expect(page.locator('.numberfort-stage-line')).toHaveText(`Chặng ${stage} · 3 sao`);
  await expect(page.locator('.completion-rewards').first()).toContainText('xu');
  await press(page.locator('.numberfort-back'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  await expect(card(page, stage).locator('.english-home-card-stars')).toHaveText('★★★');
  await expect.poll(() => coins(page)).toBeGreaterThan(before);
}

for (const lang of ['vi', 'en'] as const)
  test(`the two doors stand in one row at every window (${lang})`, async ({ browser }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'the test opens every window itself');
    test.setTimeout(SLOW_TEST_MS * 4);
    const windows = [
      [1194, 834],
      [834, 1194],
      [844, 390],
      [740, 360],
      [667, 375],
      [412, 839],
      [390, 797],
      [375, 667],
      [360, 592],
    ] as const;
    const faults: string[] = [];
    for (const [width, height] of windows) {
      const context = await browser.newContext({
        locale: 'vi-VN',
        viewport: { width, height },
        hasTouch: true,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      await page.addInitScript((l) => {
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
      }, lang);
      await openAs(page, GRADE3_NAME);
      const found = await page.evaluate(() => {
        const out: string[] = [];
        const doors = document.querySelector('.start-doors') as HTMLElement;
        const buttons = [...doors.querySelectorAll<HTMLElement>('.play-button')];
        const [a, b] = buttons.map((one) => one.getBoundingClientRect());
        if (!a || !b) return ['a door is missing'];
        if (Math.abs(a.top - b.top) > 0.5 || Math.abs(a.bottom - b.bottom) > 0.5)
          out.push(`tops ${a.top}/${b.top}, bottoms ${a.bottom}/${b.bottom}`);
        const row = doors.getBoundingClientRect();
        if (Math.abs(row.height - a.height) > 0.5)
          out.push(`row ${row.height} for a ${a.height} door`);
        if (a.height < 55.5) out.push(`door ${a.height} tall`);
        for (const button of buttons) {
          const rect = button.getBoundingClientRect();
          if (
            rect.left < -0.5 ||
            rect.top < -0.5 ||
            rect.right > innerWidth + 0.5 ||
            rect.bottom > innerHeight + 0.5
          )
            out.push(`"${button.textContent?.trim()}" is out of the window`);
          const range = document.createRange();
          range.selectNodeContents(button);
          const lines = [...range.getClientRects()].filter((l) => l.width > 0);
          for (const line of lines)
            if (
              line.left - rect.left < 4 ||
              rect.right - line.right < 4 ||
              line.top - rect.top < 4 ||
              rect.bottom - line.bottom < 4
            )
              out.push(
                `"${button.textContent?.trim()}" words ${Math.round(line.left - rect.left)}/${Math.round(rect.right - line.right)} from the sides`,
              );
          // The name of the subject itself, without its grade: never on two lines.
          const tops = new Set<number>();
          for (const node of button.childNodes) {
            if (node.nodeType !== Node.TEXT_NODE) continue;
            const words = document.createRange();
            words.selectNodeContents(node);
            for (const l of words.getClientRects()) if (l.width > 1) tops.add(Math.round(l.top));
          }
          if (tops.size > 1)
            out.push(`"${button.textContent?.trim()}" breaks inside the subject name`);
        }
        const card = document.querySelector('#welcome') as HTMLElement;
        if (card.scrollHeight - card.clientHeight > 1) out.push('the card scrolls');
        return out;
      });
      faults.push(...found.map((f) => `${lang} ${width}x${height}: ${f}`));
      await context.close();
    }
    expect(faults).toEqual([]);
  });

test('the older child opens block 1 stage by stage', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  const english = page.locator('#play-english');
  const door = page.locator('#play-viet3');
  await expect(door).toBeVisible();
  const [a, b] = [await english.boundingBox(), await door.boundingBox()];
  expect(Math.abs((a?.y ?? 0) - (b?.y ?? 0))).toBeLessThanOrEqual(2);
  await press(door);
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  await expect(card(page, 1)).toBeEnabled();
  for (const stage of [2, 3, 4]) await expect(card(page, stage)).toBeDisabled();

  for (const stage of [1, 2, 3, 4]) {
    await press(card(page, stage));
    if (stage === 2) {
      // Leaving mid-run keeps the stars already won.
      await answerRight(page, press);
      await press(page.locator('.level-leave'));
      await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
      await expect(card(page, 1).locator('.english-home-card-stars')).toHaveText('★★★');
      await expect(card(page, 2)).toBeEnabled();
      await press(card(page, 2));
    }
    await playStage(page, press, stage);
    if (stage < 4) await expect(card(page, stage + 1)).toBeEnabled();
  }
});

test('the younger child sees nothing new', async ({ page }) => {
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#play-viet3')).toHaveCount(0);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('.home-subject-tab')).toHaveText(['Tiếng Anh', 'Toán', 'Tiếng Việt']);
});

test('a save code carries the new stars to a blank machine', async ({ browser }, info) => {
  const press = presser(info);
  const frame =
    info.project.name === 'mobile-pixel'
      ? { width: 412, height: 839 }
      : { width: 1194, height: 834 };
  const machine = async (): Promise<Page> => {
    const context = await browser.newContext({ locale: 'vi-VN', viewport: frame, hasTouch: true });
    return context.newPage();
  };
  const first = await machine();
  await openAs(first, GRADE3_NAME);
  await press(first.locator('#play-viet3'));
  await press(card(first, 1));
  await playStage(first, press, 1);
  await press(first.locator('#english-home-menu'));
  await press(first.locator('#settings'));
  await waitDialogSettled(first);
  await press(first.locator('#export-save-code'));
  const code = await first.locator('#save-code-output').inputValue();
  await first.context().close();

  const second = await machine();
  await openAs(second, GRADE3_NAME);
  await press(second.locator('#import-save-code'));
  await second.locator('#save-code-input').fill(code);
  await press(second.locator('#save-code-confirm'));
  await passParentPin(second);
  await expect(second.locator('#dialog')).not.toHaveAttribute('open', '');
  await press(second.locator('#play-viet3'));
  await expect(card(second, 1).locator('.english-home-card-stars')).toHaveText('★★★');
  await expect(card(second, 2)).toBeEnabled();
  await second.context().close();
});

test('the daily sitting asks vietnamese, never a reading question', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(
    (ids) =>
      window.__game?.seedFactStats(Object.fromEntries(ids.map((id) => [`sk:${id}`, { box: 1 }]))),
    [
      'wp-times-then-add',
      'wp-divide-then-add',
      'pattern-skip-count',
      'geo-midpoint',
      'viet3-stage1',
      'viet3-stage2',
      'viet3-stage3',
      'viet3-stage4',
    ],
  );
  await press(page.locator('#open-daily'));
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window, undefined, { timeout: 30_000 });
  const total = (await page.evaluate(() => window.__daily?.state()?.total)) ?? 0;
  const asked: string[] = [];
  for (let i = 0; i < total; i++) {
    await expect.poll(async () => page.evaluate(() => window.__daily?.state()?.index)).toBe(i);
    asked.push((await page.evaluate(() => window.__daily?.state()?.skillId)) ?? '');
    await answerDailyVietnamese(page);
    await press(page.locator('#dialog-content .daily-next'));
  }
  const vietnamese = asked.filter((id) => id.startsWith('viet3-'));
  expect(vietnamese.length).toBeGreaterThan(0);
  expect(vietnamese.length).toBeLessThanOrEqual(4);
  expect(asked).not.toContain('viet3-stage1');
});
