// The card of grade-1 maths in an iPad's lower windows: two thirds of the screen beside another app,
// and Safari with its bars and its row of tabs. The longest questions with a number pad have to stand
// there without scrolling, nothing over anything else, with things and keys a small finger can hit,
// and the keys stay where they are when a hint and a remark come. In very wide upright windows VLM's
// words leave the way out and the zoom buttons free.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

/** Width, height, and how high a number key is at least: only the smallest window gets less. */
const WINDOWS = [
  [704, 702, 50],
  [704, 735, 56],
  [704, 786, 56],
  [704, 810, 56],
  [748, 720, 56],
  [748, 744, 56],
  [782, 713, 56],
  [782, 746, 56],
  [782, 796, 56],
  [795, 727, 56],
  [795, 760, 56],
  [1080, 702, 56],
  [1180, 713, 56],
  [1194, 727, 56],
] as const;

/** The smallest thing to touch in a picture, on an iPad. */
const THING = 56;

/** Skill, tier and seed: the most characters, the most lines, and long words without being a story. */
const LONGEST = {
  vi: [
    ['g1-picture-story', 1, 35],
    ['g1-picture-story', 1, 28],
    ['g1-join-groups', 2, 36],
  ],
  en: [
    ['g1-picture-story', 1, 32],
    ['g1-join-groups', 2, 3],
  ],
} as const;

async function openStage(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  // A loudspeaker takes room beside the question, in English too.
  await giveTheDeviceAVoice(page);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

/** The parts of the card that have to be there, what lies over what, scroll, and sizes. */
function lookAtTheCard(expected: string[]) {
  const PARTS: Record<string, string> = {
    title: '.numberfort-stage',
    picture: '.numberfort-scene > svg',
    question: '.kit-step-card__story',
    loudspeaker: '.kit-question-speaker',
    answers: '.kit-step-card__steps',
    'hint button': '.numberfort-hint-button',
    hint: '.numberfort-hint',
    remark: '.feedback',
  };
  const card = document.querySelector('.math1-panel');
  if (!card) return { faults: ['no card'], key: 0, thing: 0, top: 0 };
  const faults: string[] = [];
  const seen = expected.flatMap((name) => {
    const element = card.querySelector(PARTS[name] ?? '');
    const box = element?.getBoundingClientRect();
    if (box && box.width > 0 && box.height > 0) return [{ name, box }];
    faults.push(`no ${name}`);
    return [];
  });
  seen.forEach((a, i) => {
    for (const b of seen.slice(i + 1)) {
      if (b.name === 'loudspeaker') continue; // It stands inside the question.
      const wide = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
      const high = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
      if (wide > 1 && high > 1) faults.push(`${b.name} over ${a.name} by ${Math.round(high)} px`);
    }
  });
  if (card.scrollHeight - card.clientHeight > 1)
    faults.push(`scrolls ${card.scrollHeight - card.clientHeight} px`);
  const keys = [...card.querySelectorAll('.kit-pad__key')].map((k) => k.getBoundingClientRect());
  const things = [...card.querySelectorAll('.g1-thing__ground')].map(
    (thing) => thing.getBoundingClientRect().width,
  );
  const key = Math.min(...keys.map((k) => k.height));
  return { faults, key, thing: Math.min(...things), top: keys[0]?.top ?? 0 };
}

/** One more than the right number, typed and checked. */
const answerWrong = (): void => {
  const state = window.__math1?.state();
  const step = state?.steps[state.stepIndex] as { answer?: number } | undefined;
  const keys = [...document.querySelectorAll<HTMLElement>('.math1-panel .kit-pad__key')];
  for (const digit of String((step?.answer ?? 0) + 1))
    keys.find((key) => key.textContent === digit)?.click();
  keys.at(-1)?.click();
};

for (const lang of ['vi', 'en'] as const)
  test(`the longest questions stand on the card in low iPad windows (${lang})`, async ({
    page,
  }) => {
    await openStage(page, lang);
    const wrong: string[] = [];
    for (const [width, height, keyHeight] of WINDOWS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150); // The card follows the new size.
      for (const [skill, tier, seed] of LONGEST[lang]) {
        const where = `${width}x${height} ${skill} ${seed}`;
        await page.evaluate(([s, n, t]) => window.__levelSweep?.present(s, n, t), [
          skill,
          seed,
          tier,
        ] as const);
        await expect(page.locator('.math1-panel .kit-question-speaker')).toBeVisible();
        const parts = ['title', 'picture', 'question', 'loudspeaker', 'answers', 'hint button'];
        const asked = await page.evaluate(lookAtTheCard, parts);
        for (const fault of asked.faults) wrong.push(`${where} asked: ${fault}`);
        if (asked.key < keyHeight - 0.5) wrong.push(`${where}: keys ${asked.key} px high`);
        if (asked.thing < THING - 0.5) wrong.push(`${where}: things ${asked.thing} px wide`);
        for (let i = 1; i <= 3; i++) await page.locator('.numberfort-hint-button').click();
        await page.evaluate(answerWrong);
        const told = await page.evaluate(lookAtTheCard, [...parts, 'hint', 'remark']);
        for (const fault of told.faults) wrong.push(`${where} with hint and remark: ${fault}`);
        const moved = Math.abs(told.top - asked.top);
        if (moved >= 3) wrong.push(`${where}: the keys move ${moved.toFixed(1)} px`);
      }
    }
    expect(wrong, `${wrong.length} faults`).toEqual([]);
  });

test("VLM's words leave the way out and the zoom buttons free in wide upright windows", async ({
  page,
}) => {
  await openStage(page, 'vi');
  for (const [width, height] of [
    [834, 1194],
    [1101, 1133],
    [1101, 1366],
    [1200, 1920],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
    const covered = await page.evaluate(
      () =>
        [...document.querySelectorAll('.level-leave, .level-zoom button')].filter((button) => {
          const box = button.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return !hit || !button.contains(hit);
        }).length,
    );
    expect(covered, `buttons under something at ${width}x${height}`).toBe(0);
    await expect(page.locator('.level-leave')).toBeVisible();
    await expect(page.locator('.level-zoom button')).toHaveCount(2);
  }
});
