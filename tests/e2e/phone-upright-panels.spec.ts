// Phones held upright: every question of the six levels that ask through a step card fits its
// panel in every state a child meets it in, with nothing on top of anything else and a picture
// large enough to read, tile boards and column sums among them.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  openLevel,
  type PhoneFrame,
  panelFaults,
  STEP_CARD_LEVELS,
} from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

type StepCardLevel = (typeof STEP_CARD_LEVELS)[number];
type Lang = 'vi' | 'en';

/** How far a question may scroll once a hint or a remark is open, in px: `low` on a small Android
 *  phone and on an iPhone with Safari's bars, `lowest` on an iPhone SE with them. A little is
 *  better than smaller letters or a smaller picture, and one more line may wrap than on a Mac,
 *  because Linux draws letters wider. A level that is not named fits everywhere, and a question
 *  just asked always does. */
const WORKSHOP = { low: 24, lowest: 55 };
const ROOM: Record<Lang, Partial<Record<StepCardLevel, { low: number; lowest: number }>>> = {
  vi: { workshop: WORKSHOP },
  en: { workshop: WORKSHOP, cave: { low: 24, lowest: 1 } },
};

const framesFor = (level: StepCardLevel, lang: Lang): PhoneFrame[] => {
  const { low, lowest } = ROOM[lang][level] ?? {};
  return [
    { width: 360, height: 640, room: low },
    { width: 375, height: 553, room: lowest },
    { width: 375, height: 667 },
    { width: 393, height: 659, room: low },
    { width: 414, height: 720 },
  ];
};

/** On the lowest screen a picture may give way to a hint, down to this height. */
const LOWEST_PICTURE = 42;
const lowPicture = (fault: string): boolean => {
  const height = /^375x553 .* picture (\d+) px high$/.exec(fault)?.[1];
  return height !== undefined && Number(height) >= LOWEST_PICTURE;
};

for (const lang of ['vi', 'en'] as const)
  for (const level of STEP_CARD_LEVELS)
    test(`${level}: no question leaves the panel on a phone held upright (${lang})`, async ({
      page,
    }) => {
      await openLevel(page, level, lang);
      const faults = await panelFaults(page, level, lang, framesFor(level, lang));
      expect(faults.filter((fault) => !lowPicture(fault))).toEqual([]);
    });

test('a finished step keeps its question on a tall phone', async ({ page }) => {
  await openLevel(page, 'workshop', 'vi');
  await page.setViewportSize({ width: 390, height: 844 });
  const prompt = await page.evaluate(() => {
    const hook = (
      window as unknown as {
        __levelSweep?: {
          present(
            skill: string,
            seed: number,
            tier: number,
          ): Array<{ kind: string; answer?: number; index?: number }>;
        };
      }
    ).__levelSweep;
    const steps = hook?.present('meas-ruler-read', 1, 2) ?? [];
    const row = document.querySelector('.workshop-panel .kit-step:last-child');
    if (steps[0]?.kind === 'choice') {
      row?.querySelectorAll<HTMLElement>('.kit-choices button')[steps[0].index ?? 0]?.click();
    } else {
      for (const digit of String(steps[0]?.answer))
        [...(row?.querySelectorAll<HTMLElement>('.kit-pad__key') ?? [])]
          .find((b) => b.textContent === digit)
          ?.click();
      (row?.querySelector('.kit-pad__key--ok') as HTMLElement | null)?.click();
    }
    const done = document.querySelector('.workshop-panel .kit-step--done .kit-step__prompt');
    return done ? { text: done.textContent, display: getComputedStyle(done).display } : null;
  });
  expect(prompt?.text).toBeTruthy();
  expect(prompt?.display).not.toBe('none');
});
