// A Vietnamese question in the practice box, the widest real question of each
// kind of stages 1-8, opened one by one in the box itself:
// just asked, with three hints open, answered wrong, and done, in both
// languages with a voice for each. No scroll, no button covered, cut or
// overlapping, buttons apart, the word to read large on its own line, and
// letters inside their own button and over no other one.
// Every state is proved reached before it is measured.
import { type Page, test } from '@playwright/test';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { type VietItem, vietItemForStage } from '../../src/viet1/viet-generators';
import { renderVietPrompt } from '../../src/viet1/viet-strings';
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
  [748, 670],
  [1133, 637],
  [667, 331],
  [740, 360],
  [844, 390],
  [412, 839],
  [360, 640],
] as const;

// skill, seed, tier: the widest question of each kind of stages 1-4.
const QUESTIONS: readonly [string, number, number][] = [
  ['viet1-stage4', 79, 1],
  ['viet1-stage2', 45, 1],
  ['viet1-stage1', 1, 2],
  ['viet1-stage2', 154, 2],
  ['viet1-stage2', 7, 2],
  ['viet1-stage2', 10, 3],
  ['viet1-stage3', 309, 3],
  ['viet1-stage2', 205, 3],
  ['viet1-stage2', 4, 1],
  ['viet1-stage2', 22, 1],
  ['viet1-stage2', 373, 2],
  ['viet1-stage3', 109, 2],
  ['viet1-stage4', 1, 1],
  ['viet1-stage4', 2, 2],
];

// The wider ones of stages 5-8. In English only the short command above them differs: once is enough.
const LATER_QUESTIONS: readonly [string, number, number][] = [
  ['viet1-stage8', 178, 1],
  ['viet1-stage8', 609, 1],
  ['viet1-stage8', 245, 3],
  ['viet1-stage8', 18, 2],
  ['viet1-stage7', 61, 2],
  ['viet1-stage7', 1, 3],
  ['viet1-stage5', 398, 1],
  ['viet1-stage6', 7, 1],
  ['viet1-stage6', 177, 3],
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
      const look = (at: string) => {
        const content = document.querySelector('#dialog-content') as HTMLElement;
        if (content.scrollHeight > content.clientHeight + 1)
          faults.push(`${at}scrolls ${content.scrollHeight - content.clientHeight} px`);
        const sizeOf = (el: Element | null): number =>
          el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
        const speaker = content.querySelector('.kit-question-speaker') as HTMLElement | null;
        if (!speaker || speaker.offsetParent === null) faults.push(`${at}no speaker in sight`);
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
            const apart =
              w > h &&
              (a.classList.contains('viet1-build-card') || b.classList.contains('viet1-build-card'))
                ? 6
                : 8;
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            const dx = Math.max(rb.left - ra.right, ra.left - rb.right);
            const dy = Math.max(rb.top - ra.bottom, ra.top - rb.bottom);
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
            else if (Math.max(dx, dy) < apart - 0.5 && dx > -apart && dy > -apart)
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
            // A line is taller than its letters: only the letters count.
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
        // A sentence with a picture stands under the picture, outside the card
        // that carries the mark, and is still a sentence to read.
        const sentence =
          word?.closest('[data-sentence]') != null ||
          content.querySelector('[data-sentence]') != null;
        if (word) {
          const least = sentence ? (tablet ? 28 : w > h ? 18 : 20) : tablet ? 40 : 30;
          if (sizeOf(word) < least - 0.5)
            faults.push(`${at}${sentence ? 'sentence' : 'word'} to read ${sizeOf(word)}px`);
          // A sentence stands at its own size, not at the size of a word.
          if (sentence && sizeOf(word) > (tablet ? 32 : 22) + 0.5)
            faults.push(`${at}sentence to read at word size ${sizeOf(word)}px`);
          const line = Number.parseFloat(getComputedStyle(word).lineHeight);
          if (word.getBoundingClientRect().height > line * (sentence ? 2.5 : 1.5))
            faults.push(`${at}${sentence ? 'sentence' : 'word'} to read wraps too far`);
          if (sentence) {
            const command = sizeOf(content.querySelector('.kit-question-line > span'));
            const onButtons = Math.max(
              0,
              ...all('.kit-choices button, .kit-match__left', content)
                .filter((button) => !button.querySelector('svg'))
                .map(sizeOf),
            );
            if (sizeOf(word) < Math.max(command, onButtons) - 0.5)
              faults.push(
                `${at}sentence ${sizeOf(word)}px under command ${command}px or buttons ${onButtons}px`,
              );
          }
          // The letters to read stand whole inside the box and touch no other line.
          const range = document.createRange();
          range.selectNodeContents(word);
          for (const line of range.getClientRects()) {
            if (line.left < box.left - 1 || line.right > box.right + 1)
              faults.push(`${at}letters to read leave the box`);
            for (const other of all('.daily-hint-area, .feedback')) {
              if (other.offsetParent === null || !other.textContent?.trim()) continue;
              const rect = other.getBoundingClientRect();
              if (
                Math.min(line.right, rect.right) - Math.max(line.left, rect.left) > 1 &&
                Math.min(line.bottom, rect.bottom) - Math.max(line.top, rect.top) > 1
              )
                faults.push(`${at}letters to read touch another line`);
            }
          }
        }
        // The pair number in the corner of a matching button lies over no letters
        // of the sentence on the left; on the right it badges the picture's corner.
        for (const no of all('.kit-match__left .kit-match__pair-no', content)) {
          const number = no.getBoundingClientRect();
          const button = no.closest('button');
          if (!button || number.width === 0) continue;
          const letters = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
          for (let node = letters.nextNode(); node; node = letters.nextNode()) {
            if (node.parentElement?.closest('.kit-match__pair-no')) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const line of range.getClientRects())
              if (
                Math.min(line.right, number.right) - Math.max(line.left, number.left) > 1 &&
                Math.min(line.bottom, number.bottom) - Math.max(line.top, number.top) > 1
              )
                faults.push(`${at}pair number lies over the letters`);
          }
        }
        // Four sentence cards to order stand in one row on the lowest window held
        // sideways, where a wrapped fourth card would make the box scroll.
        if (w > h && h < 360) {
          const tiles = all('.kit-order__bank .kit-order__tile', content).filter(
            (tile) => tile.offsetParent !== null,
          );
          const tops = tiles.map((tile) => tile.getBoundingClientRect().top);
          if (tiles.length === 4 && Math.max(...tops) - Math.min(...tops) > 4)
            faults.push(`${at}order cards not in one row`);
        }
        for (const button of all('.kit-choices button, .kit-match__left', content)) {
          if (button.querySelector('svg')) continue;
          const least =
            button.classList.contains('kit-match__left') &&
            button.closest('[data-sentence]') != null
              ? tablet
                ? 26
                : 18
              : tablet
                ? 28
                : 22;
          if (sizeOf(button) < least - 0.5) faults.push(`${at}word button ${sizeOf(button)}px`);
        }
        for (const card of all('.kit-match__right', content))
          if (sizeOf(card) < (tablet ? 56 : 40) - 0.5)
            faults.push(`${at}picture card ${sizeOf(card)}px`);
      };
      type Step = NonNullable<
        ReturnType<NonNullable<Window['__game']>['openPracticeItem']>
      >['steps'][number];
      const answer = (row: HTMLElement, step: Step, right: boolean): void => {
        const press = (text: string) =>
          all('button', row)
            .find((button) => button.textContent?.trim() === text)
            ?.click();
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
            // Wrong still fills every row, so the check button can be pressed:
            // the last row takes a card that is not the wanted one.
            const other = step.tiles.find(
              (tile, at) => at >= step.tiles.length - 3 && tile !== wanted[2],
            ) as string;
            for (const text of right ? wanted : [wanted[0], wanted[1], other])
              press(text as string);
            all('.viet1-build-check', row)[0]?.click();
          } else {
            // Cards of an earlier try go back first; wrong is the right order turned round.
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
        const step = opened.steps[0] as Step;
        answer(rows()[0] as HTMLElement, step, false);
        await settle();
        const feedback = document.querySelector('#dialog-content .feedback');
        if (!done(0) && !feedback?.textContent?.trim())
          faults.push(`${at}wrong answer left no mark`);
        look(`${at}wrong: `);
        if (!done(0)) answer(rows()[0] as HTMLElement, step, true);
        await settle();
        if (!done(0)) faults.push(`${at}never finished`);
        look(`${at}done: `);
      }
      return faults;
    },
    { w: width, h: height, questions },
  );
}

for (const language of ['vi', 'en'] as const)
  for (const [width, height] of SIZES)
    test(`vietnamese practice box fits ${language} ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, language);
      const questions = language === 'vi' ? [...QUESTIONS, ...LATER_QUESTIONS] : QUESTIONS;
      const faults = await measure(page, width, height, questions);
      expect(faults, `${language} ${width}x${height}`).toEqual([]);
    });

/** The widest real question of each sentence kind of stages 9-12, found among the ones
 * the game deals, so the cases follow the tables as they change. Order needs three:
 * the widest whole sentence, the longest single card, and the four cards most uneven. */
const SENTENCE_KINDS = [
  'match-sentence',
  'fill-word',
  'fix-sentence',
  'listen-sentence',
  'sentence-picture',
] as const;
const sentenceCache = new Map<string, [string, number, number][]>();
function sentenceQuestions(language: 'vi' | 'en'): [string, number, number][] {
  const cached = sentenceCache.get(language);
  if (cached) return cached;
  setLanguage(language);
  const widest = new Map<string, { letters: number; question: [string, number, number] }>();
  const keep = (key: string, letters: number, question: [string, number, number]) => {
    if (letters > (widest.get(key)?.letters ?? -1)) widest.set(key, { letters, question });
  };
  for (const stage of [9, 10, 11, 12])
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 800; seed++) {
        const item: VietItem = vietItemForStage(stage, mulberry32(seed), tier, {
          voice: language === 'vi',
        });
        const step = item.steps[0] as VietItem['steps'][number];
        const question: [string, number, number] = [`viet1-stage${stage}`, seed, tier];
        if ((SENTENCE_KINDS as readonly string[]).includes(item.kind)) {
          const labels =
            step.kind === 'choice'
              ? step.options.filter((option) => !option.drawing).map((option) => option.label)
              : step.kind === 'match'
                ? step.left
                : [];
          keep(item.kind, [item.story, ...labels].map(renderVietPrompt).join('').length, question);
          // The widest sentence that also stands with a picture, under the picture.
          if (item.kind === 'fix-sentence' && item.scene)
            keep('fix-sentence-picture', renderVietPrompt(item.story).length, question);
        } else if (item.kind === 'order' && step.kind === 'order') {
          const cards = step.tiles.map(renderVietPrompt);
          keep('order-whole', cards.join(' ').length, question);
          keep('order-card', Math.max(...cards.map((card) => card.length)), question);
          if (cards.length === 4) {
            keep('order-four', cards.join(' ').length, question);
            keep(
              'order-uneven',
              Math.max(...cards.map((c) => c.length)) - Math.min(...cards.map((c) => c.length)),
              question,
            );
          }
        }
      }
  setLanguage('vi');
  const wanted = [
    ...SENTENCE_KINDS.filter((kind) => language === 'vi' || kind !== 'listen-sentence'),
    'fix-sentence-picture',
    'order-whole',
    'order-card',
    'order-four',
    'order-uneven',
  ];
  expect([...widest.keys()].sort()).toEqual([...wanted].sort());
  const questions = wanted.map((key) => widest.get(key)?.question as [string, number, number]);
  sentenceCache.set(language, questions);
  return questions;
}

const PHONE_SIZES = SIZES.filter(([width, height]) => !(width > 700 && height > 559));
for (const [width, height] of SIZES)
  test(`vietnamese practice box sentences vi ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, 'vi');
    const faults = await measure(page, width, height, sentenceQuestions('vi'));
    expect(faults, `vi sentences ${width}x${height}`).toEqual([]);
  });
for (const [width, height] of [[1194, 834], ...PHONE_SIZES] as const)
  test(`vietnamese practice box sentences en ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, 'en');
    const faults = await measure(page, width, height, sentenceQuestions('en'));
    expect(faults, `en sentences ${width}x${height}`).toEqual([]);
  });
