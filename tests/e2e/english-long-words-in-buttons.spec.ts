// Long English words must stay whole inside their buttons on a phone:
// "swimming pool", "firefighter", "fire station", "post office" and
// "living room" may wrap at the space but never break inside a word, and
// never slide past the button edge. Each board is opened once for real,
// then the long words (or sentences holding them) are put into its
// buttons in turn and measured word by word with Range rects — a word
// split over two lines gives two rects. Font is read on the innermost
// text element, buttons stay at least 44 px tall, and the panel must not
// scroll more than it did with its own drawn answers.
import { type Page, test } from '@playwright/test';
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
  [360, 640],
  [375, 553],
  [375, 667],
  [390, 664],
  [412, 915],
  [667, 331],
  [740, 360],
  [844, 390],
] as const;

const WORDS = ['swimming pool', 'firefighter', 'fire station', 'post office', 'living room'];
const SENTENCES = [
  'I can see the swimming pool.',
  'The firefighter is here.',
  'This is the fire station.',
  'I go to the post office.',
  'We sit in the living room.',
];

interface Form {
  name: string;
  skillId: string;
  kind: string;
  selector: string;
  pool: string[];
  stage?: number;
}
const FORMS: Form[] = [
  {
    name: 'fill-pattern',
    skillId: 'en-look-u1-pattern',
    kind: 'fill-pattern',
    selector: '.english-choice:not(.english-picture-choice)',
    pool: WORDS,
  },
  {
    name: 'match-pairs-words',
    skillId: 'en-words-a-d',
    kind: 'match-pairs',
    selector: '.english-pair-word',
    pool: WORDS,
  },
  {
    name: 'sentence-match',
    skillId: 'en-lwb-sentence-match',
    kind: 'match-pairs',
    selector: '.english-pair-word',
    pool: SENTENCES,
    stage: 12,
  },
  {
    name: 'listen-choose-sentence',
    skillId: 'en-listen-sentence',
    kind: 'listen-choose-sentence',
    selector: '.english-sentence-choice',
    pool: SENTENCES,
  },
];

interface Measured {
  bad: string[];
  scroll: number;
  error?: string;
}

/** Put each long text into every button; check each word stays whole inside. */
async function measurePool(page: Page, selector: string, pool: string[]): Promise<Measured> {
  return page.evaluate(
    ([sel, texts]) => {
      const btns = [...document.querySelectorAll(`#english-test-run ${sel}`)] as HTMLElement[];
      if (!btns[0]) return { bad: [], scroll: 0, error: `no ${sel}` };
      const bad: string[] = [];
      const panel = document.getElementById('english-test-run') as HTMLElement;
      let scroll = 0;
      for (const text of texts as string[]) {
        for (const b of btns) {
          const inner = b.querySelector('.english-word') ?? b;
          inner.textContent = text;
        }
        scroll = Math.max(scroll, panel.scrollHeight - panel.clientHeight);
        for (const btn of btns) {
          const box = btn.getBoundingClientRect();
          if (box.height < 43.5) bad.push(`${text}: button ${box.height.toFixed(0)}px tall`);
          const inner = (btn.querySelector('.english-word') ?? btn) as HTMLElement;
          const font = Number.parseFloat(getComputedStyle(inner).fontSize);
          if (font < 13) bad.push(`${text}: font ${font.toFixed(1)} under 13`);
          const node = inner.firstChild;
          if (!node) continue;
          let at = 0;
          for (const word of text.split(' ')) {
            const range = document.createRange();
            range.setStart(node, at);
            range.setEnd(node, at + word.length);
            const rects = [...range.getClientRects()];
            if (rects.length !== 1) bad.push(`${text}: "${word}" split over ${rects.length} lines`);
            else if (rects[0] && (rects[0].left < box.left + 1 || rects[0].right > box.right - 1))
              bad.push(
                `${text}: "${word}" edge ${Math.min(rects[0].left - box.left, box.right - rects[0].right).toFixed(1)}px from button edge`,
              );
            at += word.length + 1;
          }
        }
      }
      return { bad: [...new Set(bad)].slice(0, 8), scroll };
    },
    [selector, pool] as const,
  );
}

async function panelScroll(page: Page): Promise<number> {
  return page.evaluate(() => {
    const panel = document.getElementById('english-test-run') as HTMLElement;
    return panel.scrollHeight - panel.clientHeight;
  });
}

test('long words stay whole in english buttons on phones', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'eight phone sizes set here; one project');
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
  for (const form of FORMS) {
    await page.evaluate(
      ([slot, stage]) => window.__game?.island.startWorkbookScript([slot], 3, stage),
      [{ skillId: form.skillId, kind: form.kind } as EnglishScriptSlot, form.stage ?? 1] as const,
    );
    await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
    expect(await page.evaluate(() => window.__game?.island.state()?.kind)).toBe(form.kind);
    await page.evaluate(() => {
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('layer/run missing');
      for (const panel of layer.querySelectorAll('.island-panel')) if (panel !== el) panel.remove();
      el.className = 'island-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    });
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const base = await panelScroll(page);
      const asking = await measurePool(page, form.selector, form.pool);
      if (asking.error) failures.push(`${form.name} ${w}x${h} asking: ${asking.error}`);
      for (const b of asking.bad) failures.push(`${form.name} ${w}x${h} asking: ${b}`);
      if (asking.scroll > base + 1)
        failures.push(`${form.name} ${w}x${h} asking: scroll ${asking.scroll} over drawn ${base}`);
    }
    // Wrong, then solved: feedback line, then the gloss column narrows the board.
    await page.evaluate(() => {
      const feedback = document.querySelector('#english-test-run .english-feedback');
      if (feedback) feedback.textContent = 'Chưa đúng rồi. Bạn thử lại nhé.';
    });
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      const wrong = await measurePool(page, form.selector, form.pool);
      for (const b of wrong.bad) failures.push(`${form.name} ${w}x${h} wrong: ${b}`);
    }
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
      const feedback = document.querySelector('#english-test-run .english-feedback');
      if (feedback) feedback.textContent = 'Đúng rồi! Giỏi lắm.';
      const next = document.querySelector('#english-test-run .english-next') as HTMLElement | null;
      if (next) next.hidden = false;
    });
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      const solved = await measurePool(page, form.selector, form.pool);
      for (const b of solved.bad) failures.push(`${form.name} ${w}x${h} solved: ${b}`);
    }
    await page.evaluate(() => window.__game?.island.abort());
  }
  console.log(failures.join('\n'));
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
