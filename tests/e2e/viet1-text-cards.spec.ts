// Cards with a passage of two to four sentences, stages 17 to 23: the longest real question of
// every kind, in both languages, with a voice, asked, hinted, answered wrong and right, with
// the second question of a passage open and with both of them solved.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { vietItemForStage } from '../../src/viet1/viet-generators';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { textCoveredOnCard } from './text-covered-on-card';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

async function open(page: Page, language: 'vi' | 'en'): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await giveTheDeviceAVoice(page);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  // The cards are measured inside the page, so what looks for covered text stands there too.
  await page.addInitScript(`globalThis.textCoveredOnCard = ${textCoveredOnCard};`);
  await openAs(page, GRADE1_NAME);
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
}

/** The longest real passage question of every kind, stages 17–23, as the game deals it, and
 * of the cards with two questions also the one whose questions are the longest: the settled
 * line and a question of two lines take more room than a longer passage does.
 * Looked for once: dealing eight thousand questions again for every window took longer
 * than all the measuring. */
const TWO_LONG_QUESTIONS = 'passage-pair, two long questions';
const LONGEST = new Map<string, { letters: number; item: ReturnType<typeof vietItemForStage> }>();

function passageKind(kind: string) {
  if (!LONGEST.size)
    for (let stage = 17; stage <= 23; stage++)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 400; seed++) {
          const item = vietItemForStage(stage, mulberry32(seed), tier, { voice: true });
          const letters = JSON.stringify(item.story).length + JSON.stringify(item.steps).length;
          if (letters > (LONGEST.get(`${item.kind}`)?.letters ?? 0))
            LONGEST.set(`${item.kind}`, { letters, item });
          if (item.kind !== 'passage-pair') continue;
          const asked = JSON.stringify(item.steps.map((step) => step.prompt)).length;
          if (asked > (LONGEST.get(TWO_LONG_QUESTIONS)?.letters ?? 0))
            LONGEST.set(TWO_LONG_QUESTIONS, { letters: asked, item });
        }
  const best = LONGEST.get(kind);
  if (!best) throw new Error(`no ${kind} question to show`);
  return best.item;
}

const PASSAGE_KINDS = [
  'passage-picture',
  'passage-question',
  'passage-idea',
  'passage-true-false',
  'passage-events',
  'passage-pair',
  'find-in-passage',
  'passage-gap',
  'passage-about',
  'passage-ending',
] as const;

const PASSAGE_FRAMES = [
  [1194, 834],
  [1024, 694],
  [834, 1194],
  [844, 390],
  [740, 360],
  [667, 375],
  [390, 664],
  [360, 640],
  [568, 320],
  [320, 568],
  [640, 360],
  [812, 325],
  [704, 810],
  [704, 702],
  [1080, 810],
] as const;

function measurePassage(
  page: Page,
  width: number,
  height: number,
  kind: string,
  item: ReturnType<typeof vietItemForStage>,
) {
  return page.evaluate(
    async ({ w, h, kind, item }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      const faults: string[] = [];
      const exception = h <= 345 || w <= 320;
      const big = w > 700 && h > 559;
      const textLeast = exception ? 16 : big ? (h < 760 ? 24 : 28) : 20;
      const buttonLeast = exception ? 16 : big ? 24 : h <= 520 ? 18 : 20;
      const promptLeast = exception ? 16 : big ? 24 : 18;
      const steps = (
        item as unknown as {
          steps: {
            kind: string;
            options?: { correct?: boolean }[];
            answer?: boolean | number[];
          }[];
        }
      ).steps;

      const build = () => {
        (window as unknown as { __viet1: { show(one: unknown): void } }).__viet1.show(item);
      };
      const storyBox = () => {
        const story = document.querySelector('.viet1-panel .kit-step-card__story');
        const box = story?.getBoundingClientRect();
        return box ? [box.left, box.top, box.width] : [0, 0, 0];
      };

      const look = (state: string) => {
        const panel = document.querySelector('.viet1-panel') as HTMLElement;
        const at = `${state}: `;
        const scroll = panel.scrollHeight - panel.clientHeight;
        if (!exception && scroll > 1) faults.push(`${at}scrolls ${scroll} px`);
        if (exception && w === 568 && scroll > 40) faults.push(`${at}scrolls ${scroll} px over 40`);
        const speaker = panel.querySelector('.kit-question-speaker') as HTMLElement | null;
        if (!speaker || speaker.offsetParent === null) faults.push(`${at}no speaker in sight`);
        const panelBox = panel.getBoundingClientRect();
        const buttons = [...panel.querySelectorAll<HTMLElement>('.kit-step button')].filter(
          (button) => button.offsetParent !== null,
        );
        const least = big ? 56 : 44;
        for (const button of buttons) {
          const box = button.getBoundingClientRect();
          if (box.height < least - 0.5 || box.width < 43.5)
            faults.push(
              `${at}"${button.textContent}" ${Math.round(box.width)}x${Math.round(box.height)}`,
            );
          const middle = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
          const inSight =
            box.top + box.height / 2 >= panelBox.top && box.top + box.height / 2 <= panelBox.bottom;
          if (inSight && middle !== button && !button.contains(middle))
            faults.push(`${at}"${button.textContent}" covered at its middle`);
        }
        for (let i = 0; i < buttons.length; i++)
          for (let j = i + 1; j < buttons.length; j++) {
            const a = (buttons[i] as HTMLElement).getBoundingClientRect();
            const b = (buttons[j] as HTMLElement).getBoundingClientRect();
            const dx = Math.max(b.left - a.right, a.left - b.right);
            const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
            const apart = Math.round(Math.max(dx, dy));
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
            else if (!exception && apart < (h <= 430 || w < 375 ? 6 : 8))
              faults.push(`${at}buttons ${apart} px apart`);
          }
        // Text under text: neither a scroll nor two buttons on one another show it.
        const { textCoveredOnCard } = globalThis as unknown as {
          textCoveredOnCard(): Record<string, number>;
        };
        for (const [what, pixels] of Object.entries(textCoveredOnCard()))
          faults.push(`${at}${what} ${pixels} px`);
        for (const tile of panel.querySelectorAll<HTMLElement>('.kit-order__tile')) {
          const words = document.createRange();
          words.selectNodeContents(tile);
          const lines = new Set([...words.getClientRects()].map((line) => Math.round(line.top)));
          if (lines.size > (big ? 2 : 3))
            faults.push(`${at}"${tile.textContent}" on ${lines.size} lines`);
        }
        const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? '';
          const parent = node.parentElement;
          if (!/[\p{L}\p{N}]/u.test(text) || !parent) continue;
          if (parent.closest('.kit-match__pair-no, .kit-sr-only, svg')) continue;
          if (parent.offsetParent === null) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const button = parent.closest('button');
          const box = button ? button.getBoundingClientRect() : panelBox;
          for (const line of range.getClientRects()) {
            if (!line.width || !line.height) continue;
            const over = Math.max(
              box.left - line.left,
              line.right - box.right,
              button || !exception ? box.top - line.top : 0,
              button || !exception ? line.bottom - box.bottom : 0,
            );
            if (over > 1)
              faults.push(`${at}line "${text.trim().slice(0, 40)}" ${Math.round(over)} px outside`);
          }
        }
        const sizeOf = (el: Element | null): number =>
          el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
        const check = (selector: string, leastSize: number, name: string) => {
          for (const el of panel.querySelectorAll<HTMLElement>(selector)) {
            if (el.offsetParent === null) continue;
            if (sizeOf(el) < leastSize - 0.5) faults.push(`${at}${name} ${sizeOf(el)}px`);
          }
        };
        check('.viet1-word-line', textLeast, 'passage');
        const passage = panel.querySelector<HTMLElement>('.viet1-word-line');
        if (passage) {
          const style = getComputedStyle(passage);
          const leading = Number.parseFloat(style.lineHeight);
          if (leading < sizeOf(passage) * 1.35 - 0.5)
            faults.push(`${at}passage leading ${leading}px`);
          if (style.textAlign !== 'left') faults.push(`${at}passage not left`);
        }
        check('.kit-step__statement', textLeast, 'statement');
        check('.kit-step__prompt', promptLeast, 'question');
        check('.kit-choices button, .kit-verdict button, .kit-order__tile', buttonLeast, 'button');
        if (kind === 'passage-picture' && state === 'asked') {
          const choices = [...panel.querySelectorAll<HTMLElement>('.kit-choices button')].filter(
            (button) => button.offsetParent !== null,
          );
          const tops = choices.map((button) => button.getBoundingClientRect().top);
          if (choices.length !== 3 || Math.max(...tops) - Math.min(...tops) > 2)
            faults.push(`${at}picture buttons not in one row`);
          const story = panel.querySelector('.kit-step-card__story')?.getBoundingClientRect();
          if (story && Math.min(...tops) < story.bottom - 2)
            faults.push(`${at}picture buttons not under the passage`);
        }
        return buttons.map((button) => {
          const box = button.getBoundingClientRect();
          return [box.left, box.top];
        });
      };

      build();
      await settle();
      const before = look('asked');
      const storyBefore = storyBox();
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
          if (moved > 3) faults.push(`button ${i} moved ${Math.round(moved)} px when hinted`);
        }
      build();
      await settle();
      for (let at = 0; at < steps.length; at++) {
        const step = steps[at] as (typeof steps)[number];
        const panel = document.querySelector('.viet1-panel') as HTMLElement;
        const buttons = [
          ...panel.querySelectorAll<HTMLElement>('.kit-step:last-child button'),
        ].filter((button) => button.offsetParent !== null);
        if (step.kind === 'choice' || step.kind === 'verdict') {
          const right =
            step.kind === 'choice'
              ? (step.options?.findIndex((option) => option.correct) ?? 0)
              : step.answer
                ? 0
                : 1;
          buttons[(right + 1) % buttons.length]?.click();
          await settle();
          look(`step ${at + 1} wrong`);
          buttons[right]?.click();
          await settle();
        } else {
          const answer = step.answer as number[];
          for (const card of [...answer].reverse())
            panel.querySelector<HTMLElement>(`.kit-order__tile[data-tile="${card}"]`)?.click();
          panel.querySelector<HTMLElement>('.kit-order__done')?.click();
          await settle();
          look(`step ${at + 1} wrong`);
          build();
          await settle();
          const again = document.querySelector('.viet1-panel') as HTMLElement;
          for (const card of answer)
            again.querySelector<HTMLElement>(`.kit-order__tile[data-tile="${card}"]`)?.click();
          again.querySelector<HTMLElement>('.kit-order__done')?.click();
          await settle();
        }
        look(at + 1 < steps.length ? `step ${at + 1} done` : 'all right');
        // Windows a little wider than high still have the upright frame, one thing under another.
        if (kind === 'passage-pair' && at === 0 && big && w > h * 1.05) {
          const storyAfter = storyBox();
          const moved = Math.hypot(
            (storyAfter[0] ?? 0) - (storyBefore[0] ?? 0),
            (storyAfter[1] ?? 0) - (storyBefore[1] ?? 0),
          );
          if (moved > 3)
            faults.push(`passage moved ${Math.round(moved)} px after the first answer`);
          const done = document.querySelector<HTMLElement>('.viet1-panel .kit-step--done');
          const prompt = document.querySelector<HTMLElement>(
            '.viet1-panel .kit-step:last-child .kit-step__prompt',
          );
          const choices = [
            ...document.querySelectorAll<HTMLElement>(
              '.viet1-panel .kit-step:last-child .kit-choices button',
            ),
          ];
          if (!done || !prompt || !choices.length) faults.push('no settled line over the question');
          else {
            const doneBox = done.getBoundingClientRect();
            const promptBox = prompt.getBoundingClientRect();
            const left = Math.min(...choices.map((one) => one.getBoundingClientRect().left));
            const right = Math.max(...choices.map((one) => one.getBoundingClientRect().right));
            if (doneBox.bottom > promptBox.top + 2)
              faults.push('settled line not over the following question');
            if (doneBox.left < left - 2 || doneBox.right > right + 2)
              faults.push('settled line not in the button column');
          }
        }
      }
      return faults;
    },
    { w: width, h: height, kind, item },
  );
}

for (const language of ['vi', 'en'] as const)
  for (const [part, frames] of [
    [1, PASSAGE_FRAMES.slice(0, 5)],
    [2, PASSAGE_FRAMES.slice(5, 10)],
    [3, PASSAGE_FRAMES.slice(10)],
  ] as const)
    test(`real passage cards fit, ${language}, part ${part}`, async ({ page }) => {
      await open(page, language);
      for (const [width, height] of frames) {
        await page.setViewportSize({ width, height });
        for (const kind of PASSAGE_KINDS) {
          const faults = await measurePassage(page, width, height, kind, passageKind(kind));
          expect.soft(faults, `${language} ${width}x${height} ${kind}`).toEqual([]);
        }
        const pair = passageKind(TWO_LONG_QUESTIONS);
        const faults = await measurePassage(page, width, height, 'passage-pair', pair);
        expect.soft(faults, `${language} ${width}x${height} ${TWO_LONG_QUESTIONS}`).toEqual([]);
      }
    });

test('passage-pair speaker reads the open question', async ({ page }) => {
  await open(page, 'vi');
  await page.setViewportSize({ width: 1194, height: 834 });
  const item = passageKind('passage-pair');
  const questions = item.steps.map(
    (step) => (step.prompt as { params?: { word?: string } }).params?.word ?? '',
  );
  const right =
    (item.steps[0] as unknown as { options: { correct?: boolean }[] }).options.findIndex(
      (option) => option.correct,
    ) ?? 0;
  const heard = await page.evaluate(
    async ({ one, rightAt }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      (window as unknown as { __viet1: { show(x: unknown): void } }).__viet1.show(one);
      await settle();
      const speaker = () => document.querySelector<HTMLElement>('.kit-question-speaker')?.click();
      speaker();
      await settle();
      const first = [...(globalThis.__heard ?? [])];
      [...document.querySelectorAll<HTMLElement>('.kit-choices button')][rightAt]?.click();
      await settle();
      const afterRight = [...(globalThis.__heard ?? [])];
      speaker();
      await settle();
      return { first, afterRight, again: [...(globalThis.__heard ?? [])] };
    },
    { one: item, rightAt: right },
  );
  const [firstQuestion, secondQuestion] = questions;
  expect(heard.first.join(' ')).toContain(firstQuestion);
  expect(heard.first.join(' ')).not.toContain(secondQuestion);
  expect(heard.afterRight.join(' ')).toContain(secondQuestion);
  expect(heard.again.slice(heard.afterRight.length).join(' ')).toContain(secondQuestion);
});
