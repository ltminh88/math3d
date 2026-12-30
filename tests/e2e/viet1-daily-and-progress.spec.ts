// The wiring of grade-1 Vietnamese into the page, once its stages open: Vietnamese stars
// alone open "Luyện tập hôm nay", a sitting of all three subjects is played through by taps
// with every Vietnamese question read by its own speaker, the parent's progress counts the
// Vietnamese stars, and while the stages are still closed no Vietnamese question joins the
// sitting and the progress dialog is the maths one of main. A dialog opened from another
// starts at its top; the same dialog drawn again keeps its place.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { answerDailyQuestion } from './play-part-of-a-run';
import { giveTheDeviceAVoice, heardSoFar } from './spoken-questions';
import { GRADE1_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const MATHS = ['g1-count-to-5', 'g1-add-within-10'];
const ENGLISH = ['en-letters-a-d', 'en-words-a-d'];
const VIET = ['viet1-stage1', 'viet1-stage2', 'viet1-stage3'];

const daily = (page: Page) => page.evaluate(() => window.__daily?.state() ?? null);
const heardWords = async (page: Page): Promise<string[]> =>
  (await heardSoFar(page)).filter((words) => words !== '—');

async function openGrade1(
  page: Page,
  ready: { maths: boolean; viet: boolean },
  voiceWaitsForTap = false,
): Promise<void> {
  await page.addInitScript(({ maths, viet }) => {
    globalThis.__MATH1_READY__ = maths;
    globalThis.__VIET1_READY__ = viet;
  }, ready);
  await giveTheDeviceAVoice(page, voiceWaitsForTap);
  // Count the silent utterance that unlocks the voice inside a tap: a sitting whose
  // questions are read aloud must ask for it when it opens, Vietnamese alone included.
  await page.addInitScript(() => {
    const voice = (
      globalThis as unknown as { __testSpeech: { speak(words: { text: string }): void } }
    ).__testSpeech;
    const speak = voice.speak;
    Object.assign(globalThis, { __voiceUnlocks: 0 });
    voice.speak = (words) => {
      if (!words.text.trim())
        (globalThis as unknown as { __voiceUnlocks: number }).__voiceUnlocks++;
      speak(words);
    };
  });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
}

async function seedSkills(page: Page, skills: readonly string[]): Promise<void> {
  await page.evaluate(
    (ids) =>
      window.__game?.seedFactStats(Object.fromEntries(ids.map((id) => [`sk:${id}`, { box: 1 }]))),
    [...skills],
  );
}

async function openDaily(page: Page): Promise<number> {
  await page.locator('#english-home-daily').tap();
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window, undefined, { timeout: 30_000 });
  return (await daily(page))?.total ?? 0;
}

/**
 * What the speaker of the Vietnamese question on screen must say: the command alone, as
 * vietQuestionAloud makes it — the word to read after the colon stays unsaid, and a
 * listening question then reads its word, which is the right picture's name.
 */
async function vietAloudExpected(page: Page): Promise<string> {
  const story = (await page.locator('#dialog-content .kit-step-card__story').innerText()).trim();
  if (story.startsWith('Nghe từ được đọc')) {
    const steps = await page.evaluate(() => window.__daily?.steps() ?? null);
    const step = steps?.[0];
    const word = step?.kind === 'choice' ? step.label : '';
    return `${story} ${word}.`;
  }
  const colon = story.indexOf(':');
  return colon >= 0 ? `${story.slice(0, colon)}.` : story;
}

/** The speaker stands on the card and says the command of this very question. */
async function expectVietSpeaker(page: Page): Promise<void> {
  const content = page.locator('#dialog-content');
  await expect(content.locator('.kit-question-speaker')).toBeVisible();
  const expected = await vietAloudExpected(page);
  const before = (await heardWords(page)).length;
  await content.locator('.kit-question-speaker').tap();
  await expect
    .poll(async () => (await heardWords(page)).length, 'the speaker says the question')
    .toBeGreaterThan(before);
  expect((await heardWords(page)).at(-1)).toBe(expected);
}

interface EnglishAnswer {
  readonly index?: number;
  readonly pairs?: readonly { word: string }[];
  readonly words?: readonly string[];
}

async function answerEnglish(page: Page): Promise<void> {
  const answerOf = () =>
    page.evaluate(
      () => window.__game?.island.currentAnswer() ?? null,
    ) as Promise<EnglishAnswer | null>;
  await expect.poll(answerOf).not.toBeNull();
  const { index, pairs = [], words = [] } = (await answerOf()) as EnglishAnswer;
  if (index !== undefined) await page.locator('.english-choice').nth(index).tap();
  for (const { word } of pairs)
    for (const side of [0, 1])
      await page
        .locator('.english-pair-column')
        .nth(side)
        .getByRole('button', { name: word, exact: true })
        .tap();
  for (const word of words) await page.getByRole('button', { name: word, exact: true }).tap();
  if (words.length > 0) await page.locator('.english-check').tap();
  const listen = page.locator('#dialog-content .english-listen');
  if (await listen.isVisible()) await listen.tap();
}

/** Plays the whole sitting by taps, checking every Vietnamese speaker on the way. */
async function playSitting(page: Page, total: number): Promise<string[]> {
  const content = page.locator('#dialog-content');
  const asked: string[] = [];
  for (let i = 0; i < total; i++) {
    await expect.poll(async () => (await daily(page))?.index).toBe(i);
    const skill = (await daily(page))?.skillId ?? '';
    asked.push(skill);
    if (VIET.includes(skill)) {
      await expectVietSpeaker(page);
      await answerDailyQuestion(page);
    } else if (MATHS.includes(skill)) {
      await answerDailyQuestion(page);
    } else {
      await answerEnglish(page);
    }
    await content.locator('.daily-next').tap();
  }
  await expect(content).toContainText('Xong rồi!');
  return asked;
}

test('Vietnamese stars alone open the daily practice, read aloud from the first question', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  // An iPad speaks only after a tap asked it to: the tap that opens the sitting must
  // unlock the voice for a sitting of Vietnamese questions alone.
  await openGrade1(page, { maths: false, viet: true }, true);
  await seedSkills(page, VIET.slice(0, 2));
  await page.evaluate(() => window.__game?.seedStageProgress('viet1', [1]));

  const total = await openDaily(page);
  expect(total).toBe(2);
  expect((await daily(page))?.skillId).toMatch(/^viet1-stage/);
  const unlocks = await page.evaluate(
    () => (globalThis as unknown as { __voiceUnlocks?: number }).__voiceUnlocks ?? 0,
  );
  expect(unlocks, 'opening the sitting unlocks the voice').toBeGreaterThan(0);
  // The first question is read by itself, before any speaker is pressed.
  const expected = await vietAloudExpected(page);
  await expect
    .poll(async () => (await heardWords(page)).at(-1), 'the first question reads itself')
    .toBe(expected);

  const asked = await playSitting(page, total);
  expect(asked.slice().sort()).toEqual(VIET.slice(0, 2).sort());
});

test('a sitting of maths, English and Vietnamese, played through by taps', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade1(page, { maths: true, viet: true }, true);
  await seedSkills(page, [...MATHS, ...ENGLISH, ...VIET]);
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [1]));
  await page.evaluate(() => window.__game?.seedStageProgress('viet1', [1]));

  const total = await openDaily(page);
  expect(total).toBe(MATHS.length + ENGLISH.length + VIET.length);
  const asked = await playSitting(page, total);
  expect(asked.slice().sort()).toEqual([...MATHS, ...ENGLISH, ...VIET].sort());
});

test('the progress dialog counts the Vietnamese stars, not the maths ones', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade1(page, { maths: true, viet: true });
  // Maths has one stage passed, Vietnamese three: reading either for the other shows.
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [2]));
  await page.evaluate(() => window.__game?.seedStageProgress('viet1', [3, 2, 1]));

  await page.locator('#settings').tap();
  await waitDialogSettled(page);
  await page.locator('#grade1-maths-progress').tap();
  await waitDialogSettled(page);
  await expect(page.locator('#dialog-title')).toHaveText('Tiến bộ lớp 1');
  await expect(page.locator('.g1-progress-section__title')).toHaveText(['Toán', 'Tiếng Việt']);
  const mathsRow = page.locator('.g1-progress-row[data-subject="maths"]');
  await expect(mathsRow).toHaveCount(1);
  await expect(mathsRow).toContainText('Đã qua 1/6 chặng');
  const vietRow = page.locator('.g1-progress-row[data-subject="viet1"]');
  await expect(vietRow).toHaveCount(1);
  await expect(vietRow).toContainText('Đã qua 3/4 chặng');
});

test('Vietnamese open but no star yet: the progress dialog is still the maths one', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade1(page, { maths: true, viet: true });
  // Maths has a star, Vietnamese none: no Vietnamese part and no heading over either
  // subject, the dialog keeps its maths name until the child has met Vietnamese.
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [2]));

  await page.locator('#settings').tap();
  await waitDialogSettled(page);
  await page.locator('#grade1-maths-progress').tap();
  await waitDialogSettled(page);
  await expect(page.locator('#dialog-title')).toHaveText('Toán lớp 1');
  await expect(page.locator('.g1-progress-section__title')).toHaveCount(0);
  await expect(page.locator('.g1-progress-row[data-subject="viet1"]')).toHaveCount(0);
  await expect(page.locator('#dialog-content')).not.toContainText('Tiếng Việt');
});

test('while Vietnamese is closed, no Vietnamese question joins the sitting', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade1(page, { maths: true, viet: false }, true);
  // The profile already holds Vietnamese stars and answers; the closed stages keep
  // every Vietnamese question out of the sitting all the same.
  await seedSkills(page, [...MATHS, ...ENGLISH, ...VIET.slice(0, 2)]);
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [1]));
  await page.evaluate(() => window.__game?.seedStageProgress('viet1', [1, 1]));

  const total = await openDaily(page);
  expect(total).toBe(MATHS.length + ENGLISH.length);
  const asked = await playSitting(page, total);
  expect(asked.filter((skill) => skill.startsWith('viet1-'))).toEqual([]);
});

test('a dialog opened from the settings starts at its top, the settings keep their place', async ({
  page,
}, info) => {
  test.skip(
    !['tablet-portrait', 'desktop-chromium'].includes(info.project.name),
    'the low phone window is set below',
  );
  const press = presser(info);
  await openGrade1(page, { maths: true, viet: false });
  // Every maths block met, so the progress dialog itself scrolls in a low window and
  // a kept scroll place would hide its title.
  await page.evaluate(() =>
    window.__game?.seedStageProgress(
      'math1',
      Array.from({ length: 36 }, () => 1),
    ),
  );
  await page.setViewportSize({ width: 740, height: 360 });

  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  const scrollTop = () =>
    page.evaluate(() => document.querySelector('#dialog-content')?.scrollTop ?? -1);
  await page.evaluate(() => {
    const content = document.querySelector('#dialog-content') as HTMLElement;
    content.scrollTop = content.scrollHeight;
  });
  const atBottom = await scrollTop();
  expect(atBottom, 'the settings scroll in a low window').toBeGreaterThan(0);

  // The settings drawn again (a switch tapped) keep their place.
  await page.evaluate(() => (document.querySelector('#toggle-sound') as HTMLElement).click());
  await expect.poll(scrollTop).toBe(atBottom);
  await page.evaluate(() => (document.querySelector('#toggle-sound') as HTMLElement).click());

  // Another dialog from there starts at its top, title and all: while Vietnamese is
  // closed it is the maths progress of main, with no Vietnamese part.
  await press(page.locator('#grade1-maths-progress'));
  await waitDialogSettled(page);
  await expect.poll(scrollTop, 'the progress dialog opens at its top').toBe(0);
  await expect(page.locator('#dialog-title')).toHaveText('Toán lớp 1');
  await expect(page.locator('#dialog-content')).not.toContainText('Tiếng Việt');
  await expect(page.locator('.g1-progress-section')).toHaveCount(0);
  const titleTop = await page.evaluate(
    () => document.querySelector('#dialog-title')?.getBoundingClientRect().top ?? -1,
  );
  expect(titleTop).toBeGreaterThanOrEqual(0);
});
