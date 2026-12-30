// A long-text Vietnamese question of stages 13-23 in the practice box, the widest
// real question of each kind, opened one by one in the box itself: just asked,
// with three hints open, answered wrong, and done (a two-question card also
// between its questions), in both languages. No scroll, no button covered, cut
// or overlapping, the passage large and left-aligned in few lines, sentence
// buttons one to a row, matching columns of words the same size, the step
// question bold and large, and letters inside their own button.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const SIZES = [
  [1194, 834],
  [1024, 694],
  [834, 1194],
  [810, 1080],
  [844, 390],
  [740, 360],
  [640, 360],
  [667, 375],
  [412, 839],
  [390, 664],
  [360, 640],
] as const;

// skill, seed, tier: the widest question of each kind, found by dealing seeds
// 1-600 of every stage and keeping the longest text of each kind, and beside it
// the one with the longest single button or card where that is another question.
const GROUPS: readonly (readonly [string, number, number][])[] = [
  [
    ['viet1-stage13', 156, 1],
    ['viet1-stage13', 102, 1],
    ['viet1-stage13', 54, 2],
    ['viet1-stage13', 24, 2],
    ['viet1-stage14', 573, 1],
    ['viet1-stage14', 245, 1],
    ['viet1-stage14', 21, 2],
    ['viet1-stage14', 11, 3],
    ['viet1-stage14', 4, 3],
    ['viet1-stage14', 253, 3],
  ],
  [
    ['viet1-stage15', 579, 1],
    ['viet1-stage15', 495, 1],
    ['viet1-stage15', 12, 2],
    ['viet1-stage15', 460, 2],
    ['viet1-stage16', 269, 3],
    ['viet1-stage16', 69, 1],
    ['viet1-stage16', 15, 2],
    ['viet1-stage16', 30, 2],
  ],
  [
    ['viet1-stage17', 31, 2],
    ['viet1-stage17', 473, 1],
    ['viet1-stage17', 37, 2],
    ['viet1-stage17', 79, 3],
    ['viet1-stage18', 50, 1],
    ['viet1-stage18', 460, 1],
    ['viet1-stage18', 418, 2],
    ['viet1-stage18', 80, 3],
    ['viet1-stage18', 367, 3],
    ['viet1-stage18', 36, 1],
    ['viet1-stage17', 73, 2],
  ],
  [
    ['viet1-stage19', 145, 1],
    ['viet1-stage19', 48, 1],
    ['viet1-stage19', 321, 2],
    ['viet1-stage19', 56, 2],
    ['viet1-stage19', 50, 3],
    ['viet1-stage20', 1, 1],
    ['viet1-stage20', 286, 1],
    ['viet1-stage20', 236, 1],
    ['viet1-stage20', 15, 2],
    ['viet1-stage20', 25, 2],
    ['viet1-stage20', 260, 2],
    ['viet1-stage20', 116, 3],
    ['viet1-stage20', 49, 2],
  ],
  [
    ['viet1-stage21', 10, 1],
    ['viet1-stage21', 48, 1],
    ['viet1-stage21', 220, 1],
    ['viet1-stage21', 466, 2],
    ['viet1-stage21', 162, 2],
    ['viet1-stage22', 114, 1],
    ['viet1-stage22', 28, 1],
    ['viet1-stage22', 241, 1],
    ['viet1-stage22', 217, 2],
    ['viet1-stage22', 114, 3],
    ['viet1-stage23', 1, 1],
    ['viet1-stage23', 10, 1],
    ['viet1-stage23', 399, 1],
    ['viet1-stage23', 26, 2],
    ['viet1-stage23', 129, 2],
  ],
];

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
}

function measure(
  page: Page,
  width: number,
  height: number,
  questions: readonly [string, number, number][],
) {
  return page.evaluate(
    async ({ w, h, questions }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      const faults: string[] = [];
      const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
        ...root.querySelectorAll<HTMLElement>(selector),
      ];
      const tablet = w > 700 && h > 559;
      // The narrowest and the lowest sideways windows: event questions stand one size smaller.
      const tight = w > h && (w <= 660 || h <= 345);
      const narrow = w < 375;
      const textSize = tablet ? 28 : w > h ? 18 : 20;
      const sizeOf = (el: Element | null): number =>
        el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
      const linesOf = (el: HTMLElement): number => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
        return tops.size;
      };
      const look = (at: string) => {
        const content = document.querySelector('#dialog-content') as HTMLElement;
        if (content.scrollHeight > content.clientHeight + 1)
          faults.push(`${at}scrolls ${content.scrollHeight - content.clientHeight} px`);
        if (content.scrollWidth > content.clientWidth + 1)
          faults.push(`${at}scrolls sideways ${content.scrollWidth - content.clientWidth} px`);
        const speaker = content.querySelector('.kit-question-speaker') as HTMLElement | null;
        if (!speaker || speaker.offsetParent === null) faults.push(`${at}no speaker in sight`);
        const card = content.querySelector('.kit-step-card') as HTMLElement | null;
        const kind = card?.dataset.kind ?? '';
        const least = tablet ? 56 : 44;
        const buttons = all('.kit-step button', content).filter(
          (button) => button.offsetParent !== null,
        );
        const box = content.getBoundingClientRect();
        for (const button of buttons) {
          const rect = button.getBoundingClientRect();
          if (rect.height < least - 0.5 || rect.width < 43.5)
            faults.push(
              `${at}"${button.textContent?.trim()}" ${Math.round(rect.width)} x ${Math.round(rect.height)}`,
            );
          if (
            rect.left < box.left - 1 ||
            rect.right > box.right + 1 ||
            rect.top < box.top - 1 ||
            rect.bottom > box.bottom + 1
          )
            faults.push(`${at}"${button.textContent?.trim()}" cut by the box`);
          const middle = document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          );
          if (middle !== button && !button.contains(middle))
            faults.push(`${at}"${button.textContent?.trim()}" covered at its middle`);
        }
        for (let i = 0; i < buttons.length; i++)
          for (let j = i + 1; j < buttons.length; j++) {
            const a = buttons[i] as HTMLElement;
            const b = buttons[j] as HTMLElement;
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            const dx = Math.max(rb.left - ra.right, ra.left - rb.right);
            const dy = Math.max(rb.top - ra.bottom, ra.top - rb.bottom);
            const closer =
              (narrow && kind === 'passage-events') ||
              (w > h &&
                (a.classList.contains('viet1-build-card') ||
                  b.classList.contains('viet1-build-card')));
            const apart = closer ? 6 : 8;
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
            else if (Math.max(dx, dy) < apart - 0.5)
              faults.push(
                `${at}"${a.textContent?.trim()}" and "${b.textContent?.trim()}" ${Math.max(dx, dy).toFixed(1)} px apart`,
              );
          }
        const letters = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
        for (let node = letters.nextNode(); node; node = letters.nextNode()) {
          const own = node.parentElement as HTMLElement;
          const text = node.textContent?.trim();
          if (!text || own.offsetParent === null || own.closest('svg, .kit-match__pair-no'))
            continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const line of range.getClientRects()) {
            const air = Math.max(0, (line.height - sizeOf(own)) / 2);
            const top = line.top + air;
            const bottom = line.bottom - air;
            for (const button of buttons) {
              const rect = button.getBoundingClientRect();
              if (button.contains(own)) {
                if (
                  line.left < rect.left - 1 ||
                  line.right > rect.right + 1 ||
                  top < rect.top - 1 ||
                  bottom > rect.bottom + 1
                )
                  faults.push(`${at}"${text}" leaves its button`);
              } else if (
                Math.min(line.right, rect.right) - Math.max(line.left, rect.left) > 1 &&
                Math.min(bottom, rect.bottom) - Math.max(top, rect.top) > 1
              )
                faults.push(`${at}"${text}" lies over a button`);
            }
          }
        }
        const word = content.querySelector('.viet1-word-line') as HTMLElement | null;
        const passage = kind.startsWith('passage-') || kind === 'find-in-passage';
        if (passage && word?.textContent?.trim()) {
          const leastText = tight && kind === 'passage-events' ? 17 : textSize;
          if (sizeOf(word) < leastText - 0.5)
            faults.push(`${at}passage ${sizeOf(word)}px under ${leastText}`);
          const style = getComputedStyle(word);
          const leastHeight = (tight || narrow) && kind === 'passage-events' ? 1.29 : 1.34;
          if (Number.parseFloat(style.lineHeight) / sizeOf(word) < leastHeight)
            faults.push(`${at}passage line height ${style.lineHeight}`);
          if (style.textAlign !== 'left' && style.textAlign !== 'start')
            faults.push(`${at}passage aligned ${style.textAlign}`);
          const most = tablet ? 5 : 6;
          if (linesOf(word) > most) faults.push(`${at}passage ${linesOf(word)} lines`);
        }
        if (kind === 'passage-true-false') {
          const statement = content.querySelector('.kit-step__statement') as HTMLElement | null;
          if (statement) {
            if (sizeOf(statement) < textSize - 0.5)
              faults.push(`${at}statement ${sizeOf(statement)}px under ${textSize}`);
            if (linesOf(statement) > 2) faults.push(`${at}statement ${linesOf(statement)} lines`);
          }
        }
        if (kind === 'match-halves' || kind === 'match-job') {
          const leastMatch = tablet ? 26 : w > h ? 18 : 20;
          const lefts = all('.kit-match__left', content);
          const rights = all('.kit-match__right', content);
          for (const side of [...lefts, ...rights])
            if (sizeOf(side) < leastMatch - 0.5)
              faults.push(`${at}match side ${sizeOf(side)}px under ${leastMatch}`);
          if (lefts[0] && rights[0]) {
            const lw = lefts[0].getBoundingClientRect().width;
            const rw = rights[0].getBoundingClientRect().width;
            if (Math.abs(lw - rw) > 2) faults.push(`${at}match columns ${lw} and ${rw}`);
          }
        }
        for (const prompt of all('.kit-step__prompt', content)) {
          if (prompt.offsetParent === null || !prompt.textContent?.trim()) continue;
          const leastPrompt = tablet ? 22 : 17;
          if (sizeOf(prompt) < leastPrompt - 0.5)
            faults.push(`${at}prompt ${sizeOf(prompt)}px under ${leastPrompt}`);
          if (Number.parseInt(getComputedStyle(prompt).fontWeight, 10) < 700)
            faults.push(`${at}prompt not bold`);
        }
        if (kind === 'passage-events')
          for (const tile of all('.kit-order__tile', content)) {
            const leastEvent = tablet ? 24 : tight ? 17 : 18;
            if (sizeOf(tile) < leastEvent - 0.5)
              faults.push(`${at}event card ${sizeOf(tile)}px under ${leastEvent}`);
            if (linesOf(tile) > 2)
              faults.push(`${at}event card "${tile.textContent?.trim()}" ${linesOf(tile)} lines`);
          }
        // The number of a pair stands beside the words, never on a letter.
        for (const mark of all('.kit-match__pair-no', content)) {
          const own = mark.closest('button') as HTMLElement;
          const at2 = mark.getBoundingClientRect();
          const walk = document.createTreeWalker(own, NodeFilter.SHOW_TEXT);
          for (let node = walk.nextNode(); node; node = walk.nextNode()) {
            if (mark.contains(node) || !node.textContent?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const line of range.getClientRects())
              if (
                Math.min(line.right, at2.right) - Math.max(line.left, at2.left) > 1 &&
                Math.min(line.bottom, at2.bottom) - Math.max(line.top, at2.top) > 1
              )
                faults.push(`${at}pair number on "${node.textContent.trim()}"`);
          }
        }
        if (['picture-sentence', 'right-deed', 'passage-idea', 'passage-ending'].includes(kind)) {
          const choices = all('.kit-choices button', content).filter(
            (button) => button.offsetParent !== null,
          );
          const tops = choices.map((button) => Math.round(button.getBoundingClientRect().top));
          if (new Set(tops).size !== tops.length) faults.push(`${at}sentence buttons share a row`);
          for (const button of choices) {
            if (sizeOf(button) < (tablet ? 24 : 18) - 0.5)
              faults.push(`${at}sentence button ${sizeOf(button)}px`);
            if (linesOf(button) > 2) faults.push(`${at}sentence button ${linesOf(button)} lines`);
          }
        }
      };
      type Step = NonNullable<
        ReturnType<NonNullable<Window['__game']>['openPracticeItem']>
      >['steps'][number];
      const answer = (row: HTMLElement, step: Step, right: boolean): void => {
        if (step.kind === 'verdict') {
          all(`[data-verdict="${step.answer === right}"]`, row)[0]?.click();
        } else if (step.kind === 'choice') {
          const named = (button: HTMLElement) =>
            button.textContent?.trim() === step.label.trim() ||
            button.getAttribute('aria-label')?.trim() === step.label.trim();
          all('.kit-choices button', row)
            .find((button) => named(button) === right)
            ?.click();
        } else if (step.kind === 'multi') {
          const picks = all('[data-choice]', row).filter(
            (button) => step.ids.includes(button.dataset.choice ?? '') === right,
          );
          for (const pick of right ? picks : picks.slice(0, 1)) pick.click();
          all('.kit-multi__done', row)[0]?.click();
        } else if (step.kind === 'match') {
          for (const tied of all('.kit-match__left.paired', row)) tied.click();
          const partners = all('.kit-match__right', row);
          for (const [i, tile] of all('.kit-match__left', row).entries()) {
            tile.click();
            partners[step.pairs[right ? i : (i + 1) % step.pairs.length] as number]?.click();
          }
          all('.kit-match__done', row)[0]?.click();
        } else if (step.kind === 'order') {
          const build = all('.viet1-build-card', row);
          if (build.length) {
            const wanted = step.answer.map((at) => step.tiles[at] as string);
            const other = step.tiles.find(
              (tile, at) => at >= step.tiles.length - 3 && tile !== wanted[2],
            ) as string;
            for (const text of right ? wanted : [wanted[0], wanted[1], other])
              all('button', row)
                .find((button) => button.textContent?.trim() === text)
                ?.click();
            all('.viet1-build-check', row)[0]?.click();
          } else {
            for (const tile of all('.kit-order__slots .kit-order__tile', row)) tile.click();
            for (const at of right ? step.answer : [...step.answer].reverse())
              all(`.kit-order__bank .kit-order__tile[data-tile="${at}"]`, row)[0]?.click();
            all('.kit-order__done', row)[0]?.click();
          }
        }
      };
      for (const [skill, seed, tier] of questions) {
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
        for (const [i, step] of opened.steps.entries()) {
          answer(rows()[i] as HTMLElement, step, false);
          await settle();
          const feedback = document.querySelector('#dialog-content .feedback');
          if (!done(i) && !feedback?.textContent?.trim())
            faults.push(`${at}step ${i} wrong answer left no mark`);
          look(`${at}wrong ${i}: `);
          if (!done(i)) answer(rows()[i] as HTMLElement, step, true);
          await settle();
          if (!done(i)) faults.push(`${at}step ${i} never finished`);
          look(`${at}done ${i}: `);
        }
      }
      return faults;
    },
    { w: width, h: height, questions },
  );
}

// One page plays all five groups of a size: the game opens 16 times, not 110. The English
// box differs in its commands only, so the sizes where these are tightest are enough.
const ENGLISH_SIZES = [SIZES[0], SIZES[2], SIZES[5], SIZES[9], SIZES[10]] as const;
for (const language of ['vi', 'en'] as const)
  for (const [width, height] of language === 'vi' ? SIZES : ENGLISH_SIZES)
    test(`vietnamese text practice box fits ${language} ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, language);
      for (const [group, questions] of GROUPS.entries())
        expect
          .soft(await measure(page, width, height, questions), `group ${group + 1}`)
          .toEqual([]);
    });
