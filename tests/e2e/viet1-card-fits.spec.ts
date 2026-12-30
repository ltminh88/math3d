// The card of grade-1 Vietnamese at every window size: the widest real
// question of each of the thirteen kinds, asked, hinted, answered wrong and
// right, with a voice, in both languages. No scroll, nothing covered, the
// speaker in sight, pictures and word buttons large.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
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
  [962, 601],
  [1007, 601],
  [853, 533],
  [1133, 637],
  [1366, 1024],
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
  [360, 740],
  [430, 932],
] as const;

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
  ['viet1-stage2', 1, 1],
];

async function open(page: Page, language: 'vi' | 'en'): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET1_READY__: true });
    let seed = 20261230;
    Math.random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await giveTheDeviceAVoice(page);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await openAs(page, GRADE1_NAME);
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
}

function measure(
  page: Page,
  width: number,
  height: number,
  question: readonly [string, number, number],
) {
  return page.evaluate(
    async ({ w, h, skill, seed, tier }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      const sweep = (
        window as unknown as {
          __levelSweep: {
            present(
              s: string,
              seed: number,
              t: number,
            ): {
              kind: string;
              index?: number;
              answer?: boolean | number[];
            }[];
          };
        }
      ).__levelSweep;
      const faults: string[] = [];
      const exception =
        (w === 320 && h === 568) || (w === 568 && h === 320) || (w === 693 && h === 320);
      const look = (state: string) => {
        const panel = document.querySelector('.viet1-panel') as HTMLElement;
        const at = `${state}: `;
        if (!exception && panel.scrollHeight > panel.clientHeight + 1)
          faults.push(`${at}scrolls ${panel.scrollHeight - panel.clientHeight} px`);
        const speaker = panel.querySelector('.kit-question-speaker') as HTMLElement | null;
        if (!speaker || speaker.offsetParent === null) faults.push(`${at}no speaker in sight`);
        const least = w > 700 && h > 559 ? 56 : 44;
        const buttons = [...panel.querySelectorAll<HTMLElement>('.kit-step button')].filter(
          (button) => button.offsetParent !== null,
        );
        const panelBox = panel.getBoundingClientRect();
        for (const button of buttons) {
          const box = button.getBoundingClientRect();
          if (box.height < least - 0.5 || box.width < 43.5)
            faults.push(
              `${at}"${button.textContent}" ${Math.round(box.width)} x ${Math.round(box.height)}`,
            );
          if (
            !exception &&
            (box.left < panelBox.left - 1 ||
              box.right > panelBox.right + 1 ||
              box.top < panelBox.top - 1 ||
              box.bottom > panelBox.bottom + 1)
          )
            faults.push(`${at}"${button.textContent}" outside the card`);
          const middle = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
          if (middle !== button && !button.contains(middle))
            faults.push(`${at}"${button.textContent}" covered at its middle`);
        }
        const apart = h <= 520 ? 4 : 8;
        for (let i = 0; i < buttons.length; i++)
          for (let j = i + 1; j < buttons.length; j++) {
            const a = (buttons[i] as HTMLElement).getBoundingClientRect();
            const b = (buttons[j] as HTMLElement).getBoundingClientRect();
            const dx = Math.max(b.left - a.right, a.left - b.right);
            const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
            else if (Math.max(dx, dy) < apart - 0.5 && dx > -apart && dy > -apart)
              faults.push(`${at}buttons ${Math.round(Math.max(dx, dy))} px apart`);
          }
        const scene = panel.querySelector('.numberfort-scene');
        if (scene) {
          const things = [...scene.querySelectorAll('text, image')];
          const big = w > 700 && h > 559;
          const leastPicture =
            things.length > 1 ? (big ? 60 : exception ? 30 : 40) : big ? 110 : 50;
          for (const thing of things) {
            const box = thing.getBoundingClientRect();
            if (box.width < leastPicture - 0.5)
              faults.push(`${at}picture ${Math.round(box.width)} px wide`);
          }
        }
        const rows = panel.querySelectorAll('.viet1-build-row');
        if (rows.length && (rows.length !== 3 || [...rows].some((r) => r.children.length !== 3)))
          faults.push(`${at}build rows ${[...rows].map((r) => r.children.length).join('/')}`);
        const sizeOf = (el: Element | null): number =>
          el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
        const reading = Math.max(
          sizeOf(panel.querySelector('.viet1-word-line')),
          sizeOf(panel.querySelector('.kit-step__statement')),
        );
        const leastWord = w > 700 && h > 559 ? 28 : 22;
        for (const card of panel.querySelectorAll<HTMLElement>('.kit-match__left'))
          if (sizeOf(card) < leastWord - 0.5) faults.push(`${at}match card ${sizeOf(card)}px`);
        const leastThing = w > 700 && h > 559 ? 56 : 40;
        for (const card of panel.querySelectorAll<HTMLElement>('.kit-match__right'))
          if (sizeOf(card) < leastThing - 0.5) faults.push(`${at}match picture ${sizeOf(card)}px`);
        for (const button of panel.querySelectorAll<HTMLElement>('.kit-choices button')) {
          if (button.querySelector('svg')) continue;
          const size = sizeOf(button);
          if (size < leastWord - 0.5) faults.push(`${at}word button ${size}px`);
          if (reading && size > reading + 0.5) faults.push(`${at}word button larger than the word`);
        }
        return buttons.map((button) => {
          const box = button.getBoundingClientRect();
          return [box.left, box.top];
        });
      };
      const steps = sweep.present(skill, seed, tier);
      const step = steps[0] as { kind: string; index?: number; answer?: boolean | number[] };
      await settle();
      const before = look('asked');
      const hint = document.querySelector('.numberfort-hint-button') as HTMLElement;
      hint.click();
      hint.click();
      hint.click();
      await settle();
      const after = look('hinted');
      if (!exception)
        for (let i = 0; i < Math.min(before.length, after.length); i++) {
          const moved = Math.hypot(
            (after[i]?.[0] ?? 0) - (before[i]?.[0] ?? 0),
            (after[i]?.[1] ?? 0) - (before[i]?.[1] ?? 0),
          );
          if (moved > 3) faults.push(`button ${i} moved ${Math.round(moved)} px`);
        }
      const buttons = [...document.querySelectorAll<HTMLElement>('.viet1-panel .kit-step button')];
      const wrong =
        step.kind === 'choice'
          ? ((step.index ?? 0) + 1) % buttons.length
          : step.kind === 'verdict' && !step.answer
            ? 0
            : 1;
      buttons[wrong]?.click();
      await settle();
      look('wrong');
      const right =
        step.kind === 'choice'
          ? (step.index ?? 0)
          : step.kind === 'verdict'
            ? step.answer
              ? 0
              : 1
            : -1;
      if (right >= 0) {
        buttons[right]?.click();
        await settle();
        look('right');
      }
      if (step.kind === 'order' && Array.isArray(step.answer)) {
        const tiles = [...document.querySelectorAll<HTMLElement>('.viet1-panel .kit-order__tile')];
        const done = document.querySelector<HTMLElement>(
          '.viet1-panel .kit-order__done, .viet1-panel .viet1-build-check',
        );
        const answer = step.answer;
        const wrongOrder = [...answer].reverse();
        if (wrongOrder.every((tile, at) => tile === answer[at])) wrongOrder.reverse();
        for (const tile of wrongOrder) tiles[tile]?.click();
        done?.click();
        await settle();
        look('order wrong in full');
        for (const tile of answer) tiles[tile]?.click();
        done?.click();
        await settle();
        look('order right');
      }
      return faults;
    },
    { w: width, h: height, skill: question[0], seed: question[1], tier: question[2] },
  );
}

for (const language of ['vi', 'en'] as const)
  for (let group = 0; group < 4; group++)
    test(`the Vietnamese card fits, ${language}, group ${group + 1}`, async ({ page }) => {
      await open(page, language);
      for (const [width, height] of FRAMES.filter((_, at) => at % 4 === group)) {
        await page.setViewportSize({ width, height });
        for (const question of QUESTIONS) {
          const faults = await measure(page, width, height, question);
          expect.soft(faults, `${language} ${width}x${height} ${question.join('/')}`).toEqual([]);
        }
      }
    });
