// Answer text must stay inside its button or card on a phone, for every
// English form that puts words on a tap target (the read-and-answer form is
// covered elsewhere). Pinning the longest sentence misses the widest word:
// a short sentence can hold a word wider than its button while the longest
// sentence wraps fine. So each form is opened once for real, then every
// answer in its own pool is put into its buttons in turn and measured with
// Range.getClientRects — the text edge, not the button box. A form fails
// when the text edge comes within 2 px of the button edge, or slides under
// the dialog close button. Both homes are measured: the asking panel on
// the map (also solved, when the gloss takes its column and the board
// narrows) and the daily dialog, for the forms daily practice can draw
// (workbook-only skills never join daily). Pack-only words are not opened
// here, so pack forms keep whatever width the pack brings.
import { type Page, test } from '@playwright/test';
import { CEC_LETTER_SENTENCES } from '../../src/english/content/cec-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../src/english/content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES } from '../../src/english/content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../src/english/content/look/look-patterns-questions';
import { LOOK_UNITS } from '../../src/english/content/look/look-units';
import { BUILDER_SENTENCES } from '../../src/english/content/look-wb/look-wb-builder-sentences';
import { LOOK_WB_UNITS } from '../../src/english/content/look-wb/look-wb-units';
import { ENGLISH_UNITS } from '../../src/english/content/units';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const SIZES = [
  [667, 375],
  [740, 360],
  [844, 390],
  [375, 667],
  [360, 640],
  [390, 844],
] as const;

const allWords = [
  ...new Set(
    [...ENGLISH_UNITS, ...LOOK_UNITS, ...LOOK_WB_UNITS].flatMap((u) => u.words.map((w) => w.word)),
  ),
];
const sentences = [
  ...new Set([
    ...Object.values(CEC_LETTER_SENTENCES).map((s) => s.join(' ')),
    ...Object.values(CEC_REVIEW_SENTENCES).flatMap((bank) => bank.map((s) => s.join(' '))),
    ...Object.values(LOOK_PATTERN_SENTENCES).flatMap((bank) =>
      (bank ?? []).map((s) => s.words.join(' ')),
    ),
    ...Object.values(LOOK_PATTERN_QUESTION_SENTENCES).flatMap((bank) =>
      (bank ?? []).map((s) => s.words.join(' ')),
    ),
  ]),
];
const sentenceWords = [...new Set(sentences.flatMap((s) => s.split(' ')))];
const letters = [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'];

interface Form {
  name: string;
  skillId: string;
  kind: string;
  selector: string;
  pool: string[];
  daily: boolean;
  stage?: number;
  pictureFill?: boolean;
  fillSlots?: boolean;
  solved?: boolean;
}
const FORMS: Form[] = [
  {
    name: 'letter-pick',
    skillId: 'en-letters-a-d',
    kind: 'letter-pick',
    selector: '.english-choice',
    pool: letters,
    daily: true,
  },
  {
    name: 'fill-pattern',
    skillId: 'en-look-u1-pattern',
    kind: 'fill-pattern',
    selector: '.english-choice',
    pool: [...allWords, ...sentenceWords],
    daily: true,
  },
  {
    name: 'listen-choose-sentence',
    skillId: 'en-listen-sentence',
    kind: 'listen-choose-sentence',
    selector: '.english-sentence-choice',
    pool: sentences,
    daily: true,
  },
  {
    name: 'match-pairs-words',
    skillId: 'en-words-a-d',
    kind: 'match-pairs',
    selector: '.english-pair-word',
    pool: allWords,
    daily: true,
  },
  {
    name: 'order-words',
    solved: false,
    skillId: 'en-pattern-i-like',
    kind: 'order-words',
    selector: '.english-bank .english-tile',
    pool: [...allWords, ...sentenceWords],
    daily: true,
  },
  {
    name: 'order-words-slots',
    skillId: 'en-pattern-i-like',
    kind: 'order-words',
    selector: '.english-slot .english-tile',
    pool: sentences.map((s) => s.split(' ').join('|')),
    daily: true,
    fillSlots: true,
  },
  {
    name: 'sentence-match',
    stage: 12,
    skillId: 'en-lwb-sentence-match',
    kind: 'match-pairs',
    selector: '.english-pair-word',
    pool: sentences,
    daily: false,
  },
  {
    name: 'spell',
    solved: false,
    stage: 9,
    skillId: 'en-lwb-spell',
    kind: 'order-words',
    selector: '.english-bank .english-tile',
    pool: letters,
    daily: false,
  },
  {
    name: 'sentence-builder',
    solved: false,
    stage: 2,
    skillId: 'en-lwb-sentence-builder',
    kind: 'sentence-builder',
    selector: '.english-bank .english-tile',
    pool: [...allWords, ...sentenceWords],
    daily: false,
  },
  {
    name: 'sentence-builder-slots',
    stage: 2,
    skillId: 'en-lwb-sentence-builder',
    kind: 'sentence-builder',
    selector: '.english-slot .english-tile',
    pool: BUILDER_SENTENCES.map((b) => b.cards.join('|')),
    daily: false,
    fillSlots: true,
  },
  {
    name: 'true-false',
    skillId: 'en-lwb-true-false',
    kind: 'true-false',
    selector: '.english-tf-choice',
    pool: ['Đúng', 'Sai', 'True', 'False'],
    daily: false,
  },
  {
    name: 'word-search',
    stage: 13,
    skillId: 'en-lwb-word-search',
    kind: 'word-search',
    selector: '.english-ws-word',
    pool: allWords,
    daily: false,
  },
  {
    name: 'picture-fill',
    stage: 3,
    skillId: 'en-look-u2-pattern',
    kind: 'fill-pattern',
    selector: '.english-fill-option',
    pool: allWords,
    daily: false,
    pictureFill: true,
  },
  {
    name: 'case-pair',
    stage: 4,
    skillId: 'en-lwb-case-pair',
    kind: 'case-pair',
    selector: '.english-cp-option',
    pool: letters,
    daily: false,
  },
];

interface Measured {
  worst: { text: string; slack: number; font: number; height: number } | null;
  bad: string[];
  error?: string;
}

/** Put every pool answer into the form's buttons in turn; report the tightest. */
async function measurePool(page: Page, selector: string, pool: string[]): Promise<Measured> {
  return page.evaluate(
    ([sel, texts]) => {
      const btns = [...document.querySelectorAll(sel)] as HTMLElement[];
      if (!btns[0]) return { worst: null, bad: [], error: `no ${sel}` };
      const original = btns.map((b) => b.innerHTML);
      const slotHost = btns[0].closest('.english-slots');
      let worst: Measured['worst'] = null;
      const bad: string[] = [];
      for (const text of texts as string[]) {
        if (text.includes('|') && slotHost) {
          // A real sentence in the slots: one card per slot, count included.
          const words = text.split('|');
          while (slotHost.children.length < words.length)
            slotHost.appendChild(slotHost.children[0]?.cloneNode(true) as Node);
          while (slotHost.children.length > words.length) slotHost.lastElementChild?.remove();
          [...slotHost.querySelectorAll('.english-tile')].forEach((b, i) => {
            (b as HTMLElement).textContent = words[i] ?? '';
          });
        } else {
          for (const b of btns) b.textContent = text;
        }
        const targets = text.includes('|')
          ? ([...document.querySelectorAll(sel)] as HTMLElement[])
          : btns;
        for (const btn of targets) {
          const box = btn.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(btn);
          const rects = [...range.getClientRects()];
          if (!rects.length) continue;
          const slack = Math.min(
            Math.min(...rects.map((r) => r.left)) - box.left,
            box.right - Math.max(...rects.map((r) => r.right)),
          );
          const font = Number.parseFloat(getComputedStyle(btn).fontSize);
          if (!worst || slack < worst.slack) worst = { text, slack, font, height: box.height };
          if (slack < 2) bad.push(`${text}: slack ${slack.toFixed(1)}`);
          const close = document.querySelector('.dialog-close')?.getBoundingClientRect();
          if (
            close &&
            close.width > 0 &&
            rects.some(
              (r) =>
                r.left < close.right &&
                r.right > close.left &&
                r.top < close.bottom &&
                r.bottom > close.top,
            )
          )
            bad.push(`${text}: under close button`);
        }
      }
      btns.forEach((b, i) => {
        b.innerHTML = original[i] ?? '';
      });
      return { worst, bad: bad.slice(0, 6) };
    },
    [selector, pool] as const,
  );
}

test('english answer text stays inside its button at phone sizes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'six phone sizes set here; one project');
  const press = presser(testInfo);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await press(page.locator('#open-daily'));
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.evaluate(() => (document.getElementById('dialog') as HTMLDialogElement).close());
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();

  const failures: string[] = [];
  const check = (label: string, r: Measured) => {
    if (r.error || !r.worst) failures.push(`${label}: ${r.error ?? 'nothing measured'}`);
    else {
      if (r.bad.length) failures.push(`${label}: ${r.bad.join('; ')}`);
      if (r.worst.font < 13) failures.push(`${label}: font ${r.worst.font} under 13`);
    }
  };

  for (const form of FORMS) {
    await page.evaluate(
      ([slot, stage]) => window.__game?.island.startWorkbookScript([slot], 3, stage),
      [
        {
          skillId: form.skillId,
          kind: form.kind,
          pictureFill: form.pictureFill,
        } as EnglishScriptSlot,
        form.stage ?? 1,
      ] as const,
    );
    await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
    expect(await page.evaluate(() => window.__game?.island.state()?.kind)).toBe(form.kind);
    // The asking panel's own classes, in the level layer it really sits in.
    await page.evaluate(() => {
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('layer/run missing');
      for (const panel of layer.querySelectorAll('.island-panel')) if (panel !== el) panel.remove();
      el.className = 'island-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    });
    if (form.fillSlots) {
      for (let i = 0; i < 12; i++) {
        const bank = page.locator('#english-test-run .english-bank .english-tile');
        if ((await bank.count()) === 0) break;
        await bank.first().click();
      }
    }
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      check(`map ${form.name} ${w}x${h}`, await measurePool(page, form.selector, form.pool));
    }
    // Solved: the gloss shows and the board narrows beside it.
    await page.evaluate(() => {
      const gloss = document.querySelector(
        '#english-test-run .english-gloss',
      ) as HTMLElement | null;
      if (gloss) {
        gloss.hidden = false;
        gloss.innerHTML =
          '<span class="english-gloss__line">swimming pool = hồ bơi</span>' +
          '<span class="english-gloss__line">firefighter = lính cứu hoả</span>';
      }
    });
    await page.setViewportSize({ width: 667, height: 375 });
    if (form.solved !== false)
      check(`map-solved ${form.name} 667x375`, await measurePool(page, form.selector, form.pool));
    if (!form.daily) continue;
    await page.evaluate(() => {
      const dialog = document.getElementById('dialog') as HTMLDialogElement;
      const host = document.querySelector('#dialog-content');
      const widget = document.querySelector('#english-test-run .english-widget');
      if (!host || !widget) throw new Error('dialog/widget missing');
      host.replaceChildren(widget);
      if (!dialog.open) dialog.showModal();
    });
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      check(
        `daily ${form.name} ${w}x${h}`,
        await measurePool(page, `#dialog-content ${form.selector}`, form.pool),
      );
    }
    await page.evaluate(() => {
      (document.getElementById('dialog') as HTMLDialogElement).close();
      window.__game?.island.abort();
    });
  }
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
