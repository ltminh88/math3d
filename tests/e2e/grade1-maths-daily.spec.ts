// "Luyện tập hôm nay" of the child in grade 1 once maths is open: a few sums among the English
// questions, each read aloud and answered with taps, and what came of a sum remembered, so that the
// next run in the castle can ask it again.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { answerDailyQuestion } from './play-part-of-a-run';
import { giveTheDeviceAVoice, heardSoFar } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one screen is enough for what is asked');
});

const MATHS = ['g1-count-to-5', 'g1-add-within-10', 'g1-take-within-10', 'g1-compare-sums'];
const ENGLISH = ['en-letters-a-d', 'en-words-a-d', 'en-topic-animals'];

/** What the English question on the screen wants: a place in its grid, pairs of cards, or words. */
interface EnglishAnswer {
  readonly index?: number;
  readonly pairs?: readonly { word: string }[];
  readonly words?: readonly string[];
}
const englishAnswer = (page: Page) =>
  page.evaluate(
    () => window.__game?.island.currentAnswer() ?? null,
  ) as Promise<EnglishAnswer | null>;

async function answerEnglish(page: Page): Promise<void> {
  // The first English question brings its boards along, a moment later.
  await expect.poll(() => englishAnswer(page)).not.toBeNull();
  const { index, pairs = [], words = [] } = (await englishAnswer(page)) as EnglishAnswer;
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
}

/** Marks the page once a question is read while a recording of the one before is still to be heard. */
async function listenForTwoAtOnce(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const clips = new Set<HTMLMediaElement>();
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      clips.add(this);
      return play.call(this);
    };
    const voice = (globalThis as unknown as { __testSpeech: { speak(words: unknown): void } })
      .__testSpeech;
    const speak = voice.speak;
    voice.speak = (words) => {
      if ([...clips].some((clip) => !clip.paused && !clip.ended))
        document.documentElement.dataset.twoAtOnce = 'yes';
      speak(words);
    };
  });
}

const daily = (page: Page) => page.evaluate(() => window.__daily?.state() ?? null);

test('a day of practice with maths among the English questions', async ({ page }) => {
  test.setTimeout(SLOW_TEST_MS);
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await giveTheDeviceAVoice(page, true); // Speaks only once a tap has asked it to, like an iPad.
  await listenForTwoAtOnce(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate(
    (skills) =>
      window.__game?.seedFactStats(
        Object.fromEntries(skills.map((id) => [`sk:${id}`, { box: 1 }])),
      ),
    [...MATHS, ...ENGLISH],
  );
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [1]));

  await page.locator('#english-home-daily').tap();
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const total = MATHS.length + ENGLISH.length;
  expect((await daily(page))?.total).toBe(total);

  const content = page.locator('#dialog-content');
  const asked: string[] = [];
  for (let i = 0; i < total; i++) {
    await expect.poll(async () => (await daily(page))?.index).toBe(i);
    const skill = (await daily(page))?.skillId ?? '';
    asked.push(skill);
    if (MATHS.includes(skill)) {
      const question = (await content.locator('.kit-step-card__story').innerText()).trim();
      await expect(content.locator('.kit-question-speaker')).toBeVisible();
      // Signs are said in words: only that something new was said is looked at here.
      const before = (await heardSoFar(page)).length;
      await content.locator('.kit-question-speaker').tap();
      await expect
        .poll(async () => (await heardSoFar(page)).length, question)
        .toBeGreaterThan(before);
      await answerDailyQuestion(page);
    } else {
      await answerEnglish(page);
      // The word is asked for once more, and the child goes on without waiting for it.
      const listen = content.locator('.english-listen');
      if (await listen.isVisible()) await listen.tap();
    }
    await content.locator('.daily-next').tap();
  }
  await expect(content).toContainText('Xong rồi!');
  expect(asked.slice().sort()).toEqual([...MATHS, ...ENGLISH].sort());
  // Not all maths first and then all English.
  const turns = asked.filter(
    (id, i) => i > 0 && MATHS.includes(id) !== MATHS.includes(asked[i - 1] ?? ''),
  );
  expect(turns.length, asked.join(' ')).toBeGreaterThan(1);

  expect(await page.locator('html').getAttribute('data-two-at-once')).toBeNull();
  const sums = await page.evaluate(() => {
    const stats = window.__game?.snapshot()?.factStats ?? {};
    return ['g1-add-within-10', 'g1-take-within-10'].map((id) => stats[`sk:${id}`]?.sums?.length);
  });
  expect(sums).toEqual([1, 1]);
});
