// The two subjects of the grade-1 child in Safari's engine, the one the iPads at home use:
// whole runs played by touch, the longest question of every kind of card in every state on the
// windows of an installed app, and the longest questions in the practice dialog. Safari divides
// grid heights and reads :has() its own way, so a card that fits in Chrome can scroll here.
import { type Page, test } from '@playwright/test';
import { GRADE1_STAGES } from '../../src/grade1/grade1-stages';
import { VIET1_STAGES } from '../../src/levels/viet1/viet1-stages';
import {
  expect,
  pickProfile,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { giveTheDeviceAVoice } from './spoken-questions';
import { textCoveredOnCard } from './text-covered-on-card';
import { GRADE1_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

type Subject = 'math1' | 'viet1';
const TAB: Record<Subject, string> = { math1: 'Toán', viet1: 'Tiếng Việt' };
const STAGES: Record<Subject, readonly { stage: number; skills: readonly string[] }[]> = {
  math1: GRADE1_STAGES,
  viet1: VIET1_STAGES,
};
// The windows of the installed app: iPads both ways, then phones both ways.
const WINDOWS = [
  [1194, 810],
  [1080, 786],
  [1024, 744],
  [834, 1170],
  [744, 1109],
  [844, 390],
  [390, 844],
] as const;

async function openSubject(page: Page, subject: Subject, lang: 'vi' | 'en', stage = 1) {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true, __VIET1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
    let seed = 20261231;
    Math.random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
  }, lang);
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  if (subject === 'math1' && stage === 28)
    await page.evaluate(
      (stars) => window.__game?.seedStageProgress('math1', stars),
      Array.from({ length: 27 }, (_, i) => (i === 26 ? 1 : 0)),
    );
  expect(
    await page.evaluate(([level, at]) => window.__game?.enterHomeLevel(level, at), [
      subject,
      stage,
    ] as const),
  ).toBe('entered');
  await expect(page.locator(`.${subject}-panel .kit-step`)).toBeVisible();
}

interface Step {
  kind: string;
  index?: number;
  count?: number;
  ids?: string[];
  all?: string[];
  answer?: number | boolean | number[];
  pairs?: number[];
  h?: number;
  m?: number;
  snapMinutes?: number;
}
const stateOf = (page: Page, subject: Subject) =>
  page.evaluate(
    (level) =>
      (window as unknown as Record<string, { state(): never }>)[
        `__${level}`
      ]?.state() as unknown as {
        round: number;
        total: number;
        steps: Step[];
        stepIndex: number;
        answered: boolean;
      },
    subject,
  );

/** Taps one step's answer, right or wrong, whatever kind of answer it wants. */
async function tapStep(page: Page, press: Press, root: string, step: Step, right: boolean) {
  const row = page.locator(`${root} .kit-step:not(.kit-step--done)`).last();
  if (step.kind === 'choice') {
    const at = right ? (step.index ?? 0) : step.index === 0 ? 1 : 0;
    await press(row.locator('.kit-choices button').nth(at));
  } else if (step.kind === 'number') {
    const value = (step.answer as number) + (right ? 0 : 1);
    for (const digit of String(value))
      await press(row.locator('.kit-pad').getByRole('button', { name: digit, exact: true }));
    await press(row.locator('.kit-pad__key--ok'));
  } else if (step.kind === 'verdict') {
    await press(row.locator(`[data-verdict="${right ? step.answer : !step.answer}"]`));
  } else if (step.kind === 'multi') {
    const ids = right ? (step.ids ?? []) : (step.all ?? []).slice(0, 1);
    for (const id of ids) await press(row.locator(`[data-choice="${id}"]`));
    await press(row.locator('.kit-multi__done'));
  } else if (step.kind === 'order') {
    const answer = step.answer as number[];
    for (const tile of right ? answer : [...answer].reverse())
      await press(row.locator(`[data-tile="${tile}"]`));
    await press(row.locator('.kit-order__done'));
  } else if (step.kind === 'match') {
    const pairs = step.pairs ?? [];
    const shown = right ? pairs : pairs.map((_, i) => (i + 1) % pairs.length);
    for (const [left, at] of shown.entries()) {
      await press(row.locator(`[data-left="${left}"]`));
      await press(row.locator(`[data-right="${at}"]`));
    }
    await press(row.locator('.kit-match__done'));
  } else if (step.kind === 'set-clock') {
    const shown = /(\d+):(\d+)/.exec(
      (await row.locator('.kit-clock-setter__readout').textContent()) ?? '',
    );
    const hour = Number(shown?.[1] ?? 12);
    const minute = Number(shown?.[2] ?? 0);
    const want = right ? (step.h ?? 12) : ((step.h ?? 12) % 12) + 1;
    for (let i = 0; i < (want - hour + 24) % 12; i++)
      await press(row.locator('[data-clock="hour-plus"]'));
    const snap = step.snapMinutes ?? 5;
    for (let i = 0; i < (((step.m ?? 0) - minute + 60) % 60) / snap; i++)
      await press(row.locator('[data-clock="minute-plus"]'));
    await press(row.locator('.kit-clock-setter__done'));
  } else throw new Error(`no way to tap a ${step.kind} step`);
}

/** A whole run by touch: a hint opened, one answer wrong before right, stars that survive. */
async function playRun(page: Page, press: Press, subject: Subject, stage: number) {
  await openSubject(page, subject, 'vi', stage);
  const { total } = await stateOf(page, subject);
  expect(total).toBe(8);
  for (let round = 0; round < total; round++) {
    await expect.poll(async () => (await stateOf(page, subject)).round).toBe(round);
    if (round === 0) await press(page.locator('.numberfort-hint-button'));
    for (
      let now = await stateOf(page, subject);
      !now.answered;
      now = await stateOf(page, subject)
    ) {
      const step = now.steps[now.stepIndex];
      if (!step) throw new Error(`round ${round}: no step`);
      if (round === 1 && now.stepIndex === 0) {
        await tapStep(page, press, `.${subject}-panel`, step, false);
        // A wrong order or pairing stays placed: send it back before answering right.
        if (step.kind === 'order')
          for (const tile of await page
            .locator(`.${subject}-panel .kit-order__slot .kit-order__tile`)
            .all())
            await press(tile);
        if (step.kind === 'match')
          for (const left of await page.locator(`.${subject}-panel [data-left][data-pair]`).all())
            await press(left);
      }
      await tapStep(page, press, `.${subject}-panel`, step, true);
      await expect
        .poll(async () => {
          const after = await stateOf(page, subject);
          return after.stepIndex !== now.stepIndex || after.answered;
        })
        .toBe(true);
    }
    await press(page.locator('.numberfort-next'));
  }
  const stars = Number(await page.locator('.numberfort-stars').getAttribute('data-stars'));
  expect(stars).toBeGreaterThanOrEqual(1);
  await page.reload();
  await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
  await pickProfile(page, GRADE1_NAME);
  await press(page.getByRole('button', { name: TAB[subject], exact: true }));
  const card = page.locator(`.english-home-card[data-stage="${stage}"]`);
  await expect(card.locator('.english-home-card-stars')).toHaveText(
    '★'.repeat(stars) + '☆'.repeat(3 - stars),
  );
}

for (const stage of [1, 9, 17])
  test(`a whole Vietnamese run by touch, stage ${stage}`, async ({ page }, info) => {
    await playRun(page, presser(info), 'viet1', stage);
  });
// Stage 1 counts, stage 22 touches pictures, stage 28 reads the clock.
for (const stage of [1, 22, 28])
  test(`a whole maths run by touch, stage ${stage}`, async ({ page }, info) => {
    await playRun(page, presser(info), 'math1', stage);
  });

interface Chosen {
  stage: number;
  skill: string;
  tier: number;
  seed: number;
  kind: string;
  letters: number;
}
// The same seed deals another question in English (no Vietnamese voice): one list per language.
const chosenCache = new Map<string, Chosen[]>();
// Forms counted per stage and skill: 178 Vietnamese (170 in English mode), 48 of maths.
const LEAST_KINDS: Record<Subject, number> = { viet1: 160, math1: 40 };

/** The longest question of every kind of card of every stage, of the first 200 seeds. */
async function longest(page: Page, subject: Subject, lang: 'vi' | 'en'): Promise<Chosen[]> {
  const kept = chosenCache.get(`${subject}-${lang}`);
  if (kept) return kept;
  const found = await page.evaluate((stages) => {
    const hook = (
      window as unknown as {
        __levelSweep: {
          present(skill: string, seed: number, tier: number): Step[];
        };
      }
    ).__levelSweep;
    const best = new Map<string, Chosen>();
    for (const { stage, skills } of stages)
      for (const skill of skills)
        for (let tier = 1; tier <= 3; tier++)
          for (let seed = 1; seed <= 200; seed++) {
            const steps = hook.present(skill, seed, tier);
            const panel = document.querySelector('.math1-panel') as HTMLElement;
            // Vietnamese writes the form of its question on the card; maths is told by its steps.
            const kind =
              panel.querySelector<HTMLElement>('[data-kind]')?.dataset.kind ??
              steps.map((s) => (s.kind === 'choice' ? `choice${s.count}` : s.kind)).join('+') +
                (panel.querySelector('.kit-step-card__story') ? '+story' : '');
            const letters = (panel.textContent ?? '').replace(/\s+/g, ' ').length;
            const key = `${stage}:${skill}:${kind}`;
            if (letters > (best.get(key)?.letters ?? 0))
              best.set(key, { stage, skill, tier, seed, kind, letters });
          }
    return [...best.values()];
  }, STAGES[subject]);
  chosenCache.set(`${subject}-${lang}`, found);
  return found;
}

// The panel measure, with the covered-text measure folded into its sample.
const MEASURE = `(level) => {
  const m = (${measurePanelInPage.toString()})(level);
  const covered = (${textCoveredOnCard.toString()})();
  const lines = Object.entries(covered).map(([what, px]) => 'covered-text ' + what + ' ' + px + 'px');
  return { ...m, sample: [m.sample, ...lines].filter(Boolean).join(' ') };
}`;

for (const subject of ['viet1', 'math1'] as const)
  for (const lang of ['vi', 'en'] as const)
    test(`every kind of ${subject} card fits in Safari (${lang})`, async ({ page }) => {
      await openSubject(page, subject, lang);
      const items = await longest(page, subject, lang);
      expect(items.length, 'kinds of card').toBeGreaterThan(LEAST_KINDS[subject]);
      const faults: string[] = [];
      for (const [width, height] of WINDOWS) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        for (const item of items) {
          const states = await page.evaluate(sweepSkillLevelInPage, {
            level: subject,
            tiers: [item.tier],
            seeds: [item.seed],
            skills: [item.skill],
            measureSource: MEASURE,
          });
          for (const state of states) {
            const at = `${width}x${height} ${item.skill}:${item.tier}:${item.seed} ${state.state}`;
            if (state.state.startsWith('present-error')) faults.push(`${at}: no question`);
            if (state.scrollY > 1) faults.push(`${at}: scrolls ${state.scrollY} px`);
            if (state.sample.includes('covered-text')) faults.push(`${at}: ${state.sample}`);
          }
        }
      }
      expect(faults.slice(0, 30), `${faults.length} faults`).toEqual([]);
    });

for (const subject of ['viet1', 'math1'] as const)
  test(`the longest ${subject} questions in the practice dialog`, async ({ page }, info) => {
    const press = presser(info);
    await openSubject(page, subject, 'vi');
    const items = [...(await longest(page, subject, 'vi'))]
      .sort((a, b) => b.letters - a.letters)
      .slice(0, 3);
    expect(items).toHaveLength(3);
    // The dialog opens from the home page, not over a stage's panel.
    await page.reload();
    await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
    await pickProfile(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    for (const [width, height] of [
      [1194, 810],
      [834, 1170],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const item of items) {
        const opened = await page.evaluate(
          ([skill, seed, tier]) => window.__game?.openPracticeItem(skill, seed, tier as 1 | 2 | 3),
          [item.skill, item.seed, item.tier] as const,
        );
        if (!opened) throw new Error(`no practice item ${item.skill}`);
        await waitDialogSettled(page);
        const scroll = await page.evaluate(() => {
          const content = document.querySelector('#dialog-content') as HTMLElement;
          return content.scrollHeight - content.clientHeight;
        });
        expect(
          scroll,
          `${width}x${height} ${item.skill}:${item.tier}:${item.seed}`,
        ).toBeLessThanOrEqual(1);
        for (const planned of opened.steps) {
          const step: Step =
            planned.kind === 'choice'
              ? { kind: 'choice', index: -1 }
              : planned.kind === 'order'
                ? { kind: 'order', answer: planned.answer }
                : planned.kind === 'match'
                  ? { kind: 'match', pairs: planned.pairs }
                  : planned.kind === 'multi'
                    ? { kind: 'multi', ids: planned.ids }
                    : planned.kind === 'set-clock'
                      ? { kind: 'set-clock', h: planned.h, m: planned.m, snapMinutes: 5 }
                      : planned;
          if (planned.kind === 'choice') {
            const row = page.locator('#dialog-content .kit-step:not(.kit-step--done)').last();
            const labels = (await row.locator('.kit-choices button').allTextContents()).map((t) =>
              t.trim(),
            );
            step.index = labels.indexOf(planned.label.trim());
            expect(step.index, `choice "${planned.label}"`).toBeGreaterThanOrEqual(0);
          }
          await tapStep(page, press, '#dialog-content', step, true);
        }
        await expect(page.locator('#dialog-content .daily-next')).toBeVisible();
      }
    }
  });
