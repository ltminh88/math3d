// Sample text cards of stages 13–20 at their longest: the forms muse-min has not
// dealt yet stand here built from sample sentences on a real card of the same shape,
// so their letters and layout are measured before the forms arrive. A: three sentence
// buttons; B: a sentence with Đúng/Sai; C: a passage, its question, three buttons;
// D: a passage with three event cards to order; E: joining words to words; F: three
// like things on one button; G: a long sentence on the card. The passages C and D are
// real questions of stages 17 and 19 with no picture, put on the panel as they stand.
// Both languages, with a voice, asked, hinted, wrong and right.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { vietItemForStage } from '../../src/viet1/viet-generators';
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
  [1024, 694],
  [390, 664],
  [844, 390],
  [568, 320],
  [320, 568],
  [693, 320],
] as const;

interface Base {
  skill: string;
  seed: number;
  tier: 1 | 2 | 3;
}

function base(kind: string): Base {
  for (let stage = 9; stage <= 14; stage++)
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = vietItemForStage(stage, mulberry32(seed), tier, { voice: true });
        if (item.kind === kind) return { skill: `viet1-stage${stage}`, seed, tier };
      }
  throw new Error(`no ${kind} question to build on`);
}

/** The longest real passage question of stages 17 and 19, as the game deals it. */
function passage(kind: string) {
  let best: ReturnType<typeof vietItemForStage> | undefined;
  let letters = 0;
  for (const stage of [17, 19])
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = vietItemForStage(stage, mulberry32(seed), tier, { voice: true });
        if (item.kind !== kind) continue;
        const step = item.steps[0] as { options?: { label: { params?: { word?: string } } }[] };
        const size =
          String(item.story.params?.passage ?? '').length +
          (step.options ?? []).reduce(
            (sum, option) => sum + String(option.label.params?.word ?? '').length,
            0,
          );
        if (size > letters) {
          letters = size;
          best = item;
        }
      }
  if (!best) throw new Error(`no ${kind} question to show`);
  return best;
}

const SHAPES = [
  { shape: 'A', kind: 'picture-sentence', on: 'picture-sentence' },
  { shape: 'B', kind: 'sentence-true-false', on: 'sentence-true-false' },
  { shape: 'C', kind: 'passage-question', on: 'picture-sentence' },
  { shape: 'D', kind: 'passage-events', on: 'order' },
  { shape: 'E', kind: 'match-halves', on: 'match-sentence' },
  { shape: 'F', kind: 'picture-count', on: 'picture-sentence' },
  { shape: 'G', kind: 'fill-word', on: 'fill-word' },
] as const;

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
  await openAs(page, GRADE1_NAME);
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
}

function measure(
  page: Page,
  width: number,
  height: number,
  shape: string,
  kind: string,
  on: Base,
  item?: ReturnType<typeof vietItemForStage>,
) {
  return page.evaluate(
    async ({ w, h, shape, kind, skill, seed, tier, item }) => {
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
            ): { kind: string; index?: number; answer?: boolean | number[]; pairs?: number[] }[];
          };
        }
      ).__levelSweep;
      const faults: string[] = [];
      const exception =
        (w === 320 && h === 568) || (w === 568 && h === 320) || (w === 693 && h === 320);
      const big = w > 700 && h > 559;
      const textLeast = exception ? 16 : big ? (h < 760 ? 24 : 28) : w > h ? 18 : 20;
      const buttonLeast = exception ? 16 : big ? 24 : 18;
      const promptLeast = exception ? 16 : big ? 24 : 18;

      const build = () => {
        if (item) {
          // A real passage question, with no picture: it stands as the game deals it.
          (window as unknown as { __viet1: { show(one: unknown): void } }).__viet1.show(item);
          const shown = (
            item as unknown as {
              steps: {
                kind: string;
                options?: { correct?: boolean }[];
                answer?: boolean | number[];
              }[];
            }
          ).steps[0] as {
            kind: string;
            options?: { correct?: boolean }[];
            answer?: boolean | number[];
          };
          return {
            kind: shown.kind,
            index: shown.options?.findIndex((option) => option.correct),
            answer: shown.answer,
          } as { kind: string; index?: number; answer?: boolean | number[]; pairs?: number[] };
        }
        const step = sweep.present(skill, seed, tier)[0] as {
          kind: string;
          index?: number;
          answer?: boolean | number[];
          pairs?: number[];
        };
        const panel = document.querySelector('.viet1-panel') as HTMLElement;
        const card = panel.querySelector('[data-kind]') as HTMLElement;
        card.dataset.kind = kind;
        card.toggleAttribute('data-sentence', true);
        card.toggleAttribute('data-text', shape !== 'E' && shape !== 'F');
        const buttons = [...panel.querySelectorAll<HTMLElement>('.kit-choices button')];
        if (shape === 'A') {
          // The longest picture-sentence button of stage 18 runs to about 36 letters.
          const labels = [
            'Bé và bạn cùng đá bóng ở sân trường.',
            'Hai bạn cùng chơi bóng ở sân trường.',
            'Bé cùng bạn đá bóng ở sân trường nhỏ.',
          ];
          buttons.forEach((button, at) => {
            button.textContent = labels[at] ?? labels[0] ?? '';
          });
        } else if (shape === 'B') {
          const statement = panel.querySelector('.kit-step__statement') as HTMLElement;
          statement.textContent = 'Bé cùng bạn đá bóng ở sân trường.';
        } else if (shape === 'E') {
          const left = ['bé đi học rất sớm', 'bé gặp bạn ở cổng', 'hai bạn vào lớp học'];
          const right = ['ở sân trường nhỏ', 'ở cổng trường học', 'cùng cô giáo của bé'];
          panel.querySelectorAll<HTMLElement>('.kit-match__left').forEach((one, at) => {
            one.textContent = left[at % left.length] ?? '';
          });
          panel.querySelectorAll<HTMLElement>('.kit-match__right').forEach((one, at) => {
            one.textContent = right[at % right.length] ?? '';
          });
        } else if (shape === 'F') {
          buttons.forEach((button) => {
            button.textContent = '🦆🦆🦆';
          });
        } else if (shape === 'G') {
          const line = panel.querySelector('.viet1-word-line') as HTMLElement | null;
          if (line) line.textContent = 'Bé và bạn cùng nhau đá bóng ở sân trường vui.';
        }
        return step;
      };

      const look = (state: string) => {
        const panel = document.querySelector('.viet1-panel') as HTMLElement;
        const at = `${state}: `;
        if (!exception && panel.scrollHeight > panel.clientHeight + 1)
          faults.push(`${at}scrolls ${panel.scrollHeight - panel.clientHeight} px`);
        if (w === 568 && h === 320 && panel.scrollHeight - panel.clientHeight > 40)
          faults.push(`${at}scrolls ${panel.scrollHeight - panel.clientHeight} px over 40`);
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
            faults.push(
              `${at}"${button.textContent}" covered at its middle by ${middle?.tagName}.${middle?.className} ` +
                `at ${Math.round(box.left)},${Math.round(box.top)} scroll ${panel.scrollTop}`,
            );
        }
        for (let i = 0; i < buttons.length; i++)
          for (let j = i + 1; j < buttons.length; j++) {
            const a = (buttons[i] as HTMLElement).getBoundingClientRect();
            const b = (buttons[j] as HTMLElement).getBoundingClientRect();
            const dx = Math.max(b.left - a.right, a.left - b.right);
            const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
            else if (Math.max(dx, dy) < 7.5 && dx > -8 && dy > -8)
              faults.push(`${at}buttons ${Math.round(Math.max(dx, dy))} px apart`);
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
        if (shape === 'A' || shape === 'C') check('.kit-choices button', buttonLeast, 'button');
        if (shape === 'B') {
          check('.kit-step__statement', textLeast, 'sentence');
          check('.kit-verdict button', buttonLeast, 'button');
        }
        if (shape === 'C' || shape === 'D') check('.viet1-word-line', textLeast, 'passage');
        if (shape === 'C') check('.kit-step__prompt', promptLeast, 'question');
        if (shape === 'D') check('.kit-order__tile', buttonLeast, 'event card');
        if (shape === 'E') check('.kit-match__left, .kit-match__right', buttonLeast, 'join card');
        if (shape === 'G') check('.viet1-word-line', textLeast, 'sentence');
        if (shape === 'F')
          for (const button of panel.querySelectorAll<HTMLElement>('.kit-choices button')) {
            const each = button.getBoundingClientRect().width / 3;
            const font = sizeOf(button);
            if (font < (big ? 40 : 28) - 0.5) faults.push(`${at}thing ${font}px`);
            if (each < 27.5) faults.push(`${at}thing room ${Math.round(each)}px`);
          }
        const passage =
          shape === 'C' || shape === 'D'
            ? panel.querySelector<HTMLElement>('.viet1-word-line')
            : null;
        if (passage) {
          const style = getComputedStyle(passage);
          const font = Number.parseFloat(style.fontSize);
          const leading = Number.parseFloat(style.lineHeight);
          if (leading < font * 1.35 - 0.5) faults.push(`${at}passage leading ${leading}px`);
          if (style.textAlign !== 'left') faults.push(`${at}passage not left`);
          const range = document.createRange();
          range.selectNodeContents(passage);
          const lines = [...range.getClientRects()].filter((r) => r.width > 0).length;
          if (lines > (big ? 3 : 5)) faults.push(`${at}passage ${lines} lines`);
        }
        return buttons.map((button) => {
          const box = button.getBoundingClientRect();
          return [box.left, box.top];
        });
      };

      let step = build();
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
      if (step.kind === 'choice' || step.kind === 'verdict') {
        const wrong =
          step.kind === 'choice' ? ((step.index ?? 0) + 1) % buttons.length : step.answer ? 1 : 0;
        buttons[wrong]?.click();
        await settle();
        look('wrong');
        const right = step.kind === 'choice' ? (step.index ?? 0) : step.answer ? 0 : 1;
        buttons[right]?.click();
        await settle();
        look('right');
      } else {
        for (const right of [false, true]) {
          step = build();
          await settle();
          const panel = document.querySelector('.viet1-panel') as HTMLElement;
          if (step.pairs) {
            const pairs = step.pairs;
            const pictures = [...panel.querySelectorAll<HTMLElement>('.kit-match__right')];
            [...panel.querySelectorAll<HTMLElement>('.kit-match__left')].forEach((card, at) => {
              card.click();
              pictures[pairs[right ? at : (at + 1) % pairs.length] as number]?.click();
            });
            panel.querySelector<HTMLElement>('.kit-match__done')?.click();
          } else {
            const answer = step.answer as number[];
            const cards = right ? answer : [...answer].reverse();
            for (const card of cards)
              panel.querySelector<HTMLElement>(`.kit-order__tile[data-tile="${card}"]`)?.click();
            panel.querySelector<HTMLElement>('.kit-order__done')?.click();
          }
          await settle();
          look(right ? 'all right' : 'all wrong');
        }
      }
      return faults;
    },
    { w: width, h: height, shape, kind, ...on, item },
  );
}

for (const language of ['vi', 'en'] as const)
  test(`sample text cards fit, ${language}`, async ({ page }) => {
    await open(page, language);
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      for (const { shape, kind, on } of SHAPES) {
        const faults = await measure(
          page,
          width,
          height,
          shape,
          kind,
          base(on),
          shape === 'C' || shape === 'D' ? passage(kind) : undefined,
        );
        expect.soft(faults, `${language} ${width}x${height} shape ${shape}`).toEqual([]);
      }
    }
  });

/** The longest real passage question of one kind, stages 17–23, as the game deals it. */
function passageKind(kind: string) {
  let best: ReturnType<typeof vietItemForStage> | undefined;
  let letters = 0;
  for (let stage = 17; stage <= 23; stage++)
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = vietItemForStage(stage, mulberry32(seed), tier, { voice: true });
        if (item.kind !== kind) continue;
        const size = JSON.stringify(item.story).length + JSON.stringify(item.steps).length;
        if (size > letters) {
          letters = size;
          best = item;
        }
      }
  if (!best) throw new Error(`no ${kind} question to show`);
  return best;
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
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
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
        if (kind === 'passage-pair' && at === 0 && big && w > h) {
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
    [2, PASSAGE_FRAMES.slice(5)],
  ] as const)
    test(`real passage cards fit, ${language}, part ${part}`, async ({ page }) => {
      await open(page, language);
      for (const [width, height] of frames) {
        await page.setViewportSize({ width, height });
        for (const kind of PASSAGE_KINDS) {
          const faults = await measurePassage(page, width, height, kind, passageKind(kind));
          expect.soft(faults, `${language} ${width}x${height} ${kind}`).toEqual([]);
        }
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
