// R1515 rehearsal: block 1 of grade-3 Vietnamese played as a child, by real taps.
// Only finds faults, fixes nothing. The test hook is read for the right answer only;
// it never answers and never jumps to a screen. Setup exception, recorded in the
// report: the "already has maths and English stars" player is seeded with maths /
// English stars and fact stats before the journey (never Vietnamese progress);
// every Vietnamese stage and daily question is then played by taps.
// Runs only with REHEARSAL=1 (one project); REHEARSAL_ONLY=a:1194x810:vi narrows it.
// Faults and notes land in results-<window>-<lang>.json beside this file, with
// screenshots in shots/. A fault is only reported after it repeats (see report).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Browser, type BrowserContext, type Locator, type Page, test } from '@playwright/test';
import { SKILL_CATALOG } from '../../../src/learning/skill-catalog';
import { expect, waitDialogSettled } from '../legacy-live-save-fixtures';
import { passParentPin } from '../save-code-pin-helper';
import { GRADE1_NAME, GRADE3_NAME, openAs } from '../two-profiles-stand-in';
import { solveMatchStep, solveSetClock } from '../lesson-walkthrough-helpers';

test.describe.configure({ timeout: 2_700_000 });
test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });

interface Frame {
  w: number;
  h: number;
  lang: 'vi' | 'en';
  safe?: boolean;
}
const FRAMES: Frame[] = [
  { w: 1194, h: 810, lang: 'vi' },
  { w: 834, h: 1170, lang: 'vi' },
  { w: 390, h: 797, lang: 'vi' },
  { w: 844, h: 390, lang: 'vi', safe: true },
  { w: 1194, h: 810, lang: 'en' },
  { w: 390, h: 797, lang: 'en' },
];
const only = process.env.REHEARSAL_ONLY ?? '';
const journeysWanted = only ? only.split(':')[0]?.split(',') : null;

interface Fault {
  journey: string;
  screen: string;
  kind: string;
  detail: string;
  shot?: string;
}
class Log {
  faults: Fault[] = [];
  notes: string[] = [];
  consoleErrors: string[] = [];
  constructor(readonly frame: Frame) {}
  note(text: string): void {
    this.notes.push(text);
    console.log(`[note] ${text}`);
  }
  fault(journey: string, screen: string, kind: string, detail: string, shot?: string): void {
    if (this.faults.some((f) => f.kind === kind && f.detail === detail && f.journey === journey))
      return;
    this.faults.push({ journey, screen, kind, detail, shot });
    console.log(`[fault] ${journey} ${screen} ${kind}: ${detail}`);
  }
  check(ok: boolean, journey: string, screen: string, kind: string, detail: string): void {
    if (!ok) this.fault(journey, screen, kind, detail);
  }
}

const HERE = join(process.cwd(), 'tests/e2e/zz-rehearsal');
const tag = (f: Frame) => `${f.w}x${f.h}-${f.lang}`;
let shotNo = 0;
async function shot(page: Page, frame: Frame, journey: string, name: string): Promise<string> {
  const file = `${tag(frame)}-${journey}-${String(++shotNo).padStart(2, '0')}-${name}.png`;
  await page.screenshot({ path: join(HERE, 'shots', file) }).catch(() => undefined);
  return file;
}

/** Every screen: scroll past 1px (reading pane excepted), covered words, short buttons. */
async function audit(page: Page, log: Log, journey: string, screen: string): Promise<void> {
  const floor = log.frame.w >= 700 && log.frame.h >= 700 ? 56 : 44;
  const found = await page
    .evaluate(
      ({ floor, safe }) => {
        const out: { kind: string; detail: string }[] = [];
        const vis = (el: Element): el is HTMLElement => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
        };
        const name = (el: Element) =>
          `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}.${[...el.classList].slice(0, 3).join('.')}`;
        // Only the topmost screen: a dialog over the home covers it on purpose.
        const pick = (sel: string) => {
          const el = document.querySelector(sel);
          return el && vis(el) ? (el as HTMLElement) : null;
        };
        const top =
          pick('#dialog[open]') ??
          pick('.viet3-panel, .viet1-panel') ??
          pick('#english-home') ??
          pick('#welcome');
        const roots = top ? [top] : [pick('#hud')].filter((el): el is HTMLElement => !!el);
        for (const root of roots) {
          for (const el of [root, ...root.querySelectorAll('*')]) {
            if (!vis(el) || el.closest('.viet3-text') || el.classList.contains('viet3-text'))
              continue;
            const overY = el.scrollHeight - el.clientHeight;
            const overX = el.scrollWidth - el.clientWidth;
            const style = getComputedStyle(el);
            // The stage page and a dialog body are pages a child scrolls on purpose.
            const pageScroll =
              el.id === 'english-home' || el.id === 'dialog-content' || el.id === 'dialog';
            if (!pageScroll && overY > 1 && style.overflowY === 'auto' || style.overflowY === 'scroll')
              out.push({ kind: 'scroll-y', detail: `${name(el)} over ${overY}px` });
            if (!pageScroll && overX > 1 && style.overflowX === 'auto' || style.overflowX === 'scroll')
              out.push({ kind: 'scroll-x', detail: `${name(el)} over ${overX}px` });
            if (el.tagName === 'BUTTON' && !el.classList.contains('switch')) {
              const r = el.getBoundingClientRect();
              if (r.height < floor - 0.5)
                out.push({
                  kind: 'short-button',
                  detail: `${name(el)} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.height)}px < ${floor}`,
                });
              if (safe && (r.left < 46.5 || r.right > innerWidth - 46.5 || r.bottom > innerHeight - 20.5))
                out.push({
                  kind: 'safe-area',
                  detail: `${name(el)} "${(el.textContent ?? '').trim().slice(0, 30)}" at ${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`,
                });
              const cx = r.left + r.width / 2;
              const cy = r.top + r.height / 2;
              if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight) {
                const hit = document.elementFromPoint(cx, cy);
                if (hit && hit !== el && !el.contains(hit) && !hit.contains(el))
                  out.push({
                    kind: 'covered',
                    detail: `${name(el)} "${(el.textContent ?? '').trim().slice(0, 30)}" covered by ${name(hit)}`,
                  });
              }
            }
          }
        }
        return out;
      },
      { floor, safe: !!log.frame.safe },
    )
    .catch(() => [] as { kind: string; detail: string }[]);
  for (const f of found) log.fault(journey, screen, f.kind, f.detail);
}

async function openFrame(
  browser: Browser,
  frame: Frame,
  log: Log,
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({
    locale: 'vi-VN',
    viewport: { width: frame.w, height: frame.h },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') log.consoleErrors.push(msg.text().slice(0, 300));
  });
  page.on('pageerror', (err) => log.consoleErrors.push(`pageerror: ${err.message}`.slice(0, 300)));
  await page.addInitScript((lang) => {
    if (!localStorage.getItem('math3d.settings'))
      localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, frame.lang);
  if (frame.safe) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: 47, right: 47, bottom: 21, top: 0 },
    });
  }
  return { context, page };
}

// A real touch at the button's centre; locator.tap()'s stability wait crawls under
// SwiftShader (~1 frame/s), a child's finger does not wait for it either.
async function tap(target: Locator): Promise<void> {
  await target.evaluate((el) => el.scrollIntoView({ block: 'center' })).catch(() => undefined);
  const box = await target.boundingBox();
  if (!box) return;
  await target.page().touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await target.page().waitForTimeout(120);
}
const card = (page: Page, stage: number) =>
  page.locator(`#english-home .english-home-card[data-stage="${stage}"]`);
const coins = (page: Page) =>
  page.evaluate(() => window.__game?.snapshot()?.wallet.coins ?? -1).catch(() => -1);

interface Viet3State {
  round: number;
  total: number;
  done: boolean;
  skillId: string | null;
  steps: { kind: string; index?: number; ids?: string[]; answer?: number[]; pairs?: number[] }[];
  stepIndex: number;
  answered: boolean;
  hintRung: number;
}
const viet3 = async (page: Page): Promise<Viet3State> => {
  await page.waitForFunction(() => '__viet3' in window, undefined, { timeout: 30_000 });
  return page.evaluate(() => window.__viet3?.state() as Viet3State);
};

async function answerStep(page: Page, wrong = false): Promise<void> {
  const state = await viet3(page);
  const step = state.steps[state.stepIndex];
  if (!step) throw new Error('no step');
  const row = page.locator('.kit-step:not(.kit-step--done)').last();
  if (step.kind === 'choice') {
    const buttons = row.locator('.kit-choices button');
    const count = await buttons.count();
    const at = wrong ? ((step.index ?? 0) + 1) % count : (step.index ?? 0);
    await tap(buttons.nth(at));
  } else if (step.kind === 'multi') {
    const ids = step.ids ?? [];
    const picks = wrong ? [ids[0] as string] : ids;
    for (const id of picks) await tap(row.locator(`[data-choice="${id}"]`));
    await tap(row.locator('.kit-multi__done'));
  } else if (step.kind === 'order') {
    const answer = step.answer ?? [];
    const tiles = wrong ? [...answer].reverse() : answer;
    for (const tile of tiles) await tap(row.locator(`[data-tile="${tile}"]`));
    await tap(row.locator('.kit-order__done'));
  } else if (step.kind === 'match') {
    const pairs = step.pairs ?? [];
    for (const [left, group] of pairs.entries()) {
      await tap(row.locator(`[data-left="${left}"]`));
      await tap(row.locator(`[data-right="${wrong ? (group + 1) % pairs.length : group}"]`));
    }
    await tap(row.locator('.kit-match__done'));
  } else throw new Error(`step kind ${step.kind}`);
}

async function answerRight(page: Page): Promise<void> {
  for (let s = await viet3(page); !s.answered; s = await viet3(page)) {
    const before = s.stepIndex;
    await answerStep(page);
    await expect
      .poll(async () => {
        const now = await viet3(page);
        return now.answered || now.stepIndex !== before;
      })
      .toBe(true);
  }
}

const panelText = (page: Page) =>
  page.evaluate(() => {
    const panel = document.querySelector('.viet3-panel, .viet1-panel');
    return (panel?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 400);
  });

interface PlayOpts {
  wrongAt?: number[];
  hintsAt?: number[];
  swipeReading?: boolean;
  auditEach?: boolean;
}
async function playStage(
  page: Page,
  log: Log,
  journey: string,
  stage: number,
  opts: PlayOpts = {},
): Promise<{ stars: number; questions: string[]; coinsBefore: number; coinsAfter: number }> {
  const coinsBefore = await coins(page);
  const questions: string[] = [];
  for (let round = 0; round < 8; round++) {
    await expect.poll(async () => (await viet3(page)).round).toBe(round);
    const progress = await page.locator('.numberfort-progress').textContent().catch(() => '');
    const want = log.frame.lang === 'vi' ? `Câu ${round + 1}/8` : `${round + 1}/8`;
    log.check(
      (progress ?? '').includes(want),
      journey,
      `stage${stage} q${round + 1}`,
      'question-number',
      `progress "${progress}" want ${want}`,
    );
    questions.push(await panelText(page));
    console.log(`[q] ${journey} stage${stage} q${round + 1} ${Date.now()}`);
    if (opts.swipeReading && round === 0) await swipeText(page, log, journey);
    if (opts.auditEach) await audit(page, log, journey, `stage${stage} q${round + 1}`);
    if (opts.wrongAt?.includes(round)) {
      await answerStep(page, true);
      await page.waitForTimeout(600);
      const after = await viet3(page);
      log.check(
        after.round === round && !after.answered,
        journey,
        `stage${stage} q${round + 1}`,
        'wrong-advances',
        `wrong answer moved round to ${after.round}, answered=${after.answered}`,
      );
      await audit(page, log, journey, `stage${stage} q${round + 1} wrong`);
    }
    if (opts.hintsAt?.includes(round)) {
      const hint = page.locator('.numberfort-hint-button').first();
      if (await hint.isVisible().catch(() => false)) {
        await tap(hint);
        await page.waitForTimeout(400);
        await audit(page, log, journey, `stage${stage} q${round + 1} hint`);
      } else log.fault(journey, `stage${stage} q${round + 1}`, 'no-hint', 'hint button not visible');
    }
    await answerRight(page);
    await tap(page.locator('.numberfort-next'));
  }
  await expect(page.locator('.numberfort-done')).toBeVisible();
  const stars = Number(
    (await page.locator('.numberfort-stars').getAttribute('data-stars')) ?? -1,
  );
  const line = await page.locator('.numberfort-stage-line').textContent().catch(() => '');
  log.note(`${journey} stage ${stage}: stars=${stars} line="${line}"`);
  await audit(page, log, journey, `stage${stage} result`);
  await shot(page, log.frame, journey, `stage${stage}-result`);
  await tap(page.locator('.numberfort-back'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  const cardStars = await card(page, stage)
    .locator('.english-home-card-stars')
    .textContent()
    .catch(() => '');
  const filled = (cardStars ?? '').split('★').length - 1;
  log.check(
    filled >= stars,
    journey,
    `stage${stage} home`,
    'stars-mismatch',
    `result ${stars} stars, card shows "${cardStars}"`,
  );
  return { stars, questions, coinsBefore, coinsAfter: await coins(page) };
}

async function swipeText(page: Page, log: Log, journey: string): Promise<void> {
  const text = page.locator('.viet3-text');
  if (!(await text.isVisible().catch(() => false))) {
    log.fault(journey, 'stage1 q1', 'no-reading-pane', '.viet3-text not visible');
    return;
  }
  const box = await text.boundingBox();
  if (!box) return;
  const before = await text.evaluate((el) => el.scrollTop);
  const cdp = await page.context().newCDPSession(page);
  const x = box.x + box.width / 2;
  const y0 = box.y + box.height * 0.8;
  const y1 = box.y + box.height * 0.2;
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y: y0, id: 1 }],
  });
  for (let i = 1; i <= 8; i++)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 8, id: 1 }],
    });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(500);
  const after = await text.evaluate((el) => el.scrollTop);
  const scrollable = await text.evaluate((el) => el.scrollHeight - el.clientHeight);
  log.note(`${journey} reading swipe: scrollTop ${before} -> ${after} (overflow ${scrollable}px)`);
  if (scrollable > 1)
    log.check(after > before, journey, 'stage1 q1', 'swipe-no-scroll', `scrollTop stayed ${after}`);
}

async function enterViet3(page: Page, log: Log, journey: string): Promise<void> {
  await tap(page.locator('#play-viet3'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  await audit(page, log, journey, 'viet3 home');
}
async function enterStage(page: Page, stage: number): Promise<void> {
  const started = Date.now();
  // A finished block folds shut on the home; the child taps its header to open it.
  const folded = await card(page, stage)
    .evaluate((el) => el.getBoundingClientRect().height === 0)
    .catch(() => false);
  if (folded) {
    const header = page.locator(
      `.english-home-block[data-block-from="${Math.floor((stage - 1) / 4) * 4 + 1}"] .english-home-block-header`,
    );
    await tap(header);
    await page.waitForTimeout(500);
  }
  await tap(card(page, stage));
  for (let i = 0; i < 40; i++) {
    const state = await page
      .evaluate(() => {
        const step = document.querySelector('.viet3-panel .kit-step, .viet1-panel .kit-step');
        const r = step?.getBoundingClientRect();
        return {
          step: !!step,
          w: Math.round(r?.width ?? 0),
          h: Math.round(r?.height ?? 0),
          home: !(document.querySelector('#english-home') as HTMLElement)?.hidden,
          hook: '__viet3' in window,
        };
      })
      .catch(() => null);
    console.log(`[enter] stage${stage} +${Date.now() - started}ms ${JSON.stringify(state)}`);
    if (state?.step && state.w > 0 && state.h > 0) return;
    await page.waitForTimeout(3_000);
  }
  throw new Error(`stage ${stage} panel never appeared`);
}
async function answerDailyFast(page: Page): Promise<void> {
  const steps = await page.evaluate(() => window.__daily?.steps() ?? null);
  if (!steps) {
    // An English item: the island hook says what is right, taps answer it.
    const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
    if (!expected) throw new Error('daily question with no steps and no english answer');
    if (
      expected.kind === 'listen-pick-picture' ||
      expected.kind === 'letter-pick' ||
      expected.kind === 'fill-pattern'
    )
      await tap(page.locator('.english-choice-grid .english-choice').nth(expected.index));
    else if (expected.kind === 'match-pairs') {
      for (const pair of expected.pairs) {
        await tap(
          page
            .locator('.english-pair-column')
            .nth(0)
            .getByRole('button', { name: pair.word, exact: true }),
        );
        await tap(
          page
            .locator('.english-pair-column')
            .nth(1)
            .getByRole('button', { name: pair.word, exact: true }),
        );
      }
    } else if (expected.kind === 'order-words') {
      for (const word of expected.words)
        await tap(page.getByRole('button', { name: word, exact: true }));
      await tap(page.locator('.english-check'));
    } else throw new Error(`english daily kind ${expected.kind}`);
    await expect(page.locator('#dialog-content .daily-next')).toBeVisible();
    return;
  }
  for (const [index, step] of steps.entries()) {
    const row = page.locator('#dialog-content .daily-steps .kit-step').nth(index);
    if (step.kind === 'number') {
      for (const digit of String(step.answer))
        await tap(row.locator('.kit-pad__key').filter({ hasText: new RegExp(`^${digit}$`) }));
      await tap(row.locator('.kit-pad__key--ok'));
    } else if (step.kind === 'choice')
      await tap(row.locator('.kit-choices button').filter({ hasText: step.label }).first());
    else if (step.kind === 'verdict') await tap(row.locator(`[data-verdict="${step.answer}"]`));
    else if (step.kind === 'set-clock') await solveSetClock(page, row, step, true);
    else if (step.kind === 'match') {
      if (step.left.length > step.right.length) {
        for (const [cardAt, group] of step.pairs.entries()) {
          await tap(row.locator(`[data-left="${cardAt}"]`));
          await tap(row.locator(`[data-right="${group}"]`));
        }
        await tap(row.locator('.kit-match__done'));
      } else await solveMatchStep(page, row, step, true);
    } else if (step.kind === 'multi') {
      for (const id of step.ids) await tap(row.locator(`[data-choice="${id}"]`));
      await tap(row.locator('.kit-multi__done'));
    } else {
      for (const tile of step.answer)
        await tap(
          row.locator('.kit-order__bank button').filter({ hasText: step.tiles[tile] }).first(),
        );
      await tap(row.locator('.kit-order__done'));
    }
  }
  await expect(page.locator('#dialog-content .feedback')).toHaveClass(/success/);
}

async function journeyA(page: Page, log: Log): Promise<void> {
  await openAs(page, GRADE3_NAME);
  await audit(page, log, 'a', 'start screen');
  await shot(page, log.frame, 'a', 'start');
  const door = page.locator('#play-viet3');
  log.check(await door.isVisible(), 'a', 'start screen', 'no-door', 'viet3 door not visible');
  const doorText = (await door.textContent()) ?? '';
  log.note(`a door text: "${doorText.replace(/\s+/g, ' ').trim()}"`);
  await enterViet3(page, log, 'a');
  await shot(page, log.frame, 'a', 'viet3-home');
  log.check(await card(page, 1).isEnabled(), 'a', 'viet3 home', 'stage1-locked', 'stage 1 disabled');
  for (const s of [2, 3, 4])
    log.check(
      await card(page, s).isDisabled(),
      'a',
      'viet3 home',
      'stage-open-early',
      `stage ${s} enabled before stage 1 done`,
    );
  await enterStage(page, 1);
  await shot(page, log.frame, 'a', 'stage1-q1');
  const run = await playStage(page, log, 'a', 1, {
    wrongAt: [1, 5],
    hintsAt: [2, 6],
    swipeReading: true,
    auditEach: true,
  });
  log.note(`a coins ${run.coinsBefore} -> ${run.coinsAfter}`);
  log.check(
    await card(page, 2).isEnabled(),
    'a',
    'viet3 home after stage1',
    'stage2-still-locked',
    'stage 2 not open after finishing stage 1',
  );
}

async function journeyB(page: Page, log: Log): Promise<void> {
  for (const stage of [2, 3, 4]) {
    await enterStage(page, stage);
    const first = await playStage(page, log, 'b', stage, { auditEach: true });
    await enterStage(page, stage);
    const again = await playStage(page, log, 'b', stage, {});
    const overlap = again.questions.filter((q) => first.questions.includes(q));
    log.note(
      `b stage ${stage} replay: ${overlap.length}/8 questions identical to previous run; stars ${first.stars} -> ${again.stars}`,
    );
    if (overlap.length === 8)
      log.fault('b', `stage${stage} replay`, 'same-run-again', 'all 8 questions identical');
  }
}

async function doubleTap(page: Page, target: Locator): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('double tap target has no box');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.touchscreen.tap(x, y);
  await page.touchscreen.tap(x, y);
}

async function journeyC(page: Page, log: Log): Promise<void> {
  // Mid-run: leave and come back.
  await enterStage(page, 1);
  await answerRight(page);
  await tap(page.locator('.numberfort-next'));
  await expect.poll(async () => (await viet3(page)).round).toBe(1);
  await tap(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  await enterStage(page, 1);
  const resumed = await viet3(page);
  log.note(`c leave+re-enter: round=${resumed.round} (fresh run or resumed)`);
  // Rotate mid-question.
  const beforeRotate = await panelText(page);
  await page.setViewportSize({ width: log.frame.h, height: log.frame.w });
  await page.waitForTimeout(600);
  await audit(page, log, 'c', 'rotated');
  await shot(page, log.frame, 'c', 'rotated');
  log.check(
    (await panelText(page)) === beforeRotate,
    'c',
    'rotated',
    'rotate-changes-question',
    'question text changed on rotate',
  );
  await page.setViewportSize({ width: log.frame.w, height: log.frame.h });
  await page.waitForTimeout(400);
  // Double-tap the right answer, then double-tap "next": one question must pass, not two.
  const roundBefore = (await viet3(page)).round;
  const state = await viet3(page);
  const step = state.steps[state.stepIndex];
  if (step?.kind === 'choice') {
    const row = page.locator('.kit-step:not(.kit-step--done)').last();
    await doubleTap(page, row.locator('.kit-choices button').nth(step.index ?? 0));
    await page.waitForTimeout(600);
    log.check(
      (await viet3(page)).round === roundBefore,
      'c',
      'double-tap answer',
      'double-tap-skips',
      `round ${roundBefore} -> ${(await viet3(page)).round} on answer double-tap`,
    );
    await doubleTap(page, page.locator('.numberfort-next'));
    await page.waitForTimeout(800);
    const afterNext = (await viet3(page)).round;
    log.check(
      afterNext === roundBefore + 1,
      'c',
      'double-tap next',
      'double-tap-skips',
      `round ${roundBefore} -> ${afterNext} on next double-tap`,
    );
  }
  // Reload mid-question.
  await page.reload();
  await openAsAfterReload(page);
  const doorVisible = await page.locator('#play-viet3').isVisible().catch(() => false);
  log.note(`c after reload: viet3 door visible=${doorVisible}`);
  if (doorVisible) await enterViet3(page, log, 'c');
  await audit(page, log, 'c', 'after reload home');
  // Change language mid-run: leave to the menu, tap the language button (reloads), come back.
  await enterStage(page, 1);
  const qBeforeLang = await panelText(page);
  await tap(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  await tap(page.locator('#english-home-menu'));
  await expect(page.locator('#play-viet3')).toBeVisible();
  await tap(page.locator('#language'));
  await openAsAfterReload(page);
  const langNow = await page.evaluate(() => localStorage.getItem('math3d.settings'));
  log.note(`c language switched, settings=${langNow}; question before: "${qBeforeLang.slice(0, 80)}"`);
  await audit(page, log, 'c', 'start screen other language');
  await shot(page, log.frame, 'c', 'other-language-start');
  await enterViet3(page, log, 'c');
  await enterStage(page, 1);
  await audit(page, log, 'c', 'stage1 other language');
  await shot(page, log.frame, 'c', 'stage1-other-language');
  await tap(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
  // Switch back so later journeys run in the frame's language.
  await tap(page.locator('#english-home-menu'));
  await expect(page.locator('#language')).toBeVisible();
  await tap(page.locator('#language'));
  await openAsAfterReload(page);
  await enterViet3(page, log, 'c');
}

async function openAsAfterReload(page: Page): Promise<void> {
  const { waitForStoreBoot, pickProfile } = await import('../legacy-live-save-fixtures');
  await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  if (await page.locator('#profile-picker').isVisible().catch(() => false))
    await pickProfile(page, GRADE3_NAME);
}

async function seedExperienced(page: Page): Promise<void> {
  await page.evaluate(() => window.__game?.seedStageProgress('field', [3, 3, 3]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  const maths = SKILL_CATALOG.filter(
    ({ id, family }) => family !== 'english' && !/^(en-|viet|g1-)/.test(id),
  )
    .slice(0, 36)
    .map(({ id }) => `sk:${id}`);
  const english = [
    'sk:en-letters-a-d',
    'sk:en-words-a-d',
    'sk:en-topic-animals',
    'sk:en-letters-e-h',
    'sk:en-words-e-h',
    'sk:en-topic-food',
    'sk:en-letters-i-l',
    'sk:en-words-i-l',
    'sk:en-topic-school',
  ];
  await page.evaluate(
    (keys) =>
      window.__game?.seedFactStats(
        Object.fromEntries(keys.map((k, i) => [k, { box: (i % 3) + 1, attempts: 3, correct: 3 }])),
      ),
    [...maths, ...english],
  );
}

async function journeyD(browser: Browser, log: Log): Promise<void> {
  const { context, page } = await openFrame(browser, log.frame, log);
  try {
    await page.clock.install({ time: new Date('2027-01-04T08:00:00+07:00') });
    await page.clock.resume();
    await openAs(page, GRADE3_NAME);
    await seedExperienced(page);
    await enterViet3(page, log, 'd');
    for (const stage of [1, 2, 3, 4]) {
      await enterStage(page, stage);
      await playStage(page, log, 'd', stage, {});
    }
    const seenDays: string[][] = [];
    for (let day = 0; day < 3; day++) {
      if (day > 0) {
        await page.clock.setSystemTime(new Date(`2027-01-0${4 + day}T08:00:00+07:00`));
        await page.reload();
        await openAsAfterReload(page);
      }
      if (await page.locator('#english-home-menu').isVisible().catch(() => false))
        await tap(page.locator('#english-home-menu'));
      await expect(page.locator('#play')).toBeVisible();
      await tap(page.locator('#play'));
      await expect(page.locator('#open-daily')).toBeVisible();
      await audit(page, log, 'd', `day${day + 1} world hud`);
      await tap(page.locator('#open-daily'));
      await waitDialogSettled(page);
      await page.waitForFunction(() => '__daily' in window, undefined, { timeout: 30_000 });
      const total = (await page.evaluate(() => window.__daily?.state()?.total)) ?? 0;
      log.check(total === 15, 'd', `day${day + 1} daily`, 'daily-length', `total=${total}, want 15`);
      const asked: string[] = [];
      const prompts: string[] = [];
      for (let i = 0; i < total; i++) {
        await expect
          .poll(async () => page.evaluate(() => window.__daily?.state()?.index))
          .toBe(i);
        asked.push((await page.evaluate(() => window.__daily?.state()?.skillId)) ?? '');
        prompts.push(
          await page.evaluate(() =>
            (document.querySelector('#dialog-content')?.textContent ?? '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 300),
          ),
        );
        if (i === 0) {
          await audit(page, log, 'd', `day${day + 1} daily q1`);
          await shot(page, log.frame, 'd', `day${day + 1}-daily-q1`);
        }
        await answerDailyFast(page);
        if (i === 0 && day === 0) {
          // Double-tap "Câu tiếp theo": must advance exactly one.
          await doubleTap(page, page.locator('#dialog-content .daily-next'));
          await page.waitForTimeout(800);
          const idx = await page.evaluate(() => window.__daily?.state()?.index);
          log.check(idx === 1, 'd', 'daily double-tap next', 'double-tap-skips', `index=${idx}`);
          continue;
        }
        await tap(page.locator('#dialog-content .daily-next'));
      }
      const viet = asked.filter((id) => id.startsWith('viet3-'));
      const eng = asked.filter((id) => id.startsWith('en-'));
      const maths = asked.length - viet.length - eng.length;
      log.note(
        `d day ${day + 1}: total=${asked.length} viet=${viet.length} (${viet.join(',')}) english=${eng.length} maths=${maths}`,
      );
      log.check(viet.length <= 4, 'd', `day${day + 1}`, 'daily-viet-cap', `${viet.length} viet`);
      log.check(eng.length <= 3, 'd', `day${day + 1}`, 'daily-english-cap', `${eng.length} english`);
      log.check(maths >= 8, 'd', `day${day + 1}`, 'daily-maths-floor', `${maths} maths`);
      log.check(
        !asked.includes('viet3-stage1'),
        'd',
        `day${day + 1}`,
        'daily-reading',
        'reading stage in daily',
      );
      if (day > 0) {
        const repeat = prompts.filter((p) => seenDays[day - 1]?.includes(p));
        log.note(`d day ${day + 1}: ${repeat.length} prompts identical to previous day`);
        if (repeat.length)
          log.fault('d', `day${day + 1} daily`, 'daily-repeat', `${repeat.length} repeated prompts`);
      }
      seenDays.push(prompts);
      await shot(page, log.frame, 'd', `day${day + 1}-daily-done`);
      const close = page.locator('#close-dialog');
      if (await close.isVisible().catch(() => false)) await tap(close);
      // Back to the menu for the next day.
      const settings = page.locator('#settings');
      if (await settings.isVisible().catch(() => false)) {
        await tap(settings);
        await waitDialogSettled(page);
        const menu = page.locator('#return-menu');
        if (await menu.isVisible().catch(() => false)) await tap(menu);
      }
    }
  } finally {
    await context.close();
  }
}

async function journeyE(browser: Browser, page: Page, log: Log): Promise<void> {
  // Parent progress from the world: sticker book progress tab.
  await tap(page.locator('#english-home-menu'));
  await expect(page.locator('#play')).toBeVisible();
  await tap(page.locator('#play'));
  await expect(page.locator('#sticker-book-button')).toBeVisible();
  await tap(page.locator('#sticker-book-button'));
  await waitDialogSettled(page);
  await audit(page, log, 'e', 'sticker book');
  await tap(page.locator('[data-progress]'));
  await waitDialogSettled(page);
  await audit(page, log, 'e', 'progress tab');
  await shot(page, log.frame, 'e', 'progress');
  const row = page.locator('.g1-progress-row[data-subject="viet3"]');
  log.check((await row.count()) === 1, 'e', 'progress', 'progress-viet3-row', `rows=${await row.count()}`);
  log.note(`e progress viet3 row: "${((await row.textContent().catch(() => '')) ?? '').replace(/\s+/g, ' ').trim()}"`);
  const progressText = await page.locator('#dialog-content').textContent();
  log.note(`e progress mentions block: ${/Truyện, từ và câu|Stories, words/.test(progressText ?? '')}`);
  await tap(page.locator('#close-dialog'));
  // Export the save code.
  await tap(page.locator('#settings'));
  await waitDialogSettled(page);
  await audit(page, log, 'e', 'settings');
  await tap(page.locator('#export-save-code'));
  await waitDialogSettled(page);
  const code = await page.locator('#save-code-output').inputValue();
  log.check(code.length > 20, 'e', 'export', 'empty-code', `code length ${code.length}`);
  await shot(page, log.frame, 'e', 'export-code');
  // Stars before, read off the viet3 home cards of a fresh page in this context.
  const before = await starRow(page, log);
  // New player on a blank machine imports the code.
  const { context, page: fresh } = await openFrame(browser, log.frame, log);
  try {
    await openAs(fresh, GRADE3_NAME);
    await tap(fresh.locator('#import-save-code'));
    await waitDialogSettled(fresh);
    await fresh.locator('#save-code-input').fill(code);
    await tap(fresh.locator('#save-code-confirm'));
    await passParentPin(fresh);
    await expect(fresh.locator('#dialog')).not.toHaveAttribute('open', '');
    await enterViet3(fresh, log, 'e');
    const after = await starRow(fresh, log);
    log.note(`e stars before=[${before}] after import=[${after}]`);
    log.check(
      JSON.stringify(before) === JSON.stringify(after),
      'e',
      'import',
      'stars-lost',
      `before [${before}] after [${after}]`,
    );
    await shot(fresh, log.frame, 'e', 'imported-home');
  } finally {
    await context.close();
  }
}

async function starRow(page: Page, log: Log): Promise<string[]> {
  if (!(await page.locator('#english-home').isVisible().catch(() => false))) {
    // From settings/world back to the menu, then through the door.
    const close = page.locator('#close-dialog');
    if (await close.isVisible().catch(() => false)) await tap(close);
    const menu = page.locator('#return-menu');
    if (await menu.isVisible().catch(() => false)) await tap(menu);
    if (!(await page.locator('#play-viet3').isVisible().catch(() => false))) {
      await tap(page.locator('#settings'));
      await waitDialogSettled(page);
      await tap(page.locator('#return-menu'));
    }
    await enterViet3(page, log, 'e');
  }
  const stars: string[] = [];
  for (const stage of [1, 2, 3, 4])
    stars.push(
      ((await card(page, stage).locator('.english-home-card-stars').textContent().catch(() => '')) ??
        '').trim(),
    );
  return stars;
}

async function journeyF(browser: Browser, log: Log): Promise<void> {
  const { context, page } = await openFrame(browser, log.frame, log);
  try {
    await openAs(page, GRADE1_NAME);
    await audit(page, log, 'f', 'grade1 home');
    await shot(page, log.frame, 'f', 'grade1-home');
    log.check(
      (await page.locator('#play-viet3').count()) === 0,
      'f',
      'grade1 home',
      'viet3-door-grade1',
      'viet3 door present for grade 1',
    );
    const tabs = await page.locator('.home-subject-tab').allTextContents();
    log.note(`f grade1 tabs: [${tabs.join(' | ')}]`);
    const body = (await page.locator('body').textContent()) ?? '';
    log.check(
      !/Tiếng Việt lớp 3|Grade-3 Vietnamese|Vietnamese 3/.test(body),
      'f',
      'grade1 home',
      'viet3-text-grade1',
      'grade-3 Vietnamese named on grade-1 home',
    );
    // Each subject tab.
    for (let i = 0; i < tabs.length; i++) {
      await tap(page.locator('.home-subject-tab').nth(i));
      await page.waitForTimeout(400);
      await audit(page, log, 'f', `grade1 tab ${tabs[i]}`);
      const text = (await page.locator('#english-home').textContent()) ?? '';
      log.check(
        !/lớp 3|grade 3/i.test(text),
        'f',
        `grade1 tab ${tabs[i]}`,
        'viet3-text-grade1',
        'grade 3 named in a grade-1 subject page',
      );
    }
    // Daily.
    const daily = page.locator('#english-home-daily');
    if (await daily.isVisible().catch(() => false)) {
      await tap(daily);
      await waitDialogSettled(page);
      await audit(page, log, 'f', 'grade1 daily');
      await shot(page, log.frame, 'f', 'grade1-daily');
      const text = (await page.locator('#dialog-content').textContent()) ?? '';
      log.check(
        !/lớp 3|grade 3|viet3/i.test(text),
        'f',
        'grade1 daily',
        'viet3-in-grade1-daily',
        'grade-3 Vietnamese in grade-1 daily',
      );
      await tap(page.locator('#close-dialog'));
    } else log.note('f grade1 daily button not visible (locked note state)');
    // Progress.
    await tap(page.locator('#settings'));
    await waitDialogSettled(page);
    await audit(page, log, 'f', 'grade1 settings');
    const progressBtn = page.locator('#grade1-maths-progress');
    if (await progressBtn.isVisible().catch(() => false)) {
      await tap(progressBtn);
      await waitDialogSettled(page);
      await audit(page, log, 'f', 'grade1 progress');
      await shot(page, log.frame, 'f', 'grade1-progress');
      const text = (await page.locator('#dialog-content').textContent()) ?? '';
      log.check(
        !/lớp 3|grade 3/i.test(text),
        'f',
        'grade1 progress',
        'viet3-in-grade1-progress',
        'grade 3 named in grade-1 progress',
      );
    } else log.note('f grade1 progress button not visible');
  } finally {
    await context.close();
  }
}

for (const frame of FRAMES) {
  test(`rehearsal ${tag(frame)}`, async ({ browser }, info) => {
    test.skip(process.env.REHEARSAL !== '1', 'rehearsal only');
    test.skip(info.project.name !== 'tablet-landscape', 'frames set by the test');
    if (only && !only.includes(tag(frame))) test.skip(true, 'not in REHEARSAL_ONLY');
    mkdirSync(join(HERE, 'shots'), { recursive: true });
    const log = new Log(frame);
    const run = async (name: string, fn: () => Promise<void>) => {
      if (journeysWanted && !journeysWanted.includes(name)) return;
      try {
        await fn();
        log.note(`journey ${name} finished`);
      } catch (err) {
        log.fault(name, 'journey', 'journey-broke', String(err).slice(0, 400));
      }
    };
    const { context, page } = await openFrame(browser, frame, log);
    try {
      await run('a', () => journeyA(page, log));
      await run('b', () => journeyB(page, log));
      await run('c', () => journeyC(page, log));
      await run('e', () => journeyE(browser, page, log));
    } finally {
      await context.close();
    }
    await run('d', () => journeyD(browser, log));
    await run('f', () => journeyF(browser, log));
    if (log.consoleErrors.length)
      log.fault('-', 'all', 'console-errors', [...new Set(log.consoleErrors)].join(' ;; ').slice(0, 800));
    writeFileSync(
      join(HERE, `results-${tag(frame)}.json`),
      JSON.stringify({ frame, faults: log.faults, notes: log.notes }, null, 2),
    );
    console.log(`REHEARSAL ${tag(frame)} faults=${log.faults.length}`);
    for (const f of log.faults) console.log(`  ${f.journey} ${f.screen} ${f.kind}: ${f.detail}`);
  });
}
