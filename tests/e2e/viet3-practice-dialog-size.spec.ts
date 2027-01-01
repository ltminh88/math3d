// A grade-3 Vietnamese question in the practice box, the longest real question of each
// kind of stages 2-4, opened one by one in the box itself: just asked, with three hints
// open, answered wrong with the hints open, and done, in both languages. The letters a
// child reads keep the plan's floor, buttons keep theirs and stand apart, nothing
// scrolls and no words lie over a button. Every state is proved reached before it is
// measured.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { viet3ItemForStage } from '../../src/viet3/viet3-generators';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const SIZES = [
  [1194, 810],
  [1024, 744],
  [834, 1170],
  [744, 1109],
  [704, 786],
  [375, 667],
  [390, 797],
  [360, 592],
  [740, 360],
  [844, 390],
  [667, 375],
] as const;

/** One of every kind a stage asks, at both steps, the longest of many draws each. */
function questions(): [string, number, number][] {
  const byKind = new Map<string, { length: number; question: [string, number, number] }>();
  for (const stage of [2, 3, 4])
    for (const tier of [1, 2] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = viet3ItemForStage(stage, mulberry32(seed), tier);
        const length = JSON.stringify(item).length;
        const held = byKind.get(item.kind);
        if (!held || length > held.length)
          byKind.set(item.kind, { length, question: [`viet3-stage${stage}`, seed, tier] });
      }
  // The two order questions that used to scroll and cover a button.
  return [...byKind.values()]
    .map(({ question }) => question)
    .concat([
      ['viet3-stage3', 168, 2],
      ['viet3-stage3', 173, 2],
    ]);
}

async function open(page: Page, language: 'vi' | 'en'): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET3_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await openAs(page, GRADE3_NAME);
}

function measure(
  page: Page,
  width: number,
  height: number,
  asked: readonly [string, number, number][],
) {
  return page.evaluate(
    async ({ w, h, asked }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      const faults: string[] = [];
      const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
        ...root.querySelectorAll<HTMLElement>(selector),
      ];
      const tablet = w > 700 && h > 559;
      const letterFloor = tablet ? (h < 760 ? 20 : 22) : 18;
      const buttonFloor = tablet ? 56 : 44;
      const look = (at: string) => {
        const content = document.querySelector('#dialog-content') as HTMLElement;
        if (content.scrollHeight > content.clientHeight + 1)
          faults.push(`${at}scrolls ${content.scrollHeight - content.clientHeight} px`);
        if (content.scrollWidth > content.clientWidth + 1) faults.push(`${at}scrolls sideways`);
        const sizeOf = (el: Element): number => Number.parseFloat(getComputedStyle(el).fontSize);
        for (const one of all(
          '.kit-step-card__story, .viet1-word-line, .kit-choices button, .kit-order__tile, .daily-hint-area, .feedback, .kit-in-text__sentence, .kit-in-text__word, .kit-sort__card, .kit-sort__name, .kit-multi__done, .kit-match__done',
          content,
        )) {
          if (one.getClientRects().length === 0 || !one.textContent?.trim()) continue;
          if (sizeOf(one) < letterFloor - 0.01)
            faults.push(
              `${at}"${one.textContent.trim().slice(0, 24)}" is ${sizeOf(one)} px, under ${letterFloor} px`,
            );
        }
        const buttons = all(
          '.kit-choices button, .kit-order__tile, .kit-order__done, .kit-in-text__word, .kit-sort__card, .kit-sort__name, .kit-multi__done, .kit-match__done',
          content,
        ).filter((button) => button.getClientRects().length > 0);
        // The words around a tapped word and the word in its box are one size.
        for (const sentence of all('.kit-in-text__sentence', content))
          for (const word of all('.kit-in-text__word', sentence))
            if (Math.abs(sizeOf(word) - sizeOf(sentence)) > 0.01)
              faults.push(
                `${at}"${word.textContent?.trim()}" is ${sizeOf(word)} px in a ${sizeOf(sentence)} px sentence`,
              );
        for (const button of buttons) {
          const rect = button.getBoundingClientRect();
          if (rect.height < buttonFloor - 0.5)
            faults.push(
              `${at}"${button.textContent?.trim().slice(0, 24)}" is ${Math.round(rect.height)} px tall, under ${buttonFloor} px`,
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
              faults.push(`${at}buttons ${Math.max(dx, dy).toFixed(1)} px apart`);
          }
        // No line of words lies over a button it does not stand in.
        const parts = all(
          '.kit-step-card__story, .viet1-word-line, .daily-hint-area, .feedback',
          content,
        ).filter((one) => one.getClientRects().length > 0 && one.textContent?.trim());
        for (const one of parts) {
          const range = document.createRange();
          range.selectNodeContents(one);
          for (const line of range.getClientRects())
            for (const button of buttons) {
              const rect = button.getBoundingClientRect();
              if (
                Math.min(line.right, rect.right) - Math.max(line.left, rect.left) > 1 &&
                Math.min(line.bottom, rect.bottom) - Math.max(line.top, rect.top) > 1
              )
                faults.push(`${at}"${one.textContent?.trim().slice(0, 24)}" lies over a button`);
            }
        }
      };
      type Step = NonNullable<
        ReturnType<NonNullable<Window['__game']>['openPracticeItem']>
      >['steps'][number];
      const answer = (row: HTMLElement, step: Step, right: boolean): void => {
        if (step.kind === 'choice') {
          const named = (button: HTMLElement) =>
            button.textContent?.trim() === step.label.trim() ||
            button.getAttribute('aria-label')?.trim() === step.label.trim();
          all('.kit-choices button, .kit-in-text__word', row)
            .find((button) => named(button) === right)
            ?.click();
        } else if (step.kind === 'multi') {
          const words = all('.kit-in-text__word', row);
          const wanted = [...step.ids];
          const rightAt = words.flatMap((word, i) => {
            const at = wanted.indexOf(word.textContent?.trim() ?? '');
            if (at < 0) return [];
            wanted.splice(at, 1);
            return [i];
          });
          const wrongAt = words.findIndex((_, i) => !rightAt.includes(i));
          for (const i of right ? rightAt : [wrongAt]) words[i]?.click();
          all('.kit-multi__done', row)[0]?.click();
        } else if (step.kind === 'match') {
          for (const placed of all('.kit-sort__place [data-left]', row)) placed.click();
          for (const [card, group] of step.pairs.entries()) {
            all(`[data-left="${card}"]`, row)[0]?.click();
            all(
              `[data-right="${right ? group : (group + 1) % step.right.length}"]`,
              row,
            )[0]?.click();
          }
          all('.kit-match__done', row)[0]?.click();
        } else if (step.kind === 'order') {
          for (const tile of all('.kit-order__slots .kit-order__tile', row)) tile.click();
          const order = right ? step.answer : [...step.answer].reverse();
          for (const at of order)
            all(`.kit-order__bank .kit-order__tile[data-tile="${at}"]`, row)[0]?.click();
          all('.kit-order__done', row)[0]?.click();
        }
      };
      for (const [skill, seed, tier] of asked) {
        const at = `${skill}/${seed}/${tier} `;
        const opened = window.__game?.openPracticeItem(skill, seed, tier as 1 | 2 | 3);
        if (!opened) {
          faults.push(`${at}did not open`);
          continue;
        }
        await settle();
        const rows = () => all('#dialog-content .kit-step');
        const done = (i: number) => rows()[i]?.classList.contains('kit-step--done') === true;
        look(`${at}asked: `);
        const hint = document.querySelector('.daily-hint') as HTMLButtonElement;
        for (let rung = 0; rung < 3 && !hint.disabled; rung++) hint.click();
        await settle();
        const hintArea = document.querySelector('.daily-hint-area') as HTMLElement;
        if (hintArea.hidden || !hintArea.textContent?.trim())
          faults.push(`${at}hints never opened`);
        look(`${at}hinted: `);
        const step = opened.steps[0] as Step;
        answer(rows()[0] as HTMLElement, step, false);
        await settle();
        const feedback = document.querySelector('#dialog-content .feedback');
        if (!done(0) && !feedback?.textContent?.trim())
          faults.push(`${at}wrong answer left no mark`);
        look(`${at}wrong: `);
        // The place just tapped rests 400ms after a wrong answer.
        await new Promise((resolve) => setTimeout(resolve, 450));
        if (!done(0)) answer(rows()[0] as HTMLElement, step, true);
        await settle();
        if (!done(0)) faults.push(`${at}never finished`);
        look(`${at}done: `);
      }
      return faults;
    },
    { w: width, h: height, asked },
  );
}

for (const language of ['vi', 'en'] as const)
  for (const [width, height] of SIZES)
    test(`grade-3 vietnamese practice box fits ${language} ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await open(page, language);
      const faults = await measure(page, width, height, questions());
      expect(faults, `${language} ${width}x${height}`).toEqual([]);
    });
