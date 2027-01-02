// The plain cards of stages 2, 3, 4 and 8: no card scrolls and no words are covered, across the
// windows of the plan, at four moments of each card: asking, every hint open, a wrong answer
// with the hints open, and solved. The words tapped in their sentence and the cards sorted
// into groups of stage 2 are included.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { viet3ItemForStage } from '../../src/viet3/viet3-generators';
import type { Viet3Item } from '../../src/viet3/viet3-item';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';
import { openViet3 } from './viet3-open-the-subject';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const WINDOWS = [
  [1366, 1000],
  [1194, 810],
  [1024, 744],
  [834, 1170],
  [744, 1109],
  [704, 786],
  [844, 390],
  [740, 360],
  [640, 360],
  [412, 839],
  [412, 700],
  [375, 762],
  [375, 667],
  [360, 736],
  [360, 640],
] as const;

/** One of every kind a stage asks, at both steps, the longest of forty draws each. */
function longestOfEachKind(stage: number): Viet3Item[] {
  const byKind = new Map<string, Viet3Item>();
  for (const tier of [1, 2] as const)
    for (let seed = 1; seed <= 400; seed++) {
      const item = viet3ItemForStage(stage, mulberry32(seed * 31 + tier), tier);
      const held = byKind.get(item.kind);
      if (!held || JSON.stringify(item).length > JSON.stringify(held).length)
        byKind.set(item.kind, item);
    }
  return [...byKind.values()];
}

async function faultsOf(page: Page, items: readonly Viet3Item[]): Promise<string[]> {
  return page.evaluate(async (items) => {
    const world = window as unknown as {
      __viet3: {
        show(item: unknown): void;
        state(): {
          steps: (
            | { kind: 'choice'; index: number; count: number }
            | { kind: 'order'; answer: number[] }
            | { kind: 'multi'; ids: string[]; all: string[] }
            | { kind: 'match'; pairs: number[] }
          )[];
          hintRung: number;
        };
      };
    };
    const frame = () =>
      new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 0)));
    const faults: string[] = [];
    const click = (one: Element | null | undefined) => (one as HTMLElement | null)?.click();
    for (const item of items) {
      world.__viet3.show(item);
      await frame();
      const panel = document.querySelector('.viet1-panel') as HTMLElement;
      const card = panel.querySelector('.numberfort-card') as HTMLElement;
      const measure = (moment: string) => {
        const at = `${item.kind} ${moment}`;
        for (const [name, one] of [
          ['panel', panel],
          ['card', card],
        ] as const) {
          if (one.scrollHeight - one.clientHeight > 1)
            faults.push(`${at}: the ${name} scrolls ${one.scrollHeight - one.clientHeight} px`);
          if (one.scrollWidth - one.clientWidth > 1)
            faults.push(`${at}: the ${name} scrolls sideways`);
        }
        // The letters a child reads never go under the plan's floor: 18 px on a phone, 20 px
        // in a low wide window, 22 px in a tall one.
        const floor = innerWidth > 700 && innerHeight > 559 ? (innerHeight < 760 ? 20 : 22) : 18;
        for (const one of panel.querySelectorAll<HTMLElement>(
          '.kit-step-card__story, .viet1-word-line, .kit-choices button, .kit-order__tile',
        )) {
          if (one.getClientRects().length === 0 || !one.textContent?.trim()) continue;
          const size = Number.parseFloat(getComputedStyle(one).fontSize);
          if (size < floor - 0.01)
            faults.push(
              `${at}: "${one.textContent.trim().slice(0, 24)}" is ${size} px, under ${floor} px`,
            );
        }
        const parts = [
          ...panel.querySelectorAll<HTMLElement>(
            'button, .kit-step-card__story, .hint-area, .feedback',
          ),
        ].filter((one) => one.getClientRects().length > 0 && one.textContent?.trim());
        for (const one of parts) {
          const r = one.getBoundingClientRect();
          if (
            r.left < -0.5 ||
            r.top < -0.5 ||
            r.right > innerWidth + 0.5 ||
            r.bottom > innerHeight + 0.5
          )
            faults.push(`${at}: "${one.textContent?.trim().slice(0, 24)}" is out of the window`);
          const range = document.createRange();
          range.selectNodeContents(one);
          const ink = range.getBoundingClientRect();
          if (
            ink.left < r.left - 1 ||
            ink.right > r.right + 1 ||
            ink.top < r.top - 3 ||
            ink.bottom > r.bottom + 3
          )
            faults.push(`${at}: "${one.textContent?.trim().slice(0, 24)}" is wider than its box`);
        }
        const boxes = parts.map((one) => one.getBoundingClientRect());
        boxes.forEach((a, i) => {
          boxes.slice(i + 1).forEach((b, j) => {
            const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (wide > 1 && high > 1)
              faults.push(
                `${at}: "${parts[i]?.textContent?.trim().slice(0, 24)}" lies on "${parts[i + j + 1]?.textContent?.trim().slice(0, 24)}"`,
              );
          });
        });
      };
      // Sideways and low, three phrase answers keep one left edge, a line each; four stand two
      // to a row.
      const phraseLayout = () => {
        if (
          !(
            (innerWidth === 740 && innerHeight === 360) ||
            (innerWidth === 844 && innerHeight === 390)
          )
        )
          return;
        if (panel.querySelector('[data-answers]')?.getAttribute('data-answers') !== 'phrases')
          return;
        const buttons = [...card.querySelectorAll<HTMLElement>('.kit-choices button')];
        const boxes = buttons.map((one) => one.getBoundingClientRect());
        if (buttons.length === 3) {
          const left = boxes[0]?.left ?? 0;
          if (boxes.some((box) => Math.abs(box.left - left) > 1))
            faults.push(`${item.kind}: three phrase answers do not share a left edge`);
          for (const one of buttons) {
            const range = document.createRange();
            range.selectNodeContents(one);
            const tops = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
            if (tops.size > 1)
              faults.push(
                `${item.kind}: "${one.textContent?.trim().slice(0, 24)}" breaks in two lines`,
              );
          }
        }
        if (buttons.length === 4) {
          const rows = new Map<number, number>();
          for (const box of boxes) {
            const top = Math.round(box.top);
            rows.set(top, (rows.get(top) ?? 0) + 1);
          }
          if (rows.size !== 2 || [...rows.values()].some((count) => count !== 2))
            faults.push(`${item.kind}: four phrase answers do not stand two to a row`);
        }
      };
      const answer = (right: boolean) => {
        const step = world.__viet3.state().steps[0];
        const row = panel.querySelector('.kit-step:last-child') as HTMLElement;
        if (!step || !row) return;
        if (step.kind === 'choice') {
          const index = right ? step.index : step.index === 0 ? 1 : 0;
          click(row.querySelectorAll('.kit-choices button, .kit-in-text__word')[index]);
        } else if (step.kind === 'multi') {
          const words = row.querySelectorAll('.kit-in-text__word');
          const wanted = [...step.ids];
          const rightAt = step.all.flatMap((id, i) => {
            const at = wanted.indexOf(id);
            if (at < 0) return [];
            wanted.splice(at, 1);
            return [i];
          });
          // Xong waits for exactly two words, so a wrong try picks two wrong ones.
          const wrongAt = step.all.flatMap((_, i) => (rightAt.includes(i) ? [] : [i]));
          for (const i of right ? rightAt : wrongAt.slice(0, 2)) click(words[i]);
          click(row.querySelector('.kit-multi__done'));
        } else if (step.kind === 'match') {
          // An earlier wrong try leaves every group full: empty them all first.
          for (const placed of row.querySelectorAll('.kit-sort__place [data-left]')) click(placed);
          for (const [card, group] of step.pairs.entries()) {
            click(row.querySelector(`[data-left="${card}"]`));
            click(row.querySelector(`[data-right="${right ? group : (group + 1) % 3}"]`));
          }
          click(row.querySelector('.kit-match__done'));
        } else if (step.kind === 'order') {
          for (const tile of row.querySelectorAll('.kit-order__slot .kit-order__tile')) click(tile);
          const order = right ? step.answer : [...step.answer].reverse();
          for (const tile of order) click(row.querySelector(`[data-tile="${tile}"]`));
          click(row.querySelector('.kit-order__done'));
        }
      };
      measure('asking');
      phraseLayout();
      for (let rung = 0; rung < 4; rung++) {
        const hint = panel.querySelector<HTMLButtonElement>('.numberfort-hint-button');
        if (!hint || hint.disabled || hint.hidden || hint.getClientRects().length === 0) break;
        hint.click();
        await frame();
      }
      measure('hints open');
      answer(false);
      await frame();
      measure('wrong, hints open');
      // The place just tapped rests 400ms after a wrong answer.
      await new Promise((resolve) => setTimeout(resolve, 450));
      answer(true);
      await frame();
      const next = panel.querySelector<HTMLElement>('.numberfort-next');
      if (!next || next.getClientRects().length === 0)
        faults.push(`${item.kind} solved: no way on is shown`);
      measure('solved');
    }
    return faults;
  }, items);
}

// One test for half the windows: the whole list took over three minutes a stage.
const HALVES = [WINDOWS.slice(0, 8), WINDOWS.slice(8)] as const;

for (const stage of [2, 3, 4, 8])
  for (const [half, windows] of HALVES.entries())
    test(`stage ${stage} cards neither scroll nor cover their words, windows ${half + 1}`, async ({
      page,
    }, info) => {
      const press = presser(info);
      await openViet3(page, press, 'vi');
      // Seed a star on every stage before the one measured, so the list keeps running
      // when more stages are written; then go straight in.
      await page.evaluate(() => window.__game?.seedStageProgress('viet3', [1, 1, 1, 1, 1, 1, 1]));
      expect(await page.evaluate((n) => window.__game?.enterHomeLevel('viet3', n), stage)).toBe(
        'entered',
      );
      await expect(page.locator('.viet1-panel .kit-step').first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const items = longestOfEachKind(stage);
      expect(items.length).toBeGreaterThan(2);
      const faults: string[] = [];
      for (const [width, height] of windows) {
        await page.setViewportSize({ width, height });
        const found = await faultsOf(page, items);
        faults.push(...found.map((fault) => `${width}x${height}, ${fault}`));
      }
      expect(faults).toEqual([]);
    });
