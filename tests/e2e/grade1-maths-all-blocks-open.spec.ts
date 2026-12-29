// All six blocks of grade-1 maths are open for real: no test flag is set here, so the page of
// the younger child shows what a child at home sees, in both languages and at every size.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { answerDailyQuestion } from './play-part-of-a-run';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  openAs,
  type Press,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project; sizes are set below');
});

const BLOCKS = {
  vi: [
    'Số đến 10',
    'Cộng, trừ trong 10',
    'Số đến 100',
    'Cộng, trừ trong 100',
    'Hình và vị trí',
    'Độ dài và thời gian',
  ],
  en: [
    'Numbers to 10',
    'Add and subtract to 10',
    'Numbers to 100',
    'Add and subtract to 100',
    'Shapes and places',
    'Length and time',
  ],
} as const;
const FIRST = [1, 7, 13, 18, 22, 26];
const SIZES = [
  [1194, 834],
  [834, 1194],
  [1024, 694],
  [795, 834],
  [748, 670],
  [844, 390],
  [740, 360],
  [412, 839],
  [375, 667],
] as const;

const tab = (page: Page, name: string): Locator => page.getByRole('button', { name, exact: true });
const card = (page: Page, stage: number): Locator =>
  page.locator(`.english-home-card[data-stage="${stage}"]`);
const BLOCK_FROM = [1, 7, 13, 18, 22, 26];
/** Opens the block holding a stage, as a child taps its header, then taps the stage card. */
async function enterStage(page: Page, press: Press, stage: number): Promise<void> {
  const from = [...BLOCK_FROM].reverse().find((first) => first <= stage);
  const header = page.locator(
    `.english-home-block[data-block-from="${from}"] .english-home-block-header`,
  );
  if ((await header.getAttribute('aria-expanded')) !== 'true') await press(header);
  await expect(card(page, stage)).toBeVisible();
  await press(card(page, stage));
}
const maths = async (page: Page) => {
  const state = await page.evaluate(() => window.__math1?.state());
  if (!state) throw new Error('no maths stage on the screen');
  return state;
};

/** Answers the question on the panel right, by taps, whatever kind of answer it wants. */
async function answerRight(page: Page, press: Press): Promise<void> {
  await expect(page.locator('.level-layer .numberfort-card')).toBeVisible();
  for (let state = await maths(page); !state.answered; state = await maths(page)) {
    const step = state.steps[state.stepIndex];
    const row = page.locator('.numberfort-card .kit-step:not(.kit-step--done)').last();
    if (!step) throw new Error('a question with no step to answer');
    if (step.kind === 'choice') await press(row.locator('.kit-choices button').nth(step.index));
    else if (step.kind === 'number') {
      for (const digit of String(step.answer))
        await press(row.locator('.kit-pad').getByRole('button', { name: digit, exact: true }));
      await press(row.locator('.kit-pad__key--ok'));
    } else if (step.kind === 'verdict') await press(row.locator(`[data-verdict="${step.answer}"]`));
    else if (step.kind === 'multi') {
      for (const id of step.ids) await press(row.locator(`[data-choice="${id}"]`));
      await press(row.locator('.kit-multi__done'));
    } else if (step.kind === 'order') {
      for (const tile of step.answer) await press(row.locator(`[data-tile="${tile}"]`));
      await press(row.locator('.kit-order__done'));
    } else if (step.kind === 'match') {
      for (const [left, right] of step.pairs.entries()) {
        await press(row.locator(`[data-left="${left}"]`));
        await press(row.locator(`[data-right="${right}"]`));
      }
      await press(row.locator('.kit-match__done'));
    } else throw new Error(`a ${step.kind} question in a first stage`);
    await expect
      .poll(
        async () =>
          (await maths(page)).stepIndex !== state.stepIndex || (await maths(page)).answered,
      )
      .toBe(true);
  }
}

async function openMaths(page: Page, press: Press, lang: 'vi' | 'en'): Promise<void> {
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await press(tab(page, lang === 'vi' ? 'Toán' : 'Maths'));
  await expect(page.locator('.english-home-block-title')).toHaveText([...BLOCKS[lang]]);
}

test('a new child meets six blocks, first stages open and second stages locked', async ({
  page,
}, info) => {
  const press = presser(info);
  await openMaths(page, press, 'vi');
  for (const stage of FIRST) {
    await expect(card(page, stage), `stage ${stage}`).toBeEnabled();
    await expect(card(page, stage + 1), `stage ${stage + 1}`).toBeDisabled();
  }
  await expect(page.locator('.english-home-card')).toHaveCount(29);
});

for (const stage of [18, 22, 26])
  test(`the first stage of a later block answers a question (stage ${stage})`, async ({
    page,
  }, info) => {
    const press = presser(info);
    await openMaths(page, press, 'vi');
    await enterStage(page, press, stage);
    await answerRight(page, press);
    expect((await maths(page)).answered).toBe(true);
  });

test('stage 29 plays a whole run to its stars', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE1_NAME);
  const stars = Array.from({ length: 28 }, (_, i) => (i >= 25 ? 1 : 0));
  await page.evaluate((seed) => window.__game?.seedStageProgress('math1', seed), stars);
  await press(tab(page, 'Toán'));
  await expect(card(page, 29)).toBeEnabled();
  await enterStage(page, press, 29);
  await expect(page.locator('.level-layer .numberfort-card')).toBeVisible();
  const { total } = await maths(page);
  for (let round = 0; round < total; round++) {
    await expect.poll(async () => (await maths(page)).round).toBe(round);
    await answerRight(page, press);
    await press(page.locator('.numberfort-next'));
  }
  await expect(page.locator('.numberfort-stars')).toHaveAttribute('data-stars', /^[123]$/);
});

/** Nothing cut sideways, no sideways scroll, cards and buttons tall enough to tap. */
async function expectFits(page: Page, root: string, size: string): Promise<void> {
  const seen = await page.evaluate((selector) => {
    const host = document.querySelector(selector) as HTMLElement;
    const boxes = [...host.querySelectorAll<HTMLElement>('*')]
      .filter((el) => el.offsetParent !== null || el === host)
      .map((el) => el.getBoundingClientRect())
      .filter((box) => box.width > 0 && box.height > 0);
    const height = (els: Element[]) =>
      Math.min(
        ...els
          .map((el) => (el as HTMLElement).getBoundingClientRect().height)
          .filter((one) => one > 0),
      );
    return {
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      hostSideways: host.scrollWidth - host.clientWidth,
      beyond: Math.max(...boxes.map((box) => box.right)) - window.innerWidth,
      before: -Math.min(...boxes.map((box) => box.left)),
      cards: height([...host.querySelectorAll('.english-home-card')]),
      buttons: height([...host.querySelectorAll('button:not(.english-home-card)')]),
    };
  }, root);
  expect(seen.sideways, `${size} page scrolls sideways`).toBeLessThanOrEqual(1);
  expect(seen.hostSideways, `${size} ${root} scrolls sideways`).toBeLessThanOrEqual(1);
  expect(seen.beyond, `${size} cut on the right`).toBeLessThanOrEqual(1);
  expect(seen.before, `${size} cut on the left`).toBeLessThanOrEqual(1);
  if (root === '#english-home')
    expect(seen.cards, `${size} stage cards`).toBeGreaterThanOrEqual(56);
  expect(seen.buttons, `${size} buttons`).toBeGreaterThanOrEqual(44);
}

for (const lang of ['vi', 'en'] as const)
  test(`six blocks and the parents' progress fit at every size (${lang})`, async ({
    page,
    browser,
  }, info) => {
    const press = presser(info);
    let shown = page;
    if (lang === 'en') {
      const context = await browser.newContext({
        locale: 'en-US',
        viewport: { width: 1194, height: 834 },
        hasTouch: true,
      });
      shown = await context.newPage();
      await shown.addInitScript(() =>
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
      );
    }
    await openAs(shown, GRADE1_NAME);
    await shown.evaluate(() => window.__game?.seedStageProgress('math1', Array(29).fill(1)));
    await press(tab(shown, lang === 'vi' ? 'Toán' : 'Maths'));
    await expect(shown.locator('.english-home-block-title')).toHaveText([...BLOCKS[lang]]);
    for (const [width, height] of SIZES) {
      await shown.setViewportSize({ width, height });
      for (const from of BLOCK_FROM) {
        const header = shown.locator(
          `.english-home-block[data-block-from="${from}"] .english-home-block-header`,
        );
        if ((await header.getAttribute('aria-expanded')) !== 'true') await press(header);
        await expectFits(shown, '#english-home', `${lang} ${width}x${height} block ${from}`);
      }
    }
    await shown.setViewportSize({ width: 1194, height: 834 });
    await shown.locator('#settings').tap();
    await waitDialogSettled(shown);
    await shown.locator('#grade1-maths-progress').tap();
    await waitDialogSettled(shown);
    await expect(shown.locator('.g1-progress-row')).toHaveCount(6);
    for (const [width, height] of SIZES) {
      await shown.setViewportSize({ width, height });
      await expectFits(shown, '#dialog', `${lang} ${width}x${height} progress`);
    }
    if (lang === 'en') await shown.context().close();
  });

test('daily practice of a child who played all six blocks asks the later blocks too', async ({
  page,
}) => {
  await openAs(page, GRADE1_NAME);
  const later = ['g1-round-tens', 'g1-flat-shapes', 'g1-longer-shorter'];
  const mathsSkills = ['g1-count-to-5', 'g1-join-groups', 'g1-to-twenty', ...later];
  const english = ['en-letters-a-d', 'en-words-a-d', 'en-topic-animals'];
  await page.evaluate(
    (skills) =>
      window.__game?.seedFactStats(
        Object.fromEntries(skills.map((id) => [`sk:${id}`, { box: 1 }])),
      ),
    [...mathsSkills, ...english],
  );
  await page.evaluate(() => window.__game?.seedStageProgress('math1', Array(29).fill(1)));
  await page.locator('#english-home-daily').tap();
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const total = await page.evaluate(() => window.__daily?.state().total ?? 0);
  expect(total).toBeGreaterThan(0);
  const content = page.locator('#dialog-content');
  const asked: string[] = [];
  for (let i = 0; i < total; i++) {
    await expect.poll(async () => page.evaluate(() => window.__daily?.state().index)).toBe(i);
    const skill = await page.evaluate(() => window.__daily?.state().skillId ?? '');
    asked.push(skill);
    if (mathsSkills.includes(skill)) await answerDailyQuestion(page);
    else {
      await expect
        .poll(() => page.evaluate(() => window.__game?.island.currentAnswer() ?? null))
        .not.toBeNull();
      const answer = (await page.evaluate(() => window.__game?.island.currentAnswer())) as {
        index?: number;
        pairs?: readonly { word: string }[];
        words?: readonly string[];
      };
      if (answer.index !== undefined)
        await content.locator('.english-choice').nth(answer.index).tap();
      for (const { word } of answer.pairs ?? [])
        for (const side of [0, 1])
          await content
            .locator('.english-pair-column')
            .nth(side)
            .getByRole('button', { name: word, exact: true })
            .tap();
      for (const word of answer.words ?? [])
        await content.getByRole('button', { name: word, exact: true }).tap();
      if ((answer.words ?? []).length > 0) await content.locator('.english-check').tap();
      const listen = content.locator('.english-listen');
      if (await listen.isVisible()) await listen.tap();
    }
    await content.locator('.daily-next').tap();
  }
  for (const skill of later) expect(asked, skill).toContain(skill);
  expect(asked.filter((skill) => skill.startsWith('g1-')).length).toBeLessThanOrEqual(7);
});
