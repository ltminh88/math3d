// English exercises on iPad use the screen: every form, asking, at six
// iPad frames (portrait, landscape with the Safari bar, landscape tall,
// 13-inch) — English question/answer text at least 22 px (18 px under
// 700 px tall), the cue at least 16 px, answer cells at least 56 px tall
// (word-search cells 44 px), the widget using most of the panel width,
// nothing scrolling, nothing hidden. A second test walks hint rungs, a
// wrong tap and the solved state on the choice forms and checks the
// answers stay where the finger left them. Seeded workbook scripts, no
// book content; the run sits in the look panel's asking frame.
import { type Locator, type Page, test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { overlapFaults } from './english-overlap-measure';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

interface Form {
  name: string;
  slot: EnglishScriptSlot;
  stage: number;
}
const FORMS: Form[] = [
  {
    name: 'listen-pick-picture',
    slot: { skillId: 'en-words-a-d', kind: 'listen-pick-picture' },
    stage: 1,
  },
  { name: 'match-pairs', slot: { skillId: 'en-words-a-d', kind: 'match-pairs' }, stage: 1 },
  { name: 'order-words', slot: { skillId: 'en-pattern-i-like', kind: 'order-words' }, stage: 1 },
  { name: 'fill-pattern', slot: { skillId: 'en-look-u1-pattern', kind: 'fill-pattern' }, stage: 1 },
  {
    name: 'picture-fill',
    slot: { skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true },
    stage: 3,
  },
  { name: 'letter-pick', slot: { skillId: 'en-letters-a-d', kind: 'letter-pick' }, stage: 1 },
  { name: 'trace-letter', slot: { skillId: 'en-look-trace', kind: 'trace-letter' }, stage: 1 },
  {
    name: 'listen-choose-sentence',
    slot: { skillId: 'en-listen-sentence', kind: 'listen-choose-sentence' },
    stage: 1,
  },
  {
    name: 'read-and-answer',
    slot: { skillId: 'en-look-read-answer', kind: 'read-and-answer' },
    stage: 15,
  },
  {
    name: 'same-initial-sound',
    slot: { skillId: 'en-look-initial-sound-match', kind: 'same-initial-sound' },
    stage: 1,
  },
  { name: 'true-false', slot: { skillId: 'en-lwb-true-false', kind: 'true-false' }, stage: 1 },
  {
    name: 'number-pictures',
    slot: { skillId: 'en-lwb-picture-order', kind: 'number-pictures' },
    stage: 6,
  },
  { name: 'word-search', slot: { skillId: 'en-lwb-word-search', kind: 'word-search' }, stage: 13 },
  {
    name: 'sentence-builder',
    slot: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
    stage: 2,
  },
  {
    name: 'place-sticker',
    slot: { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' },
    stage: 2,
  },
  {
    name: 'color-by-text',
    slot: { skillId: 'en-lwb-color-by-text', kind: 'color-by-text' },
    stage: 2,
  },
  { name: 'case-pair', slot: { skillId: 'en-lwb-case-pair', kind: 'case-pair' }, stage: 4 },
  { name: 'spell', slot: { skillId: 'en-lwb-spell', kind: 'order-words' }, stage: 9 },
  {
    name: 'sentence-match',
    slot: { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
    stage: 12,
  },
];

const FRAMES = [
  [744, 1058],
  [820, 1106],
  [834, 1194],
  [1024, 661],
  [1133, 670],
  [1180, 820],
  [1194, 834],
  [1366, 910],
] as const;

interface Measured {
  scroll: number;
  panelScroll: number;
  sideways: number;
  cueFont: number;
  englishMin: number;
  englishSmall: string[];
  answerMinH: number;
  widgetW: number;
  panelW: number;
  hidden: string[];
  traceW: number;
  wsCell: number;
  overlaps: string[];
  bigFonts: string;
}

async function measure(page: Page): Promise<Measured> {
  const overlaps = await overlapFaults(page);
  const m = await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
        .map((a) => a.finished.catch(() => undefined)),
    );
    const run = document.querySelector('.english-run') as HTMLElement;
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const widget = run.querySelector('.english-widget') as HTMLElement;
    const englishSel = [
      '.english-prompt',
      '.english-question',
      '.english-word',
      '.english-choice',
      '.english-tile',
      '.english-pair-word',
      '.english-sentence-choice',
      '.english-tf-sentence',
      '.english-fill-option',
      '.english-cp-big',
      '.english-cp-option',
      '.english-ws-word',
      '.english-np-line',
      '.english-ps-command',
      '.english-cbt-sentence',
      '.english-vc-sentence',
      '.english-sound-letter',
    ].join(',');
    const small: string[] = [];
    let englishMin = 999;
    for (const el of run.querySelectorAll(englishSel)) {
      const box = el.getBoundingClientRect();
      if (box.height === 0) continue;
      // A picture choice's font size is the picture, not text.
      if (el.classList.contains('english-picture-choice')) continue;
      if (!(el.textContent ?? '').trim()) continue;
      const font = parseFloat(getComputedStyle(el).fontSize);
      englishMin = Math.min(englishMin, font);
      small.push(`${el.className.toString().split(' ')[0]} ${font}px`);
    }
    const answerSel =
      '.english-choice, .english-tile, .english-pair-word, .english-pair-picture, ' +
      '.english-sentence-choice, .english-tf-choice, .english-fill-option, .english-cp-option, ' +
      '.english-np-picture, .english-ps-sticker, .english-ps-place, .english-cbt-object, ' +
      '.english-cbt-swatch, .english-vc-scene';
    const heights = [...run.querySelectorAll(answerSel)]
      .map((el) => el.getBoundingClientRect().height)
      .filter((h) => h > 0);
    const hidden: string[] = [];
    for (const [name, sel] of [
      ['cue', '.english-cue'],
      ['listen', '.english-listen'],
      ['widget', '.english-widget'],
    ] as const) {
      const el = run.querySelector(sel);
      if (!el) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') hidden.push(name);
    }
    const trace = run.querySelector('.trace-pad, .english-trace-pad, canvas');
    const ws = run.querySelector('.english-ws-cell');
    return {
      scroll: run.scrollHeight - run.clientHeight,
      panelScroll: panel.scrollHeight - panel.clientHeight,
      sideways: run.scrollWidth - run.clientWidth,
      cueFont: parseFloat(getComputedStyle(run.querySelector('.english-cue') as Element).fontSize),
      englishMin,
      englishSmall: [...new Set(small)].slice(0, 5),
      answerMinH: heights.length ? Math.min(...heights) : 999,
      widgetW: widget.getBoundingClientRect().width,
      panelW: panel.getBoundingClientRect().width,
      hidden,
      traceW: trace ? trace.getBoundingClientRect().width : 0,
      wsCell: ws ? ws.getBoundingClientRect().height : 0,
      bigFonts: [
        '.english-cp-big',
        '.english-cp-prompt',
        '.english-prompt',
        '.english-sound-letter',
        '.english-check',
        '.english-ps-command',
        '.english-cbt-sentence',
      ]
        .map((sel) => {
          const el = run.querySelector(sel);
          return el ? `${sel.slice(1)}=${parseFloat(getComputedStyle(el).fontSize)}` : '';
        })
        .filter(Boolean)
        .join(' '),
    };
  });
  return { ...m, overlaps };
}

async function boot(page: Page, press: Press): Promise<void> {
  await bootForWorkbook(page, press, 15);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
}

async function startForm(page: Page, form: Form): Promise<void> {
  await page.evaluate(
    ([slots, sd, st]) => window.__game?.island.startWorkbookScript(slots, sd, st),
    [[form.slot], 7, form.stage] as const,
  );
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.look-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'look-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
  await expect(page.locator(`.english-widget[data-kind="${form.slot.kind}"]`)).toBeVisible();
}

function check(m: Measured, label: string, height: number, failures: string[]): void {
  const floor = height < 700 ? 18 : 22;
  if (m.scroll > 1 || m.panelScroll > 1)
    failures.push(`${label}: scroll run ${m.scroll} panel ${m.panelScroll}`);
  if (m.sideways > 1) failures.push(`${label}: sideways ${m.sideways}`);
  if (m.cueFont < 16) failures.push(`${label}: cue ${m.cueFont}px < 16`);
  if (m.englishMin < floor)
    failures.push(`${label}: english ${m.englishMin}px < ${floor} (${m.englishSmall.join(', ')})`);
  if (m.answerMinH < 56) failures.push(`${label}: answer height ${Math.round(m.answerMinH)} < 56`);
  if (m.widgetW < m.panelW - 60)
    failures.push(
      `${label}: widget ${Math.round(m.widgetW)} of panel ${Math.round(m.panelW)} wide`,
    );
  if (m.hidden.length) failures.push(`${label}: hidden ${m.hidden.join(',')}`);
  if (m.traceW > 0 && m.traceW < 420)
    failures.push(`${label}: trace pad ${Math.round(m.traceW)} < 420`);
  if (m.wsCell > 0 && m.wsCell < 44)
    failures.push(`${label}: word-search cell ${Math.round(m.wsCell)} < 44`);
  for (const o of m.overlaps) failures.push(`${label}: ${o}`);
  // No iPad text smaller than on main: the big case-pair letter, the
  // prompt sentence and the check button keep their main sizes.
  const big = Object.fromEntries(
    m.bigFonts
      .split(' ')
      .filter(Boolean)
      .map((kv) => kv.split('=')),
  ) as Record<string, string>;
  if (big['english-cp-big'] && Number(big['english-cp-big']) < 56)
    failures.push(`${label}: cp-big ${big['english-cp-big']}px < 56`);
  if (big['english-check'] && Number(big['english-check']) < 20)
    failures.push(`${label}: check ${big['english-check']}px < 20`);
  if (big['english-sound-letter'] && Number(big['english-sound-letter']) < 44)
    failures.push(`${label}: sound-letter ${big['english-sound-letter']}px < 44`);
}

const FRAME_GROUPS = [
  ['portrait', FRAMES.slice(0, 3)],
  ['landscape with the Safari bar', FRAMES.slice(3, 5)],
  ['landscape tall and 13-inch', FRAMES.slice(5, 8)],
] as const;
for (const [group, frames] of FRAME_GROUPS) {
  test(`every English form is large on iPad ${group}, asking`, async ({ page }, info) => {
    test.skip(
      info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
      'resized frames run on desktop and tablet portrait',
    );
    const press = presser(info);
    const failures: string[] = [];
    await boot(page, press);
    for (const form of FORMS) {
      await startForm(page, form);
      for (const [w, h] of frames) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(50);
        check(await measure(page), `${form.name} ${w}x${h}`, h, failures);
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}

test('hints, a wrong tap and solved keep answers in place on iPad', async ({ page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const failures: string[] = [];
  await boot(page, press);
  const choiceForms = FORMS.filter((f) =>
    [
      'fill-pattern',
      'letter-pick',
      'listen-choose-sentence',
      'read-and-answer',
      'true-false',
      'case-pair',
      'match-pairs',
      'order-words',
      'word-search',
      'sentence-builder',
    ].includes(f.name),
  );
  for (const form of choiceForms) {
    // Wrong then right first (hints narrow the choices), answers stay put.
    await startForm(page, form);
    await page.setViewportSize({ width: 1133, height: 670 });
    await page.waitForTimeout(50);
    const expected = await currentAnswer(page);
    const choices: Locator = page.locator(
      '.english-choice, .english-sentence-choice, .english-fill-option, .english-cp-option',
    );
    if (expected && 'index' in expected && (await choices.count()) > 1) {
      const before = await choices.nth(expected.index).boundingBox();
      const wrong = expected.index === 0 ? 1 : 0;
      await press(choices.nth(wrong));
      await page.waitForTimeout(120);
      const afterWrong = await choices.nth(expected.index).boundingBox();
      check(await measure(page), `${form.name} wrong`, 670, failures);
      await press(choices.nth(expected.index));
      await page.waitForTimeout(150);
      const afterRight = await choices.nth(expected.index).boundingBox();
      check(await measure(page), `${form.name} solved`, 670, failures);
      for (const [when, box] of [
        ['wrong', afterWrong],
        ['solved', afterRight],
      ] as const) {
        if (!before || !box || Math.abs(box.x - before.x) > 2 || Math.abs(box.y - before.y) > 2)
          failures.push(
            `${form.name}: answer moved after ${when} ${JSON.stringify(before)} -> ${JSON.stringify(box)}`,
          );
      }
    }
    // Then a fresh round for the hint rungs at both frames.
    await startForm(page, form);
    for (const [w, h] of [
      [1133, 670],
      [834, 1194],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(50);
      const label = `${form.name} ${w}x${h}`;
      const hint = page.locator('.english-hint');
      if ((await hint.count()) > 0 && (await hint.isVisible()) && (await hint.isEnabled())) {
        await press(hint);
        await page.waitForTimeout(80);
        check(await measure(page), `${label} hint1`, h, failures);
        if ((await hint.isVisible()) && (await hint.isEnabled())) {
          await press(hint);
          await page.waitForTimeout(80);
          check(await measure(page), `${label} hint2`, h, failures);
        }
      }
    }
  }
  expect(failures, failures.join('\n')).toEqual([]);
});
