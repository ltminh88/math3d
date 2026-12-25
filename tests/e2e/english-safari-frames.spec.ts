// English kinds on frames with the Safari bar: iPad and phone sizes the
// older no-scroll specs never measured (their frames have no browser
// chrome). Every kind (plus the spelling, picture-fill, sentence-match
// and true/false-row variants and a faked value-check pack) is measured
// asking and solved at every frame, and at the tight frames also after
// each hint rung and after a wrong try, in both UI languages. A solved
// question shows the meanings of its words as well: on an iPad they once
// lay over the remark and the buttons. One question of each kind; the
// longest readings: english-long-questions-on-low-phones.spec.ts.
// Faults: scrolling, sideways overflow, text under 13 px, buttons under
// 44 px, content outside the run, clipped words, tiny pictures.
// Word-search and sentence-builder on a short phone landscape (and
// word-search on the shortest portrait) scroll inside the item area by
// design — their cells keep the 44 px floor — so there only the run,
// header, feedback and footer must stay whole. One project; the kinds
// are split into groups so each test stays well under four minutes.
import { type Locator, type Page, test } from '@playwright/test';
import { overlapFaults } from './english-overlap-measure';
import { pinDraws } from './english-run-in-level-panel';
import { answerRight } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer } from './look-wb-variants-helpers';
import { answerWorkbookRight } from './phone-landscape-tap-checks';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

type Frame = readonly [number, number];
interface Device {
  name: string;
  /** Where the buttons are pressed; the measuring frames follow. */
  press: Frame;
  frames: readonly Frame[];
  tight: ReadonlySet<string>;
}
const DEVICES: readonly Device[] = [
  {
    name: 'phones',
    press: [412, 915],
    frames: [
      [375, 553],
      [390, 664],
      [412, 839],
      [412, 915],
      [440, 956],
      [667, 331],
      [740, 360],
      [800, 360],
      [812, 325],
      [844, 340],
      [874, 352],
    ],
    tight: new Set(['375x553', '667x331', '800x360', '812x325', '844x340', '874x352']),
  },
  {
    name: 'iPads',
    press: [1194, 834],
    frames: [
      [1194, 834],
      [1080, 810],
      [1024, 768],
      [1133, 744],
      [1180, 713],
      [1080, 702],
      [1024, 661],
      [1133, 637],
      [1366, 910],
      [744, 1058],
      [768, 917],
      [1024, 1292],
    ],
    tight: new Set(['1024x661', '1133x637', '768x917']),
  },
];

type Slot = {
  skillId: string;
  kind: string;
  pictureFill?: boolean;
  trueFalseLayout?: 'row';
  valueCheckUnit?: number;
  ownFallback?: { skillId: string; kind: string };
};
interface KindCase {
  name: string;
  stage: number;
  slot: Slot;
}
const GROUPS: KindCase[][] = [
  [
    {
      name: 'listen-pick-picture',
      stage: 1,
      slot: { skillId: 'en-words-a-d', kind: 'listen-pick-picture' },
    },
    { name: 'match-pairs-words', stage: 1, slot: { skillId: 'en-words-a-d', kind: 'match-pairs' } },
    { name: 'order-words', stage: 1, slot: { skillId: 'en-pattern-i-like', kind: 'order-words' } },
    {
      name: 'fill-pattern',
      stage: 1,
      slot: { skillId: 'en-look-u1-pattern', kind: 'fill-pattern' },
    },
  ],
  [
    {
      name: 'fill-picture',
      stage: 3,
      slot: { skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true },
    },
    { name: 'letter-pick', stage: 1, slot: { skillId: 'en-letters-a-d', kind: 'letter-pick' } },
    { name: 'trace-letter', stage: 1, slot: { skillId: 'en-trace-lower', kind: 'trace-letter' } },
    {
      name: 'listen-choose-sentence',
      stage: 1,
      slot: { skillId: 'en-listen-sentence', kind: 'listen-choose-sentence' },
    },
  ],
  [
    {
      name: 'read-and-answer',
      stage: 15,
      slot: { skillId: 'en-look-read-answer', kind: 'read-and-answer' },
    },
    {
      name: 'same-initial-sound',
      stage: 13,
      slot: { skillId: 'en-initial-sound-match', kind: 'same-initial-sound' },
    },
    { name: 'true-false', stage: 1, slot: { skillId: 'en-lwb-true-false', kind: 'true-false' } },
    {
      name: 'true-false-row',
      stage: 1,
      slot: { skillId: 'en-lwb-true-false', kind: 'true-false', trueFalseLayout: 'row' },
    },
  ],
  [
    {
      name: 'number-pictures',
      stage: 6,
      slot: { skillId: 'en-lwb-picture-order', kind: 'number-pictures' },
    },
    {
      name: 'word-search',
      stage: 13,
      slot: { skillId: 'en-lwb-word-search', kind: 'word-search' },
    },
    {
      name: 'sentence-builder',
      stage: 2,
      slot: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
    },
    {
      name: 'place-sticker',
      stage: 2,
      slot: { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' },
    },
  ],
  [
    {
      name: 'color-by-text',
      stage: 2,
      slot: { skillId: 'en-lwb-color-by-text', kind: 'color-by-text' },
    },
    { name: 'case-pair', stage: 4, slot: { skillId: 'en-lwb-case-pair', kind: 'case-pair' } },
    { name: 'spell', stage: 9, slot: { skillId: 'en-lwb-spell', kind: 'order-words' } },
    {
      name: 'sentence-match',
      stage: 12,
      slot: { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
    },
    {
      name: 'value-check',
      stage: 2,
      slot: {
        skillId: 'en-lwb-value-check',
        kind: 'value-check',
        valueCheckUnit: 1,
        ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
      },
    },
  ],
];

const FAKE_PACK = {
  version: 1,
  book: 'look-wb',
  itemStages: Array.from({ length: 12 }, () => 2),
  items: Array.from({ length: 12 }, () => ({
    kind: 'value-check',
    skillId: 'en-lwb-value-check',
    source: 'pack',
    key: 'look-wb.value.1',
    unit: 1,
    sentence: 'The placeholder sentence is here now.',
    gloss: 'Nghĩa giữ chỗ cho bài kiểm tra này',
    clipId: 'look-wb-value-u1',
    clip: 'data:audio/mpeg;base64,AAAA',
  })),
};

interface Measured {
  runScroll: number;
  itemScroll: number;
  side: number;
  minFont: number;
  minFontWhat: string;
  minBtn: number;
  minBtnWhat: string;
  minPic: number;
  outside: string[];
  clipped: string[];
  fixedOutside: string[];
  cueSeen: boolean;
  listenSeen: boolean | null;
  listenH: number;
  correctSeen: boolean | null;
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const run = document.querySelector('.english-run') as HTMLElement;
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const item = run.querySelector('.english-run__item') as HTMLElement;
    for (const el of [run, panel, item]) {
      el.scrollTop = 0;
      el.scrollLeft = 0;
    }
    const vis = (el: Element) => {
      const s = getComputedStyle(el);
      const b = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0;
    };
    let minFont = 99;
    let minFontWhat = '';
    let minBtn = 999;
    let minBtnWhat = '';
    const outside: string[] = [];
    const clipped: string[] = [];
    const fixedOutside: string[] = [];
    const runBox = run.getBoundingClientRect();
    for (const el of run.querySelectorAll<HTMLElement>('*')) {
      if (!vis(el)) continue;
      const b = el.getBoundingClientRect();
      const text = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
      if (text) {
        const f = Number.parseFloat(getComputedStyle(el).fontSize);
        if (f < minFont) {
          minFont = f;
          minFontWhat = `${el.className} "${(el.textContent ?? '').trim().slice(0, 30)}"`;
        }
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden')
          clipped.push(`${el.className} "${(el.textContent ?? '').trim().slice(0, 30)}"`);
      }
      if (el.tagName === 'BUTTON' && !(el as HTMLButtonElement).disabled) {
        const m = Math.min(b.width, b.height);
        if (m < minBtn) {
          minBtn = m;
          minBtnWhat = `${el.className} ${Math.round(b.width)}x${Math.round(b.height)}`;
        }
      }
      if (
        (el.tagName === 'BUTTON' || text) &&
        (b.bottom > runBox.bottom + 1 ||
          b.top < runBox.top - 1 ||
          b.right > innerWidth + 1 ||
          b.left < -1)
      )
        outside.push(
          `${el.className} [${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}]`,
        );
    }
    for (const sel of [
      '.english-run__header',
      '.english-feedback',
      '.english-run__footer',
      '.english-next',
      '.english-hint',
    ]) {
      for (const el of run.querySelectorAll(sel)) {
        if (!vis(el)) continue;
        const b = el.getBoundingClientRect();
        if (b.bottom > innerHeight + 1 || b.top < -1 || b.right > innerWidth + 1 || b.left < -1)
          fixedOutside.push(
            `${sel} [${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}]`,
          );
      }
    }
    let minPic = 999;
    for (const el of run.querySelectorAll('img, .english-picture-emoji')) {
      // The sticker put down only repeats the one in the tray, small in the corner of its place.
      if (!vis(el) || el.closest('.english-ps-placed')) continue;
      const b = el.getBoundingClientRect();
      minPic = Math.min(minPic, Math.max(b.width, b.height));
    }
    return {
      runScroll: Math.max(
        run.scrollHeight - run.clientHeight,
        panel.scrollHeight - panel.clientHeight,
      ),
      itemScroll: item.scrollHeight - item.clientHeight,
      side: Math.max(run.scrollWidth - run.clientWidth, item.scrollWidth - item.clientWidth),
      minFont,
      minFontWhat,
      minBtn: Math.round(minBtn),
      minBtnWhat,
      minPic: minPic === 999 ? -1 : Math.round(minPic),
      cueSeen: [...run.querySelectorAll('.english-cue')].some((el) => vis(el)),
      listenSeen: run.querySelector('.english-listen')
        ? vis(run.querySelector('.english-listen') as Element)
        : null,
      listenH: Math.round(
        run.querySelector('.english-listen')?.getBoundingClientRect().height ?? 0,
      ),
      correctSeen: run.querySelector('.correct')
        ? [...run.querySelectorAll('.correct')].some((el) => vis(el))
        : null,
      outside: outside.slice(0, 3),
      clipped: clipped.slice(0, 3),
      fixedOutside,
    };
  });
}

/** A phone without a browser bar keeps the layout it has long had: cards of 64 px or more, for which
 *  the instruction (and on some boards the listen button) gives up its line. */
const boardTakesTheCueLine = (name: string, h: number): boolean =>
  h > 359 &&
  h <= 520 &&
  [
    'order-words',
    'spell',
    'sentence-builder',
    'match-pairs-words',
    'sentence-match',
    'number-pictures',
  ].includes(name);

const itemScrollByDesign = (name: string, w: number, h: number): boolean =>
  (name === 'word-search' && (h <= 520 || (w === 375 && h === 553))) ||
  (name === 'sentence-builder' && h <= 520);

const RUNS = DEVICES.flatMap((device) => (['vi', 'en'] as const).map((lang) => ({ device, lang })));
for (const { device, lang } of RUNS) {
  GROUPS.forEach((group, gi) => {
    test(`safari frames ${device.name} ${lang} group ${gi + 1}: ${group.map((k) => k.name).join(', ')}`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'desktop-chromium', 'resized frames run on desktop');
      const press = presser(info);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await pinDraws(page);
      if (lang === 'en')
        await page.addInitScript(() =>
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
        );
      await page.route('**/api/english-pack', async (route) => {
        const body = (route.request().postDataJSON() ?? {}) as { passphrase?: string };
        if (body.passphrase === 'gia-dinh')
          await route.fulfill({ status: 200, json: { ok: true, pack: FAKE_PACK } });
        else await route.fulfill({ status: 401, json: { ok: false, error: 'bad-passphrase' } });
      });
      await bootForWorkbook(page, press, 13);
      expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
      await expect(page.locator('.look-panel')).toBeVisible();
      page.setDefaultTimeout(8000);
      const failures: string[] = [];
      let states = 0;

      for (const k of group) {
        await page.setViewportSize({ width: device.press[0], height: device.press[1] });
        await page.evaluate(
          ([slot, stage]) =>
            window.__game?.island.startWorkbookScript(
              Array.from({ length: 3 }, () => slot) as never,
              7,
              stage,
            ),
          [k.slot, k.stage] as const,
        );
        await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
        if (k.name === 'value-check') await openValueCheck(page, press);
        await page.evaluate(() => {
          const layer = document.querySelector('.level-layer');
          const el = document.getElementById('english-test-run');
          if (!layer || !el) throw new Error('level layer or test run missing');
          for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
          el.className = 'look-panel glass english-panel--asking';
          el.style.cssText = 'z-index: 10000';
          layer.appendChild(el);
        });
        await expect(page.locator(`.english-widget[data-kind="${k.slot.kind}"]`)).toBeVisible();

        const sweep = async (state: string, tightOnly: boolean) => {
          for (const [w, h] of device.frames) {
            const label = `${w}x${h}`;
            if (tightOnly && !device.tight.has(label)) continue;
            await page.setViewportSize({ width: w, height: h });
            const m = await measure(page);
            states += 1;
            const at = `${lang} ${k.name} ${label} ${state}`;
            const itemOk = itemScrollByDesign(k.name, w, h);
            if (m.runScroll > 1) failures.push(`${at}: run scrolls ${m.runScroll}px`);
            if (!itemOk && m.itemScroll > 1) failures.push(`${at}: item scrolls ${m.itemScroll}px`);
            if (m.side > 1) failures.push(`${at}: sideways ${m.side}px`);
            if (m.minFont < 13) failures.push(`${at}: font ${m.minFont}px ${m.minFontWhat}`);
            if (m.minBtn < 44) failures.push(`${at}: button ${m.minBtn}px ${m.minBtnWhat}`);
            if (m.minPic >= 0 && m.minPic < 24) failures.push(`${at}: picture ${m.minPic}px`);
            if (!itemOk) for (const o of m.outside) failures.push(`${at}: outside ${o}`);
            for (const o of m.fixedOutside) failures.push(`${at}: fixed outside ${o}`);
            for (const c of m.clipped) failures.push(`${at}: clipped ${c}`);
            if (state !== 'solved' && !boardTakesTheCueLine(k.name, h)) {
              if (!m.cueSeen) failures.push(`${at}: cue hidden`);
              if (m.listenSeen === false) failures.push(`${at}: listen button hidden`);
            }
            if (state !== 'solved' && m.listenSeen && m.listenH < 44)
              failures.push(`${at}: listen button ${m.listenH}px`);
            if (state === 'solved' && m.correctSeen === false)
              failures.push(`${at}: correct answer hidden`);
            for (const o of await overlapFaults(page)) failures.push(`${at}: ${o}`);
          }
        };

        await sweep('asking', false);
        for (let rung = 1; rung <= 3; rung++) {
          const hint = page.locator('.english-hint');
          if (!(await hint.isVisible().catch(() => false))) break;
          const before = await page.evaluate(() => window.__game?.island.state()?.hintRung ?? 0);
          await page.setViewportSize({ width: device.press[0], height: device.press[1] });
          await pressIfItCan(hint);
          await page.waitForTimeout(150);
          const after = await page.evaluate(() => window.__game?.island.state()?.hintRung ?? 0);
          if (after === before) break;
          await sweep(`hint${after}`, true);
          if (
            await page
              .locator('.english-next')
              .isVisible()
              .catch(() => false)
          )
            break;
        }
        if (
          !(await page
            .locator('.english-next')
            .isVisible()
            .catch(() => false))
        ) {
          await page.setViewportSize({ width: device.press[0], height: device.press[1] });
          const remark = page.locator('#english-test-run .english-feedback');
          const said = await remark.textContent();
          if (await tryWrong(page, k.name)) {
            expect(await remark.textContent(), `${k.name}: the wrong try was taken`).not.toBe(said);
            await sweep('wrong', true);
          }
          // Solve a fresh copy of the same seeded item: a wrong try can
          // leave selections toggled on some boards.
          await page.setViewportSize({ width: device.press[0], height: device.press[1] });
          await page.evaluate(
            ([slot, stage]) =>
              window.__game?.island.startWorkbookScript(
                Array.from({ length: 3 }, () => slot) as never,
                7,
                stage,
              ),
            [k.slot, k.stage] as const,
          );
          await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
          if (k.name === 'value-check') await openValueCheck(page, press);
          await page.evaluate(() => {
            const layer = document.querySelector('.level-layer');
            const el = document.getElementById('english-test-run');
            if (!layer || !el) throw new Error('level layer or test run missing');
            for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
            el.className = 'look-panel glass english-panel--asking';
            el.style.cssText = 'z-index: 10000';
            layer.appendChild(el);
          });
          await tryRight(page, k.name);
          await sweep('solved', false);
        } else {
          await sweep('solved', false);
        }
      }
      console.log(
        `safari frames ${device.name} ${lang} group ${gi + 1}: ${states} states, ${failures.length} faults`,
      );
      expect(errors).toEqual([]);
      expect(failures).toEqual([]);
    });
  });
}

/** A press as a child makes it: it waits for a button that has just come up under the finger, and
 *  one that is switched off takes none. */
async function pressIfItCan(target: Locator): Promise<void> {
  if (await target.evaluate((el) => (el as HTMLButtonElement).disabled === true)) return;
  await target.click();
}

async function openValueCheck(page: Page, press: (t: Locator) => Promise<void>): Promise<void> {
  const root = page.locator('#english-test-run');
  await press(root.getByRole('button', { name: /Phụ huynh|Parent/ }));
  await expect(page.locator('.english-unlock-dialog')).toBeVisible();
  await page.locator('.english-unlock-dialog__input').fill('gia-dinh');
  await press(page.getByRole('button', { name: /Mở khóa|Unlock/ }));
  const builder = await currentAnswer(page);
  if (builder?.kind !== 'sentence-builder') throw new Error('no sentence-builder fallback');
  for (const card of builder.cards)
    await press(
      root
        .locator('.english-bank .english-tile:not([disabled])')
        .filter({ hasText: new RegExp(`^${escapeRe(card)}$`) })
        .first(),
    );
  await press(root.locator('.english-sb-check'));
  await press(root.locator('.english-next'));
  await expect(root.locator('.english-widget[data-kind="value-check"]')).toBeVisible();
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The first answer the child can still choose, leaving out the right one: a hint may have taken
 *  one away. */
async function firstLeft(answers: Locator, right = -1): Promise<Locator | null> {
  const usable = await answers.evaluateAll((all) =>
    all.map((b) => !(b as HTMLButtonElement).disabled),
  );
  const at = usable.findIndex((can, i) => can && i !== right);
  return at < 0 ? null : answers.nth(at);
}

async function tryWrong(page: Page, name: string): Promise<boolean> {
  const exp = await currentAnswer(page);
  if (!exp) return false;
  const root = page.locator('#english-test-run');
  const tap = pressIfItCan;
  if ('index' in exp) {
    const choices = root.locator(
      '.english-choice-grid .english-choice, .english-cp-option, .english-vc-scene',
    );
    const wrong = await firstLeft(choices, exp.index);
    if (!wrong) return false;
    await tap(wrong);
    const check = root.locator('.english-cp-check, .english-vc-check');
    if (await check.isVisible().catch(() => false)) await tap(check);
  } else if (exp.kind === 'true-false') {
    await tap(root.locator(`.english-tf-choice[data-tf="${!exp.value}"]`));
  } else if (exp.kind === 'match-pairs') {
    // A hint joins a pair: the wrong try takes two that are still apart.
    const picture = (word: string) => root.locator(`.english-pair-picture[aria-label="${word}"]`);
    const apart: string[] = [];
    for (const { word } of exp.pairs) if (await firstLeft(picture(word))) apart.push(word);
    const [word, other] = apart;
    if (!word || !other) return false;
    await tap(root.locator('.english-pair-word').filter({ hasText: word }).first());
    await tap(picture(other));
  } else if (exp.kind === 'order-words' || exp.kind === 'sentence-builder') {
    await clearSlots(page);
    const cards = exp.kind === 'order-words' ? [...exp.words] : [...exp.cards];
    if (cards.length < 2) return false;
    for (const c of [cards[1], cards[0], ...cards.slice(2)] as string[])
      await tap(
        root
          .locator('.english-bank .english-tile:not([disabled])')
          .filter({ hasText: new RegExp(`^${escapeRe(c)}$`) })
          .first(),
      );
    await tap(root.locator('.english-check, .english-sb-check').first());
    await page.waitForTimeout(250);
    const slots = root.locator('.english-slot .english-tile, .english-sb-slots .english-tile');
    for (let i = (await slots.count()) - 1; i >= 0; i--) await tap(slots.nth(i));
    return true;
  } else if (exp.kind === 'same-initial-sound') {
    const picture = await firstLeft(root.locator('.english-initial-sound-grid button'));
    if (!picture) return false;
    await tap(picture);
    await tap(root.locator('.english-check'));
  } else if (exp.kind === 'number-pictures') {
    for (const i of [...exp.order].reverse())
      await tap(root.locator(`.english-np-picture[data-picture-index="${i}"]`));
    await tap(root.locator('.english-np-check'));
  } else if (exp.kind === 'place-sticker') {
    await tap(root.locator(`.english-ps-sticker[data-sticker-index="${exp.sticker}"]`));
    await tap(root.locator('.english-ps-place').nth(exp.place === 0 ? 1 : 0));
    await tap(root.locator('.english-ps-check'));
  } else if (exp.kind === 'color-by-text') {
    await tap(root.locator('.english-cbt-swatch').nth(exp.color === 0 ? 1 : 0));
    await tap(root.locator(`.english-cbt-object[data-object-index="${exp.object}"]`));
    await tap(root.locator('.english-cbt-check'));
  } else if (exp.kind === 'word-search') {
    const w = exp.words[0];
    if (!w) return false;
    await tap(root.locator(`.english-ws-cell[data-cell="${w.from}"]`));
    const cells = root.locator('.english-ws-cell');
    await tap(cells.nth((w.to + 1) % (await cells.count())));
  } else {
    return false;
  }
  await page.waitForTimeout(250);
  return (
    !(await root
      .locator('.english-next')
      .isVisible()
      .catch(() => false)) || name === 'same-initial-sound'
  );
}

async function clearSlots(page: Page): Promise<void> {
  const slots = page.locator(
    '#english-test-run .english-slot .english-tile, #english-test-run .english-sb-slots .english-tile',
  );
  for (let i = (await slots.count()) - 1; i >= 0; i--) await pressIfItCan(slots.nth(i));
}

async function tryRight(page: Page, name: string): Promise<void> {
  const exp = await currentAnswer(page);
  if (!exp) throw new Error('no answer');
  const root = page.locator('#english-test-run');
  const press = pressIfItCan;
  if (exp.kind === 'order-words' || exp.kind === 'sentence-builder') await clearSlots(page);
  if (
    [
      'true-false',
      'number-pictures',
      'place-sticker',
      'color-by-text',
      'case-pair',
      'fill-pattern',
    ].includes(exp.kind) ||
    (exp.kind === 'match-pairs' && name === 'sentence-match') ||
    (exp.kind === 'order-words' && name === 'spell')
  ) {
    await answerWorkbookRight(page, root, press);
  } else if (exp.kind === 'match-pairs') {
    for (const pair of exp.pairs) {
      const wordBtn = root
        .locator('.english-pair-word')
        .filter({ hasText: new RegExp(`^${escapeRe(pair.word)}$`) })
        .first();
      if (await wordBtn.isDisabled().catch(() => false)) continue;
      await press(
        root
          .locator('.english-pair-word:not([disabled])')
          .filter({ hasText: new RegExp(`^${escapeRe(pair.word)}$`) })
          .first(),
      );
      await press(root.locator(`.english-pair-picture[aria-label="${pair.word}"]`));
    }
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'word-search') {
    for (const { from, to } of exp.words) {
      await press(root.locator(`.english-ws-cell[data-cell="${from}"]`));
      await press(root.locator(`.english-ws-cell[data-cell="${to}"]`));
    }
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'sentence-builder') {
    for (const c of exp.cards)
      await press(
        root
          .locator('.english-bank .english-tile:not([disabled])')
          .filter({ hasText: new RegExp(`^${escapeRe(c)}$`) })
          .first(),
      );
    await press(root.locator('.english-sb-check'));
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'value-check') {
    await press(root.locator('.english-vc-scene').nth(exp.index));
    await press(root.locator('.english-vc-check'));
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'same-initial-sound') {
    for (const w of exp.words) await press(root.getByRole('button', { name: w, exact: true }));
    await press(root.locator('.english-check'));
    await expect(root.locator('.english-next')).toBeVisible();
  } else {
    await answerRight(page, false);
  }
  await page.waitForTimeout(200);
}
