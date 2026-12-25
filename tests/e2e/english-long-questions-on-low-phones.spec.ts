// The questions that ask for the most room, a text of three lines with its question and up to four
// sentences to put in order, on phones held sideways, most of them under Safari's bars. One
// question of every workbook stage that asks these kinds, as asked, after a wrong try and solved,
// must fit its panel without scrolling, and no answer may break a word. (Of 51 readings 45 once ran
// out of a 667x331 screen, with their question, while a test that looked at one short reading
// passed.)
import { type Page, test } from '@playwright/test';
import { enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  [640, 360],
  [667, 331],
  [693, 320],
  [740, 360],
  [800, 360],
  [812, 325],
  [844, 340],
  [874, 352],
] as const;

const KINDS = [
  { kind: 'read-and-answer', skillId: 'en-look-read-answer', from: 2, to: 18 },
  { kind: 'number-pictures', skillId: 'en-lwb-picture-order', from: 6, to: 18 },
] as const;

interface Asked {
  kind: (typeof KINDS)[number]['kind'];
  skillId: (typeof KINDS)[number]['skillId'];
  stage: number;
}

/** Plays one question in the level's panel; what does not fit, in words. */
async function faultsOf(page: Page, asked: Asked): Promise<string[]> {
  return page.evaluate(async ({ kind, skillId, stage }) => {
    const faults: string[] = [];
    const soon = () => new Promise((resolve) => setTimeout(resolve, 5));
    const until = async (what: string, done: () => boolean) => {
      for (let i = 0; i < 400; i++) {
        if (done()) return;
        await soon();
      }
      throw new Error(`stage ${stage} ${kind}: ${what} never came`);
    };
    for (const last of document.querySelectorAll('#english-test-run')) last.remove();
    window.__game?.island.startWorkbookScript([{ skillId, kind }], 3, stage);
    const shown = () => document.querySelector('#english-test-run .english-widget');
    await until('the question', () => shown() !== null);
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const layer = document.querySelector('.level-layer') as HTMLElement;
    for (const other of layer.querySelectorAll('.look-panel')) if (other !== panel) other.remove();
    panel.className = 'look-panel glass english-panel--asking';
    panel.style.cssText = 'z-index: 10000';
    layer.appendChild(panel);

    const item = panel.querySelector('.english-run__item') as HTMLElement;
    const next = panel.querySelector('.english-next') as HTMLElement;
    const measure = (state: string) => {
      const over = item.scrollHeight - item.clientHeight;
      if (over > 1) faults.push(`${kind} stage ${stage} ${state}: ${over}px too high`);
      for (const answer of panel.querySelectorAll('.english-choice')) {
        const walker = document.createTreeWalker(answer, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode())
          for (const word of (text.textContent ?? '').matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(text, word.index);
            range.setEnd(text, word.index + word[0].length);
            if (range.getClientRects().length > 1)
              faults.push(`${kind} stage ${stage} ${state}: "${word[0]}" is broken`);
          }
      }
    };
    measure('asked');

    const answer = window.__game?.island.currentAnswer();
    const remark = panel.querySelector('.english-feedback') as HTMLElement;
    if (answer?.kind === 'read-and-answer') {
      const choices = panel.querySelectorAll<HTMLButtonElement>('.english-choice');
      choices[answer.index === 0 ? 1 : 0]?.click();
      await until('the remark', () => remark.textContent !== '');
      measure('after a wrong try');
      choices[answer.index]?.click();
    } else if (answer?.kind === 'number-pictures') {
      const picture = (i: number) =>
        panel.querySelector(`.english-np-picture[data-picture-index="${i}"]`) as HTMLButtonElement;
      const check = panel.querySelector('.english-np-check') as HTMLButtonElement;
      const order = [...answer.order];
      for (const i of [...order].reverse()) picture(i).click();
      check.click();
      await until('the remark', () => remark.textContent !== '');
      measure('after a wrong try');
      for (const i of order) if (picture(i).matches('.numbered')) picture(i).click();
      for (const i of order) picture(i).click();
      check.click();
    } else throw new Error(`stage ${stage}: another kind was asked`);
    await until('the next button', () => !next.hidden);
    measure('solved');
    return faults;
  }, asked);
}

for (const lang of ['vi', 'en'] as const) {
  test(`long questions fit a low phone held sideways, ${lang}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'phone frames, once');
    await pinDraws(page);
    if (lang === 'en')
      await page.addInitScript(() =>
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
      );
    await enterLookLevel(page, presser(info), 16);
    const faults: string[] = [];
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      for (const { kind, skillId, from, to } of KINDS)
        for (let stage = from; stage <= to; stage++)
          for (const fault of await faultsOf(page, { kind, skillId, stage }))
            faults.push(`${width}x${height} ${fault}`);
    }
    expect(faults).toEqual([]);
  });
}
