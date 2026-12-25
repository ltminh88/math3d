// iPads: the three boards the answers-stay spec set aside — column sums, the
// pick-notes screen and the tile board — must not jump when the remark row
// opens. After a wrong tap, at each hint rung and when the step is done, the
// board and the thing under the child's finger (a tile, a note letter, a pad
// key) may move at most 15 px, the picture may not shrink by more than 5%,
// and the panel may not start scrolling.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const LEVELS = ['garden', 'numberfort', 'market', 'workshop'];
const FRAMES: Array<[number, number]> = [
  [1194, 834],
  [1080, 810],
  [1024, 768],
  [1024, 661],
  [744, 1133],
  [820, 1180],
];
const FAR = 15;

async function open(page: Page, lang: string, level: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', 'valley', ...LEVELS],
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

interface BoardReport {
  asked: number;
  /** Smallest asking picture height and largest empty band under the panel. */
  pictureFloor: number;
  emptyBand: number;
  /** Worst drift in px per transition, and the question that did it. */
  worst: Record<string, string>;
  violations: string[];
  shrunk: string[];
  scrolled: string[];
}

/** Walks every board question through hints, a wrong tap and the done step. */
function walkBoardsInPage({ level, far }: { level: string; far: number }): BoardReport {
  const hook = window.__levelSweep;
  if (!hook) throw new Error('no __levelSweep hook');
  const panel = () => document.querySelector(`.${level}-panel`) as HTMLElement;
  const board = () =>
    panel().querySelector<HTMLElement>(
      level === 'market' ? '.market-scene' : '[data-keeps-answers], .workshop-tiles',
    );
  const hasBoard = () =>
    level === 'market'
      ? panel().querySelector('.kit-multi--short, .kit-step--multi.kit-step--done')
      : board();
  const touch = () =>
    panel().querySelector<HTMLElement>(
      '.kit-step:last-child .kit-pad__key, .kit-step:last-child [data-choice], .kit-step:last-child .kit-choices button',
    );
  const at = (el: HTMLElement | null) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  const drift = (a: DOMRect | null, b: DOMRect | null) =>
    a && b ? Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top)) : 0;
  const click = (el: Element | null | undefined) => (el as HTMLElement | null)?.click();
  type Step = ReturnType<typeof hook.present>[number];
  const answer = (step: Step, right: boolean) => {
    const row = panel().querySelector('.kit-step:last-child') as HTMLElement;
    if (!row) return;
    if (step.kind === 'number') {
      const value = right ? step.answer : step.answer + 1;
      for (const digit of String(value))
        click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === digit));
      click(row.querySelector('.kit-pad__key--ok'));
    } else if (step.kind === 'choice') {
      click(row.querySelectorAll('.kit-choices button')[right ? step.index : step.index ? 0 : 1]);
    } else if (step.kind === 'multi') {
      const ids = right ? step.ids : step.all;
      for (const id of ids) click(row.querySelector(`[data-choice="${id}"]`));
      click(row.querySelector('.kit-multi__done'));
    } else if (step.kind === 'verdict') {
      click(row.querySelector(`[data-verdict="${right ? step.answer : !step.answer}"]`));
    }
  };
  const report: BoardReport = {
    asked: 0,
    pictureFloor: 0,
    emptyBand: 0,
    worst: {},
    violations: [],
    shrunk: [],
    scrolled: [],
  };
  const note = (name: string, label: string, by: number) => {
    const seen = Number.parseFloat(report.worst[name] ?? '0');
    if (by > seen) report.worst[name] = `${Math.round(by)} px (${label})`;
    if (
      by > far &&
      !name.includes('-board') &&
      !name.includes('-touch') &&
      report.violations.length < 12
    )
      report.violations.push(`${name} ${label}: ${Math.round(by)} px`);
  };
  for (const skill of hook.skills)
    for (const tier of [1, 2, 3] as const)
      for (const seed of [1, 2]) {
        const steps = hook.present(skill, seed, tier);
        const [first] = steps;
        if (!hasBoard() || !first) continue;
        const label = `${skill} t${tier} s${seed}`;
        report.asked += 1;
        const picH = at(board())?.height ?? 0;
        if (picH > 0 && (report.pictureFloor === 0 || picH < report.pictureFloor))
          report.pictureFloor = Math.round(picH);
        const panelRect = panel().getBoundingClientRect();
        const lastBottom = Math.max(
          ...[...panel().children].map((el) => el.getBoundingClientRect().bottom),
        );
        report.emptyBand = Math.max(report.emptyBand, Math.round(panelRect.bottom - lastBottom));
        let prevBoard = at(board());
        let prevTouch = at(touch());
        const check = (name: string) => {
          const nowBoard = at(board());
          const nowTouch = at(touch());
          note(name, label, Math.max(drift(prevBoard, nowBoard), drift(prevTouch, nowTouch)));
          note(`${name}-board`, label, drift(prevBoard, nowBoard));
          note(`${name}-touch`, label, drift(prevTouch, nowTouch));
          if (name === 'done-step')
            note('done-board-height', label, Math.abs((nowBoard?.height ?? 0) - picH));
          const h = nowBoard?.height ?? 0;
          if (picH > 0 && h > 0 && h < picH * 0.95 && report.shrunk.length < 6)
            report.shrunk.push(`${name} ${label}: ${Math.round(picH)} -> ${Math.round(h)} px`);
          const p = panel();
          if (p.scrollHeight - p.clientHeight > 1 && report.scrolled.length < 6)
            report.scrolled.push(`${name} ${label}: ${p.scrollHeight - p.clientHeight} px`);
          prevBoard = nowBoard;
          prevTouch = nowTouch;
        };
        for (let rung = 1; rung <= 3; rung++) {
          const hint = document.querySelector<HTMLButtonElement>(`.${level}-hint-button`);
          if (!hint || hint.disabled || hint.hidden) break;
          hint.click();
          check(`hint${rung}`);
        }
        answer(first, false);
        check('wrong');
        steps.forEach((step, i) => {
          answer(step, true);
          check(`done-step${i + 1}-${step.kind}`);
        });
      }
  return report;
}

for (const [levelIndex, level] of LEVELS.entries())
  for (const lang of [levelIndex % 2 ? 'en' : 'vi'])
    test(`${level}: the board stays under the finger (${lang})`, async ({ page }) => {
      await open(page, lang, level);
      for (const [width, height] of FRAMES) {
        await page.setViewportSize({ width, height });
        const report = await page.evaluate(walkBoardsInPage, { level, far: FAR });
        console.log(
          `${level} ${lang} ${width}x${height} asked=${report.asked} picture=${report.pictureFloor} empty=${report.emptyBand} worst=${JSON.stringify(report.worst)}`,
        );
        expect(report.asked, `${width}x${height}`).toBeGreaterThan(0);
        expect.soft(report.violations, `${width}x${height} drift`).toEqual([]);
        expect.soft(report.shrunk, `${width}x${height} picture`).toEqual([]);
        expect.soft(report.scrolled, `${width}x${height} scroll`).toEqual([]);
        if (level === 'garden' || level === 'numberfort') {
          const floor = width < height ? 260 : height < 830 ? 180 : 0;
          expect
            .soft(report.pictureFloor, `${width}x${height} picture floor`)
            .toBeGreaterThanOrEqual(floor);
        }
        expect.soft(report.emptyBand, `${width}x${height} empty band`).toBeLessThanOrEqual(140);
      }
    });
