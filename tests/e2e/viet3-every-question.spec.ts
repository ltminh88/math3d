// Every real question of the eighteen stories, and the reading card across the whole range of
// windows its plan names, in both languages and once with letters set wider apart.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { type ReadingItem, readingItem } from '../../src/viet3/reading-question';
import { STAGE1_STORIES } from '../../src/viet3/stories-stage1';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';
import { enterStage, type Language, openViet3 } from './viet3-open-the-subject';
import { lookAtReadingCard } from './viet3-reading-card-measure';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const everyQuestion = (): ReadingItem[] =>
  STAGE1_STORIES.flatMap((text, t) =>
    [...text.plain, ...text.deep].map((question, q) =>
      readingItem(mulberry32(t * 10 + q + 1), 1, 1, text, question),
    ),
  );

/** Show each item, open the second hint, and say what is wrong: the marked sentences must be
    wholly in sight, and the card must have no other fault. */
async function faultsOf(
  page: Page,
  items: readonly ReadingItem[],
  least: { letters: number; button: number },
) {
  return page.evaluate(
    async ({ items, least }) => {
      const world = globalThis as unknown as {
        __viet3: { show(item: unknown): void };
        lookAtReadingCard: typeof lookAtReadingCard;
      };
      const frame = () =>
        new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 0)));
      const faults: string[] = [];
      for (const [i, item] of items.entries()) {
        world.__viet3.show(item);
        await frame();
        const hint = document.querySelector<HTMLElement>(
          '.viet3-reading-card .numberfort-hint-button',
        );
        hint?.click();
        await frame();
        hint?.click();
        await frame();
        await frame();
        const text = document.querySelector('.viet3-text') as HTMLElement;
        const box = text.getBoundingClientRect();
        for (const told of text.querySelectorAll<HTMLElement>('[data-told]')) {
          const r = told.getBoundingClientRect();
          if (r.top < box.top - 1 || r.bottom > box.bottom + 1)
            faults.push(`question ${i + 1}: a marked sentence is out of sight`);
        }
        for (const fault of world.lookAtReadingCard(least).faults)
          faults.push(`question ${i + 1}: ${fault}`);
      }
      return faults;
    },
    { items, least },
  );
}

async function open(page: Page, language: Language, wider = false): Promise<void> {
  await page.addInitScript(`globalThis.lookAtReadingCard = ${lookAtReadingCard};`);
  await openViet3(page, presser(test.info()), language);
  await enterStage(page, presser(test.info()), 1);
  if (wider)
    await page.addStyleTag({
      content: '.viet3-reading-card, .viet3-text { letter-spacing: 0.012em; }',
    });
}

for (const wider of [false, true])
  test(`every real question, marked sentences in sight${wider ? ', letters wider apart' : ''}`, async ({
    page,
  }) => {
    await open(page, 'vi', wider);
    const items = everyQuestion();
    expect(items).toHaveLength(108);
    const faults: string[] = [];
    for (const [width, height] of [
      [375, 667],
      [740, 360],
    ] as const) {
      await page.setViewportSize({ width, height });
      const found = await faultsOf(page, items, { letters: 18, button: 44 });
      faults.push(...found.map((fault) => `${width}x${height}, ${fault}`));
    }
    expect(faults).toEqual([]);
  });

/** The ranges of the plan, sampled at their ends and middles. */
const RANGES: readonly (readonly [number, number])[] = [
  // Phones upright and on their side.
  [360, 592],
  [390, 700],
  [430, 932],
  [360, 932],
  [430, 592],
  [640, 340],
  [740, 390],
  [844, 430],
  [932, 340],
  [932, 430],
  // iPads, and a split screen.
  [744, 694],
  [834, 1000],
  [1024, 810],
  [1194, 1180],
  [1366, 694],
  [1366, 1180],
  [438, 670],
  [570, 900],
  [704, 1194],
  [438, 1194],
  [704, 670],
];

for (const language of ['vi', 'en'] as const)
  test(`the reading card across its windows, ${language}`, async ({ page }) => {
    await open(page, language);
    const items = everyQuestion();
    // The longest story, a question told in its middle.
    const longest = items.reduce((a, b) =>
      JSON.stringify(b.text).length > JSON.stringify(a.text).length ? b : a,
    );
    const faults: string[] = [];
    for (const [width, height] of RANGES) {
      await page.setViewportSize({ width, height });
      const phone = width < 744 || height < 500;
      const least = phone
        ? { letters: 18, button: 44 }
        : { letters: height < 760 ? 20 : 22, button: 56 };
      const found = await faultsOf(page, [longest], least);
      faults.push(...found.map((fault) => `${width}x${height}, ${fault}`));
    }
    expect(faults).toEqual([]);
  });
