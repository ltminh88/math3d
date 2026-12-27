// The card of grade-1 maths is laid out by itself (math1-panel*.css): whatever kind of answer a
// question asks for, with a picture and without, asked, hinted at and answered wrong, on tablets, in
// a shared window and on phones, a child of six reaches everything without scrolling, nothing lies on
// anything else, and the answers stay where they were when a hint or a remark comes in. The device
// has a voice, so the loudspeaker stands beside the question.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

/** Window sizes, and the least height of an answer there. */
const FRAMES = [
  [1194, 834, 62],
  [1024, 694, 50],
  [834, 1194, 66],
  [795, 834, 66],
  [412, 839, 44],
  [375, 667, 44],
  [667, 375, 44],
  [844, 390, 44],
] as const;

const option = (key: string, i: number, right: number) => ({
  id: String(i),
  label: { key },
  correct: i === right,
  ...(i === right ? {} : { misconception: 'careless' }),
});
const NO_WORDS = { key: '' };
const ANSWERS = {
  'three signs': {
    kind: 'choice',
    prompt: NO_WORDS,
    options: ['>', '<', '='].map((key, i) => option(key, i, 1)),
  },
  'four numbers': {
    kind: 'choice',
    prompt: NO_WORDS,
    options: ['7', '10', '8', '9'].map((key, i) => option(key, i, 1)),
  },
  'three places': {
    kind: 'choice',
    prompt: NO_WORDS,
    options: ['bên trái', 'bên phải', 'ở giữa'].map((key, i) => option(key, i, 1)),
  },
  'a number': { kind: 'number', prompt: NO_WORDS, answer: 9 },
  'true or false': {
    kind: 'verdict',
    prompt: NO_WORDS,
    statement: { key: '5 + 3 = 8' },
    answer: true,
  },
  'an order': {
    kind: 'order',
    prompt: NO_WORDS,
    tiles: ['7', '2', '9', '4'].map((key) => ({ key })),
    answer: [1, 3, 0, 2],
  },
} as const;
type Asked = keyof typeof ANSWERS;

/** A question in the longest words the grade gets, or a shorter one over ten things to count. */
async function show(page: Page, asked: Asked, picture: boolean): Promise<void> {
  const item = {
    skillId: 'g1-count-to-5',
    tier: 1,
    story: {
      key: picture
        ? 'Số nào lớn nhất trong các số này?'
        : 'Mai có 6 cái kẹo, An cho thêm 3 cái nữa. Mai có tất cả mấy cái kẹo?',
    },
    steps: [ANSWERS[asked]],
    work: [],
    ...(picture
      ? { scene: { kind: 'g1-things-to-count', thing: 'apple', count: 10, layout: 'rows' } }
      : {}),
    hints: [
      [
        { key: 'Nhìn từng nhóm một và đếm thật chậm từng vật trong nhóm.' },
        { key: 'Đếm hết nhóm thứ nhất, rồi đếm tiếp sang nhóm thứ hai cho hết.' },
      ],
    ],
  };
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

/** What is wrong with the card now, and where its answers begin. */
function look(page: Page, lowest: number) {
  return page.evaluate((least) => {
    const panel = document.querySelector('.math1-panel') as HTMLElement;
    const faults: string[] = [];
    if (panel.scrollHeight > panel.clientHeight + 1)
      faults.push(`scrolls ${panel.scrollHeight - panel.clientHeight} px`);
    const nameOf = (e: Element) => (e.getAttribute('class') ?? '').split(' ').at(-1);
    const inSight = (e: Element) =>
      e.checkVisibility() && (e.tagName === 'svg' || (e.textContent ?? '').trim() !== '');
    const parts = [
      ...panel.querySelectorAll(
        ':scope > :not(.numberfort-scene, .numberfort-card), .numberfort-scene > svg, .kit-step-card__story, .kit-step',
      ),
    ].filter(inSight);
    const around = [
      ...document.querySelectorAll(
        '.level-leave, .level-zoom, .numberfort-guide, .numberfort-progress',
      ),
      panel,
    ].filter(inSight);
    for (const group of [parts, around])
      for (const [i, one] of group.entries())
        for (const other of group.slice(i + 1)) {
          const a = one.getBoundingClientRect();
          const b = other.getBoundingClientRect();
          const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (wide > 1 && high > 1) faults.push(`${nameOf(one)} on ${nameOf(other)}`);
        }
    for (const button of panel.querySelectorAll<HTMLElement>('.kit-step button')) {
      const { width, height } = button.getBoundingClientRect();
      const need = button.className.includes('done') ? 44 : least;
      if (height < need - 0.5 || width < 43.5)
        faults.push(`"${button.textContent}" ${Math.round(width)} x ${Math.round(height)}`);
      if (button.scrollWidth > button.clientWidth + 1) faults.push(`"${button.textContent}" cut`);
    }
    const step = panel.querySelector('.kit-step') as HTMLElement;
    return { faults, answersAt: Math.round(step.getBoundingClientRect().top) };
  }, lowest);
}

/** Three hints, and a wrong answer where one tap gives one. */
async function hintAndMiss(page: Page, asked: Asked): Promise<void> {
  const hint = page.locator('.numberfort-hint-button');
  for (let i = 0; i < 3; i++) await hint.click();
  const answers = page.locator('.math1-panel .kit-step button');
  if (asked === 'an order') return;
  if (asked === 'a number') await page.locator('.kit-pad__key', { hasText: '5' }).click();
  await answers.last().click();
  await expect(page.locator('.math1-panel > .feedback')).not.toBeEmpty();
}

for (const [width, height, lowest] of FRAMES)
  test(`every kind of answer fits the card of grade-1 maths at ${width}x${height}`, async ({
    page,
  }) => {
    await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
    await giveTheDeviceAVoice(page);
    await page.setViewportSize({ width, height });
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
    await expect(page.locator('.math1-panel .kit-question-speaker')).toBeVisible();
    for (const asked of Object.keys(ANSWERS) as Asked[])
      for (const picture of [true, false]) {
        const at = `${asked}, ${picture ? 'ten apples' : 'words alone'}`;
        await show(page, asked, picture);
        const before = await look(page, lowest);
        expect.soft(before.faults, at).toEqual([]);
        await hintAndMiss(page, asked);
        const after = await look(page, lowest);
        expect.soft(after.faults, `${at}, hint and miss`).toEqual([]);
        expect.soft(Math.abs(after.answersAt - before.answersAt), `${at}: moved`).toBeLessThan(3);
      }
  });
