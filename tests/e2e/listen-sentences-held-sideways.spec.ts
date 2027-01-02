// "Listen, then choose the sentence" on a phone held sideways, 640-1000 px
// wide and 360-520 px high: the Listen button stands beside the instruction
// instead of on a row of its own, so nothing scrolls while asking, after a
// wrong try, once the answer is told or solved, the meanings stay inside the
// panel, and the sentence buttons keep one height (at least 44 px) throughout.
import { type Page, test } from '@playwright/test';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

const FRAMES: Array<[number, number, [number, number, number]]> = [
  [640, 360, [0, 0, 0]],
  [667, 375, [0, 0, 0]],
  [700, 375, [0, 0, 0]],
  [736, 414, [0, 0, 0]],
  [740, 360, [0, 0, 0]],
  [780, 360, [0, 0, 0]],
  [800, 360, [0, 0, 0]],
  [844, 390, [47, 47, 21]],
  [932, 430, [59, 59, 21]],
  [1000, 520, [0, 0, 0]],
];
const KIND = 'listen-choose-sentence' as const;
interface Case {
  slot: { skillId: 'en-look-listen-sentence' | 'en-listen-sentence'; kind: typeof KIND };
  stage: number;
  /** Asked from the book itself, not from the workbook. */
  book?: 'cec' | 'look';
}
// Stages whose sentences can always be asked with two wrong ones beside them.
const CASES: Case[] = [
  ...[4, 7, 11].map((stage) => ({
    slot: { skillId: 'en-look-listen-sentence' as const, kind: KIND },
    stage,
  })),
  ...[10, 13, 16, 18].map((stage) => ({
    slot: { skillId: 'en-listen-sentence' as const, kind: KIND },
    stage,
  })),
  // The longest sentences and meanings of the two books: the first to scroll when a rule is missing.
  { slot: { skillId: 'en-listen-sentence', kind: KIND }, stage: 28, book: 'cec' },
  { slot: { skillId: 'en-look-listen-sentence', kind: KIND }, stage: 39, book: 'look' },
];

/** Asks a question of a book in the level's panel, as `askInLevelPanel` does for the workbook. */
async function askFromBook(page: Page, { slot, stage, book }: Case): Promise<void> {
  await page.evaluate(
    ([asked, bookIn, st]) => {
      window.__game?.island.startScript(bookIn ?? 'cec', [asked], 1, st);
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('level layer or test run missing');
      for (const panel of layer.querySelectorAll('.look-panel')) if (panel !== el) panel.remove();
      el.className = 'look-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    },
    [slot, book, stage] as const,
  );
}

type Reading = { problems: string[]; heights: number[] };

async function read(page: Page, label: string, solved: boolean): Promise<Reading> {
  return page.evaluate(
    ({ labelIn, solvedIn }) => {
      const problems: string[] = [];
      const panel = document.getElementById('english-test-run') as HTMLElement;
      const run = panel.querySelector('.english-run') as HTMLElement;
      const item = run.querySelector('.english-run__item') as HTMLElement;
      const widget = item.querySelector(
        '.english-widget[data-kind="listen-choose-sentence"]',
      ) as HTMLElement;
      if (!widget)
        return { problems: [`${labelIn} no listen-choose-sentence widget`], heights: [] };
      const over = Math.max(
        item.scrollHeight - item.clientHeight,
        run.scrollHeight - run.clientHeight,
        panel.scrollHeight - panel.clientHeight,
      );
      if (over > 1) problems.push(`${labelIn} scrolls ${over}px`);
      const cue = widget.querySelector('.english-cue')?.getBoundingClientRect();
      const listen = widget.querySelector('.english-listen')?.getBoundingClientRect();
      if (!cue || !listen || cue.height === 0 || listen.height === 0)
        problems.push(`${labelIn} instruction or Listen button missing`);
      else if (cue.bottom <= listen.top + 1 || listen.bottom <= cue.top + 1)
        problems.push(
          `${labelIn} instruction not beside Listen (cue ${Math.round(cue.top)}-${Math.round(cue.bottom)}, listen ${Math.round(listen.top)}-${Math.round(listen.bottom)})`,
        );
      const heights = [...widget.querySelectorAll('.english-choice')].map(
        (b) => b.getBoundingClientRect().height,
      );
      for (const h of heights)
        if (h < 43.5) problems.push(`${labelIn} sentence button ${Math.round(h)}px high`);
      if (solvedIn) {
        const gloss = widget.querySelector('.english-gloss');
        const box = gloss?.getBoundingClientRect();
        const frame = panel.getBoundingClientRect();
        if (!box || box.height === 0) problems.push(`${labelIn} meanings missing once solved`);
        else if (box.top < frame.top - 0.5 || box.bottom > frame.bottom + 0.5)
          problems.push(
            `${labelIn} meanings outside the panel (${Math.round(box.top)}-${Math.round(box.bottom)} against ${Math.round(frame.top)}-${Math.round(frame.bottom)})`,
          );
      }
      return { problems, heights };
    },
    { labelIn: label, solvedIn: solved },
  );
}

/** Clicks the right sentence, or the wrong one that is `nth` in the row of wrong ones. */
async function clickChoice(page: Page, wrong: boolean, nth = 0): Promise<void> {
  await page.evaluate(
    ([wrongIn, nthIn]) => {
      // biome-ignore lint/suspicious/noExplicitAny: test probe reads the answer key
      const exp = window.__game?.island.currentAnswer() as any;
      const choices = [
        ...document.querySelectorAll<HTMLButtonElement>('#english-test-run .english-choice'),
      ];
      const others = choices.filter((_, i) => i !== exp.index);
      (wrongIn ? others[nthIn % others.length] : choices[exp.index])?.click();
    },
    [wrong, nth] as const,
  );
}

for (const [width, height, [left, right, bottom]] of FRAMES)
  for (const lang of ['vi', 'en'])
    test(`listen sentences fit a phone held sideways, ${width}x${height} ${lang}`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'mobile-pixel', 'sideways phone frames set here');
      test.setTimeout(SLOW_TEST_MS);
      if (lang === 'en')
        await page.addInitScript(() =>
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
        );
      await pinDraws(page);
      await enterLookLevel(page, presser(info), 16);
      await page.setViewportSize({ width, height });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left, right, bottom } });
      const run = page.locator('#english-test-run');
      const problems: string[] = [];
      for (const c of CASES) {
        const label = `${c.book ?? 'workbook'} ${c.slot.skillId} stage ${c.stage}`;
        const ask = async () => {
          // A child who knows the kind already gets three sentences instead of two.
          await page.evaluate(
            (key) => window.__game?.seedFactStats({ [key]: { box: 3 } }),
            `sk:${c.slot.skillId}`,
          );
          if (c.book) await askFromBook(page, c);
          else await askInLevelPanel(page, [c.slot], c.stage);
          await expect(run.locator('.english-choice')).toHaveCount(3);
        };
        await ask();
        const asking = await read(page, `${label} asking`, false);
        await clickChoice(page, true);
        await expect(run.locator('.english-feedback')).not.toBeEmpty();
        const states = [asking, await read(page, `${label} wrong`, false)];
        // The third miss tells the answer. A sentence just pressed rests a moment before it counts.
        for (const miss of [1, 2]) {
          await page.waitForTimeout(450);
          await clickChoice(page, true, miss);
        }
        await expect(run.locator('.english-next')).toBeVisible();
        states.push(await read(page, `${label} told`, true));
        await ask();
        await clickChoice(page, false);
        await expect(run.locator('.english-next')).toBeVisible();
        states.push(await read(page, `${label} solved`, true));
        states.forEach((state, at) => {
          problems.push(...state.problems);
          state.heights.forEach((h, i) => {
            const before = asking.heights[i] ?? 0;
            if (Math.abs(h - before) > 2)
              problems.push(
                `${label} sentence button ${i} height ${Math.round(before)} asking, ${Math.round(h)} ${['', 'after a miss', 'told', 'solved'][at]}`,
              );
          });
        });
      }
      expect(problems).toEqual([]);
    });
