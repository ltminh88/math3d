// The card of a reading stage, in both languages and in the windows its plan names: the text stands
// in letters a child reads with ease, nothing but the text scrolls, the question and its answers
// stay in sight, and nothing moves when a remark, a hint or the tick opens. First with the longest
// text, question and answers the tables allow, then with every real question, then in a real run.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { type ReadingItem, readingItem } from '../../src/viet3/reading-question';
import { type ReadingText, sentencesOf, syllablesOf } from '../../src/viet3/reading-text';
import { STAGE1_STORIES } from '../../src/viet3/stories-stage1';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';
import { enterStage, type Language, openViet3 } from './viet3-open-the-subject';
import { type LeastSizes, lookAtReadingCard } from './viet3-reading-card-measure';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

/** A tablet in a low window gets letters a little smaller than in a high one. */
const TABLET: LeastSizes = { letters: 22, button: 56 };
const LOW_TABLET: LeastSizes = { letters: 20, button: 56 };
const PHONE: LeastSizes = { letters: 18, button: 44 };
const TABLETS = [
  [1366, 1000, TABLET],
  [1194, 810, TABLET],
  [1080, 786, TABLET],
  [1024, 744, LOW_TABLET],
  [834, 1170, TABLET],
  [744, 1109, TABLET],
  [704, 786, TABLET],
] as const;
const PHONES = [
  [844, 390, PHONE],
  [740, 360, PHONE],
  [412, 839, PHONE],
  [390, 844, PHONE],
  [375, 667, PHONE],
  [360, 640, PHONE],
] as const;

/** As many syllables as the first stage allows, and as many as the last one will. */
const LENGTHS = [150, 236] as const;

function longText(syllables: number): ReadingText {
  const sentences: string[] = [];
  for (const sentence of STAGE1_STORIES.flatMap(sentencesOf))
    if (syllablesOf(sentences.join(' ')) < syllables) sentences.push(sentence);
  const each = Math.ceil(sentences.length / 4);
  const [story] = STAGE1_STORIES;
  if (!story) throw new Error('no story');
  return {
    ...story,
    title: `Giọng nói sau tấm rèm ${syllables}`,
    paragraphs: [0, 1, 2, 3].map((i) => sentences.slice(i * each, (i + 1) * each)),
  };
}

/** The longest question and answers the tables allow, told at the start, in the middle, at the end. */
function longQuestions(text: ReadingText): readonly ReadingItem[] {
  const last = sentencesOf(text).length;
  const middle = Math.floor(last / 2);
  const ask = 'Vì sao lúc đầu Hà không muốn cầm chiếc ô xanh của Bình về ạ?';
  const right = 'Hà sợ Bình bị ướt khi chạy về nhà ạ.';
  const wrong = [
    'Hà thấy trời tạnh rồi nên thôi cần ô',
    'Hà chờ mẹ mang áo mưa tới tận lớp cơ',
  ] as const;
  expect([ask, right, ...wrong].map(({ length }) => length)).toEqual([60, 36, 36, 36]);
  const places = [
    [1, 2],
    [middle, middle + 2],
    [last - 1, last],
  ] as const;
  return places.map((told, i) =>
    readingItem(mulberry32(i + 1), 1, 1, text, { ask, right, wrong, told }),
  );
}

async function open(page: Page, language: Language): Promise<void> {
  await page.addInitScript(`globalThis.lookAtReadingCard = ${lookAtReadingCard};`);
  await openViet3(page, presser(test.info()), language);
  await enterStage(page, presser(test.info()), 1);
}

/** Every state of one question, one after the other, and what is wrong in any of them. */
function throughEveryState(page: Page, item: ReadingItem, least: LeastSizes): Promise<string[]> {
  return page.evaluate(
    async ({ item, least }) => {
      const world = globalThis as unknown as {
        __viet3: { show(item: unknown): void };
        lookAtReadingCard: typeof lookAtReadingCard;
      };
      const faults: string[] = [];
      let asked: ReturnType<typeof lookAtReadingCard>['places'] | undefined;
      const see = async (state: string) => {
        await new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 0)));
        const now = world.lookAtReadingCard(least);
        asked ??= now.places;
        for (const fault of now.faults) faults.push(`${state}: ${fault}`);
        for (const [name, was] of Object.entries(asked)) {
          const moved = now.places[name]?.map((place, i) => Math.abs(place - (was[i] ?? 0))) ?? [0];
          if (Math.max(...moved) > 1.5)
            faults.push(`${state}: ${name} has moved ${Math.max(...moved).toFixed(1)} px`);
        }
      };
      const press = (selector: string, n = 0) => {
        const all = document.querySelectorAll<HTMLElement>(`.viet3-reading-card ${selector}`);
        all[n]?.click();
      };
      const step = item.steps[0];
      const options = step?.kind === 'choice' ? step.options : [];
      const right = options.findIndex(({ correct }) => correct);
      const [one = 0, other = 0] = [0, 1, 2].filter((i) => i !== right);
      world.__viet3.show(item);
      await see('asked');
      press('.kit-choices button', one);
      await see('a wrong answer');
      for (const rung of [1, 2, 3]) {
        press('.numberfort-hint-button');
        await see(`hint ${rung}`);
      }
      press('.kit-choices button', other);
      await see('a wrong answer under the hint');
      press('.kit-choices button', right);
      await see('the right answer');
      if (!document.querySelector('.viet3-reading-card.answered')) faults.push('not answered');
      return faults;
    },
    { item, least },
  );
}

for (const language of ['vi', 'en'] as const)
  for (const [name, windows] of [
    ['a tablet', TABLETS],
    ['a phone', PHONES],
  ] as const)
    test(`the longest text and question fit ${name}, ${language}`, async ({ page }) => {
      await open(page, language);
      const faults: string[] = [];
      for (const [width, height, least] of windows) {
        await page.setViewportSize({ width, height });
        for (const length of LENGTHS)
          for (const [i, item] of longQuestions(longText(length)).entries()) {
            const found = await throughEveryState(page, item, least);
            const at = `${width}x${height}, ${length} syllables, question ${i + 1}`;
            faults.push(...found.map((fault) => `${at}, ${fault}`));
          }
      }
      expect(faults).toEqual([]);
    });
