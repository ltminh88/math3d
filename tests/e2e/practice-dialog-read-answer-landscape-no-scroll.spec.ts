// The read-and-answer item in "Luyện tập hôm nay" must fit landscape
// phone frames whole in every state: once answered, the gloss line
// under the choices sat below the item area and the child had to
// scroll to read it. Only the one skill is seeded, so the day plans
// exactly this item. Measured asking, after a wrong tap with both
// hint rungs open, and answered, at the four landscape phone frames.
// Two items are computed from the bank below: the longest (most reading
// lines, then most choices, then most characters), which once left a third
// choice cut off below the item area, and the one with the widest answers,
// whose words once spilled over their buttons. The profile ids are
// searched, not pinned by hand, so the day deals exactly those items.
import { type Page, test } from '@playwright/test';
import { LOOK_READING_TEXTS } from '../../src/english/content/look/look-reading-texts';
import { dayNumber } from '../../src/learning/daily-intervals';
import { dailySeed } from '../../src/learning/daily-planner';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { drawDailyEnglishItem } from '../../src/ui/english/english-daily-item-draw';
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
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;
const HOME = FRAMES[3];
const DAY = new Date(2026, 11, 22, 8, 0, 0);

interface BankItem {
  readonly lines: readonly string[];
  readonly prompt: string;
  readonly choices: readonly string[];
}

const BANK: readonly BankItem[] = LOOK_READING_TEXTS.flatMap((text) =>
  text.questions.map(({ prompt, choices }) => ({ lines: text.lines, prompt, choices })),
);

/** The bank's item with the highest rank, the first one on a tie. */
function topItem(rank: (item: BankItem) => number): BankItem {
  return BANK.reduce((best, item) => (rank(item) > rank(best) ? item : best));
}

/** Lines first, then choices, so both picks have the tallest shape. */
const shapeRank = (item: BankItem) => item.lines.length * 1_000_000 + item.choices.length * 10_000;
const answerSize = (item: BankItem) => item.choices.join('').length;

const PICKS: readonly { readonly name: string; readonly item: BankItem }[] = [
  {
    name: 'longest',
    item: topItem(
      (item) =>
        shapeRank(item) + item.lines.join('').length + item.prompt.length + answerSize(item),
    ),
  },
  { name: 'widest-answered', item: topItem((item) => shapeRank(item) + answerSize(item)) },
];

/** First profile id whose day deals exactly this item. */
function profileFor(want: BankItem): string {
  const today = dayNumber(DAY.getTime());
  for (let n = 1; n < 20_000; n++) {
    const uuid = `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
    const seed = dailySeed(today, uuid);
    const { item } = drawDailyEnglishItem(
      'en-look-read-answer',
      5,
      mulberry32(seed ^ 0x9e3779b9),
      [],
    );
    if (
      item.kind === 'read-and-answer' &&
      item.text.join('\n') === want.lines.join('\n') &&
      item.question === want.prompt &&
      item.choices.length === want.choices.length
    ) {
      return uuid;
    }
  }
  throw new Error(`no profile deals the item "${want.prompt}"`);
}

async function checkFrames(page: Page, state: string, failures: string[]): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const content = document.getElementById('dialog-content') as HTMLElement;
      const frame = content.getBoundingClientRect();
      const buttons = [...content.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const small = buttons.filter((b) => {
        const r = b.getBoundingClientRect();
        const floor = /\p{Extended_Pictographic}/u.test(b.textContent ?? '') ? 45 : 44;
        return r.width < floor || r.height < floor;
      }).length;
      const tinyText = [...content.querySelectorAll('p, span, button')]
        .filter((el) => (el.textContent ?? '').trim().length > 0)
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width > 0 && r.height > 0 && Number.parseFloat(getComputedStyle(el).fontSize) < 13
          );
        }).length;
      const steps = content.querySelector('.daily-steps') as HTMLElement;
      const stepsFrame = steps.getBoundingClientRect();
      const cut = [
        ...content.querySelectorAll('.english-gloss, .feedback, .daily-footer, .daily-next'),
      ]
        .map((el) => el.getBoundingClientRect())
        .filter(
          (r) =>
            r.height > 0 &&
            (r.top < frame.top - 1 ||
              r.bottom > frame.bottom + 1 ||
              r.left < frame.left - 1 ||
              r.right > frame.right + 1),
        ).length;
      const choicesCut = [...content.querySelectorAll('.english-choice-grid button')]
        .map((el) => el.getBoundingClientRect())
        .filter(
          (r) =>
            r.height > 0 &&
            (r.top < stepsFrame.top - 1 ||
              r.bottom > stepsFrame.bottom + 1 ||
              r.left < stepsFrame.left - 1 ||
              r.right > stepsFrame.right + 1),
        ).length;
      const gloss = content.querySelector('.english-gloss') as HTMLElement;
      const glossRect = gloss.getBoundingClientRect();
      const glossCut =
        glossRect.height > 0 &&
        (glossRect.top < stepsFrame.top - 1 || glossRect.bottom > stepsFrame.bottom + 1)
          ? 1
          : 0;
      const close = (
        document.getElementById('close-dialog') as HTMLElement
      ).getBoundingClientRect();
      const underClose = buttons
        .map((b) => b.getBoundingClientRect())
        .filter(
          (r) =>
            r.left < close.right &&
            r.right > close.left &&
            r.top < close.bottom &&
            r.bottom > close.top,
        ).length;
      // The box of a text spans its whole column: measure the words themselves.
      const inkOf = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()].filter((r) => r.width > 0);
      };
      const textUnderClose = [
        ...content.querySelectorAll('.english-cue, .english-question, .english-read-line'),
      ].filter((el) =>
        inkOf(el).some(
          (r) =>
            r.left < close.right &&
            r.right > close.left &&
            r.top < close.bottom &&
            r.bottom > close.top,
        ),
      ).length;
      const spilled = [...content.querySelectorAll('.english-choice-grid button')]
        .filter((b) => {
          const box = b.getBoundingClientRect();
          return inkOf(b).some((r) => r.left < box.left + 2 || r.right > box.right - 2);
        })
        .map((b) => b.textContent);
      return {
        overflowY: content.scrollHeight - content.clientHeight,
        itemOverflowY: steps.scrollHeight - steps.clientHeight,
        small,
        tinyText,
        cut,
        glossCut,
        choicesCut,
        underClose,
        textUnderClose,
        spilled,
      };
    });
    const at = `${state} ${frame.width}x${frame.height}`;
    if (m.overflowY > 1) failures.push(`${at}: dialog scrolls ${m.overflowY} px`);
    if (m.itemOverflowY > 1) failures.push(`${at}: item area scrolls ${m.itemOverflowY} px`);
    if (m.small > 0) failures.push(`${at}: ${m.small} buttons under their floor`);
    if (m.tinyText > 0) failures.push(`${at}: ${m.tinyText} texts under 13 px`);
    if (m.cut > 0) failures.push(`${at}: gloss, feedback, footer or next cut off`);
    if (m.glossCut > 0) failures.push(`${at}: gloss below the item area`);
    if (m.choicesCut > 0) failures.push(`${at}: ${m.choicesCut} choices outside the item area`);
    if (m.underClose > 0) failures.push(`${at}: ${m.underClose} buttons under the close button`);
    if (m.textUnderClose > 0)
      failures.push(`${at}: ${m.textUnderClose} texts under the close button`);
    if (m.spilled.length > 0)
      failures.push(`${at}: answers wider than their button: ${m.spilled.join(', ')}`);
  }
  await page.setViewportSize(HOME);
}

for (const pick of PICKS) {
  test(`the ${pick.name} read-and-answer item fits landscape phone frames in daily practice`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.addInitScript((startMs) => {
      Date.now = () => startMs;
    }, DAY.getTime());
    await pinProfileUuid(page, profileFor(pick.item));
    await page.setViewportSize(HOME);
    await page.goto('/');
    await waitForStoreBoot(page, { timeout: 120_000 });
    await page.waitForFunction(() => '__game' in window);
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
    await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
    await page.evaluate(() =>
      window.__game?.seedFactStats({ 'sk:en-look-read-answer': { box: 5 } }),
    );
    await page.locator('#open-daily').tap();
    await expect(page.locator('#dialog')).toHaveAttribute('open', '');
    await waitDialogSettled(page);
    await expect(page.locator('.english-widget[data-kind="read-and-answer"]')).toBeVisible();
    const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
    if (expected?.kind !== 'read-and-answer') throw new Error('expected the read item');

    const failures: string[] = [];
    await checkFrames(page, 'asking', failures);

    const wrong = expected.index === 0 ? 1 : 0;
    await page.locator(`.english-choice-grid [data-choice-index="${wrong}"]`).tap();
    await page.locator('.daily-hint').tap();
    await page.locator('.daily-hint').tap();
    await page.waitForTimeout(500);
    await checkFrames(page, 'wrong+hint', failures);

    await page.locator(`.english-choice-grid [data-choice-index="${expected.index}"]`).tap();
    await expect(page.locator('.daily-next')).toBeVisible();
    await checkFrames(page, 'answered', failures);

    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
  });
}
