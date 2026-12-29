// The card of grade-1 Vietnamese at every window size: the widest real
// question of each of the thirteen kinds, asked, hinted, answered wrong and
// right, with a voice, in both languages. No scroll, nothing covered, the
// speaker in sight, pictures and word buttons large.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 4 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const FRAMES = [
  [1194, 834],
  [834, 1194],
  [1180, 746],
  [1024, 694],
  [810, 1080],
  [744, 1133],
  [981, 950],
  [795, 760],
  [782, 796],
  [748, 670],
  [704, 702],
  [844, 390],
  [740, 360],
  [667, 375],
  [667, 331],
  [812, 325],
  [693, 320],
  [640, 360],
  [568, 320],
  [412, 839],
  [390, 664],
  [375, 667],
  [375, 553],
  [360, 640],
  [320, 568],
] as const;

/** The widest real question of each kind: skill, seed, tier. */
const QUESTIONS: readonly [string, number, number][] = [
  ['viet1-stage4', 79, 1],
  ['viet1-stage2', 353, 1],
  ['viet1-stage1', 1, 2],
  ['viet1-stage2', 154, 2],
  ['viet1-stage2', 7, 2],
  ['viet1-stage2', 10, 3],
  ['viet1-stage3', 309, 3],
  ['viet1-stage2', 205, 3],
  ['viet1-stage2', 2, 1],
  ['viet1-stage2', 373, 2],
  ['viet1-stage3', 109, 2],
  ['viet1-stage4', 1, 1],
  ['viet1-stage4', 2, 2],
];

interface SweepStep {
  kind: string;
  index?: number;
  answer?: number[] | boolean;
}

async function present(
  page: Page,
  [skill, seed, tier]: readonly [string, number, number],
): Promise<SweepStep[]> {
  const steps = await page.evaluate(
    ({ skillId, at, level }) =>
      (
        window as unknown as {
          __levelSweep: { present(s: string, seed: number, t: number): SweepStep[] };
        }
      ).__levelSweep.present(skillId, at, level),
    { skillId: skill, at: seed, level: tier },
  );
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
  return steps;
}

function look(page: Page, width: number, height: number) {
  return page.evaluate(
    ({ w, h }) => {
      const panel = document.querySelector('.viet1-panel') as HTMLElement;
      const faults: string[] = [];
      const mayScroll =
        (w === 320 && h === 568) || (w === 568 && h === 320) || (w === 693 && h === 320);
      if (!mayScroll && panel.scrollHeight > panel.clientHeight + 1)
        faults.push(`scrolls ${panel.scrollHeight - panel.clientHeight} px`);
      const speaker = panel.querySelector('.kit-question-speaker');
      if (!speaker || (speaker as HTMLElement).offsetParent === null)
        faults.push('no speaker in sight');
      const least = w > 700 && h > 520 ? 56 : 44;
      const buttons = [...panel.querySelectorAll<HTMLElement>('.kit-step button')].filter(
        (button) => button.offsetParent !== null,
      );
      const panelBox = panel.getBoundingClientRect();
      for (const button of buttons) {
        const box = button.getBoundingClientRect();
        if (box.height < least - 0.5 || box.width < 43.5)
          faults.push(
            `"${button.textContent}" ${Math.round(box.width)} x ${Math.round(box.height)}`,
          );
        if (
          box.left < panelBox.left - 1 ||
          box.right > panelBox.right + 1 ||
          box.top < panelBox.top - 1 ||
          box.bottom > panelBox.bottom + 1
        )
          faults.push(`"${button.textContent}" outside the card`);
        const middle = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        );
        if (middle !== button && !button.contains(middle))
          faults.push(`"${button.textContent}" covered at its middle`);
      }
      const apart = h <= 520 ? 4 : 8;
      for (let i = 0; i < buttons.length; i++)
        for (let j = i + 1; j < buttons.length; j++) {
          const a = (buttons[i] as HTMLElement).getBoundingClientRect();
          const b = (buttons[j] as HTMLElement).getBoundingClientRect();
          const dx = Math.max(b.left - a.right, a.left - b.right);
          const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
          if (dx < 0 && dy < 0) faults.push('buttons overlap');
          else if (Math.max(dx, dy) < apart - 0.5 && dx > -apart && dy > -apart)
            faults.push(`buttons ${Math.round(Math.max(dx, dy))} px apart`);
        }
      const scene = panel.querySelector('.numberfort-scene');
      if (scene) {
        const leastPicture = w > 700 && h > 520 ? 110 : 50;
        for (const thing of scene.querySelectorAll('text, image')) {
          const box = thing.getBoundingClientRect();
          if (box.height < leastPicture - 0.5 && box.width < leastPicture - 0.5)
            faults.push(`picture ${Math.round(box.width)} x ${Math.round(box.height)}`);
        }
      }
      const rows = panel.querySelectorAll('.viet1-build-row');
      if (rows.length && (rows.length !== 3 || [...rows].some((row) => row.children.length !== 3)))
        faults.push(`build rows ${[...rows].map((row) => row.children.length).join('/')}`);
      const wordSize = (el: Element | null): number =>
        el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
      const reading = Math.max(
        wordSize(panel.querySelector('.viet1-word-line')),
        wordSize(panel.querySelector('.kit-step__statement')),
      );
      const leastWord = w > 700 && h > 520 ? 28 : 22;
      for (const button of panel.querySelectorAll<HTMLElement>('.kit-choices button')) {
        if (button.querySelector('svg')) continue;
        const size = wordSize(button);
        if (size < leastWord - 0.5) faults.push(`word button ${size}px`);
        if (reading && size > reading + 0.5) faults.push('word button larger than the word');
      }
      return faults;
    },
    { w: width, h: height },
  );
}

const places = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.viet1-panel .kit-step button')].map((button) => {
      const box = button.getBoundingClientRect();
      return [box.left, box.top];
    }),
  );

for (const [width, height] of FRAMES)
  test(`the Vietnamese card fits at ${width}x${height}`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.assign(globalThis, { __VIET1_READY__: true });
      let seed = 20261230;
      Math.random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
    });
    await giveTheDeviceAVoice(page);
    await page.setViewportSize({ width, height });
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
    await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
    for (const language of ['vi', 'en'] as const) {
      if (language === 'en') {
        await page.evaluate(() =>
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
        );
        await page.reload();
        await openAs(page, GRADE1_NAME);
        expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe(
          'entered',
        );
        await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
      }
      for (const question of QUESTIONS) {
        const at = `${language} ${question.join('/')}`;
        const steps = await present(page, question);
        const step = steps[0] as SweepStep;
        expect.soft(await look(page, width, height), `${at} asked`).toEqual([]);
        const before = await places(page);
        const hint = page.locator('.numberfort-hint-button');
        for (let i = 0; i < 3; i++) await hint.click();
        expect.soft(await look(page, width, height), `${at} hinted`).toEqual([]);
        const after = await places(page);
        for (let i = 0; i < Math.min(before.length, after.length); i++) {
          const moved = Math.hypot(
            (after[i]?.[0] ?? 0) - (before[i]?.[0] ?? 0),
            (after[i]?.[1] ?? 0) - (before[i]?.[1] ?? 0),
          );
          expect.soft(moved, `${at} button ${i} moved`).toBeLessThanOrEqual(3);
        }
        const buttons = page.locator('.viet1-panel .kit-step button');
        const wrong =
          step.kind === 'choice' ? ((step.index ?? 0) + 1) % (await buttons.count()) : 1;
        await buttons.nth(wrong).click();
        expect.soft(await look(page, width, height), `${at} wrong`).toEqual([]);
        const right =
          step.kind === 'choice'
            ? (step.index ?? 0)
            : step.kind === 'verdict'
              ? step.answer
                ? 0
                : 1
              : -1;
        if (right >= 0) {
          await buttons.nth(right).click();
          expect.soft(await look(page, width, height), `${at} right`).toEqual([]);
        }
      }
    }
  });
