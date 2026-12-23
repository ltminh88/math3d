// PROBE R1069 (temporary, not committed as-is)
import { type Page, test } from '@playwright/test';
import { answerRight } from './island-run-play-helpers';
import { expect } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer } from './look-wb-variants-helpers';
import { answerWorkbookRight } from './phone-landscape-tap-checks';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: 900_000 });

const FRAMES: [number, number][] = [
  [744,1058],[768,950],[810,1006],[834,1120],[1024,694],[1080,735],[1133,670],[1180,746],[1194,760],[1194,834],[834,1194],
  [375,553],[390,664],[412,839],[412,915],[440,956],[667,331],[740,360],[812,325],[844,340],
];
type Slot = { skillId: string; kind: string; pictureFill?: boolean; trueFalseLayout?: string };
const KINDS: { name: string; stage: number; slot: Slot }[] = [
  { name:'listen-pick-picture', stage:1, slot:{skillId:'en-words-a-d',kind:'listen-pick-picture'} },
  { name:'match-pairs-words', stage:1, slot:{skillId:'en-words-a-d',kind:'match-pairs'} },
  { name:'order-words', stage:2, slot:{skillId:'en-pattern-i-like',kind:'order-words'} },
  { name:'fill-pattern', stage:2, slot:{skillId:'en-look-u1-pattern',kind:'fill-pattern'} },
  { name:'fill-picture', stage:3, slot:{skillId:'en-look-u2-pattern',kind:'fill-pattern',pictureFill:true} },
  { name:'letter-pick', stage:1, slot:{skillId:'en-letters-a-d',kind:'letter-pick'} },
  { name:'trace-letter', stage:1, slot:{skillId:'en-trace-lower',kind:'trace-letter'} },
  { name:'listen-choose-sentence', stage:1, slot:{skillId:'en-listen-sentence',kind:'listen-choose-sentence'} },
  { name:'read-and-answer', stage:15, slot:{skillId:'en-look-read-answer',kind:'read-and-answer'} },
  { name:'same-initial-sound', stage:13, slot:{skillId:'en-initial-sound-match',kind:'same-initial-sound'} },
  { name:'true-false', stage:1, slot:{skillId:'en-lwb-true-false',kind:'true-false'} },
  { name:'true-false-row', stage:1, slot:{skillId:'en-lwb-true-false',kind:'true-false',trueFalseLayout:'row'} },
  { name:'number-pictures', stage:6, slot:{skillId:'en-lwb-picture-order',kind:'number-pictures'} },
  { name:'word-search', stage:13, slot:{skillId:'en-lwb-word-search',kind:'word-search'} },
  { name:'sentence-builder', stage:2, slot:{skillId:'en-lwb-sentence-builder',kind:'sentence-builder'} },
  { name:'place-sticker', stage:2, slot:{skillId:'en-lwb-place-sticker',kind:'place-sticker'} },
  { name:'color-by-text', stage:2, slot:{skillId:'en-lwb-color-by-text',kind:'color-by-text'} },
  { name:'case-pair', stage:4, slot:{skillId:'en-lwb-case-pair',kind:'case-pair'} },
  { name:'spell', stage:9, slot:{skillId:'en-lwb-spell',kind:'order-words'} },
  { name:'sentence-match', stage:12, slot:{skillId:'en-lwb-sentence-match',kind:'match-pairs'} },
];

async function measure(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const run = document.querySelector('.english-run') as HTMLElement;
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const item = run.querySelector('.english-run__item') as HTMLElement;
    for (const el of [run, panel, item]) { el.scrollTop = 0; el.scrollLeft = 0; }
    const vis = (el: Element) => {
      const s = getComputedStyle(el); const b = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0;
    };
    let minFont = 99; let minFontWhat = '';
    let minBtn = 999; let minBtnWhat = '';
    const outside: string[] = []; const clipped: string[] = [];
    const runBox = run.getBoundingClientRect();
    for (const el of run.querySelectorAll<HTMLElement>('*')) {
      if (!vis(el)) continue;
      const b = el.getBoundingClientRect();
      const text = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
      if (text) {
        const f = Number.parseFloat(getComputedStyle(el).fontSize);
        if (f < minFont) { minFont = f; minFontWhat = `${el.className} "${(el.textContent??'').trim().slice(0,30)}"`; }
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden')
          clipped.push(`${el.className} "${(el.textContent??'').trim().slice(0,30)}" ${el.scrollWidth}/${el.clientWidth}`);
      }
      if (el.tagName === 'BUTTON' && !(el as HTMLButtonElement).disabled) {
        const m = Math.min(b.width, b.height);
        if (m < minBtn) { minBtn = m; minBtnWhat = `${el.className} ${Math.round(b.width)}x${Math.round(b.height)} "${(el.textContent??'').trim().slice(0,20)}"`; }
      }
      if ((el.tagName === 'BUTTON' || text) && (b.bottom > runBox.bottom + 1 || b.top < runBox.top - 1 || b.right > innerWidth + 1 || b.left < -1))
        outside.push(`${el.className} [${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}]`);
    }
    let minPic = 999;
    for (const el of run.querySelectorAll('img, svg, .english-picture-emoji')) {
      if (!vis(el)) continue;
      const b = el.getBoundingClientRect();
      minPic = Math.min(minPic, b.width, b.height);
    }
    return {
      scroll: Math.max(run.scrollHeight - run.clientHeight, panel.scrollHeight - panel.clientHeight, item.scrollHeight - item.clientHeight),
      runScroll: run.scrollHeight - run.clientHeight,
      itemScroll: item.scrollHeight - item.clientHeight,
      side: Math.max(run.scrollWidth - run.clientWidth, item.scrollWidth - item.clientWidth),
      minFont, minFontWhat, minBtn: Math.round(minBtn), minBtnWhat,
      minPic: minPic === 999 ? -1 : Math.round(minPic),
      outside: outside.slice(0, 4), clipped: clipped.slice(0, 4),
    };
  });
}

for (const lang of ['vi', 'en'] as const) {
  test(`probe ${lang}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-chromium', 'desktop');
    const press = presser(info);
    if (lang === 'en')
      await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })));
    await bootForWorkbook(page, press, 13);
    expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
    await expect(page.locator('.look-panel')).toBeVisible(); page.setDefaultTimeout(4000);
    const only = process.env.PROBE_KIND;
    for (const k of KINDS) {
      if (only && !only.split(',').some((o) => k.name.includes(o))) continue;
      await page.setViewportSize({ width: 1194, height: 834 });
      await page.evaluate(([slot, stage]) =>
        window.__game?.island.startWorkbookScript(Array.from({length: 3}, () => slot), 7, stage),
        [k.slot, k.stage] as const);
      await page.evaluate(() => {
        const layer = document.querySelector('.level-layer');
        const el = document.getElementById('english-test-run');
        if (!layer || !el) throw new Error('missing');
        for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
        el.className = 'look-panel glass english-panel--asking';
        el.style.cssText = 'z-index: 10000';
        layer.appendChild(el);
      });
      await expect(page.locator('.english-widget')).toBeVisible();
      const got = (await currentAnswer(page))?.kind;
      const rows: string[] = [];
      const sweep = async (state: string) => {
        for (const [w, h] of FRAMES) {
          await page.setViewportSize({ width: w, height: h });
          await page.waitForTimeout(10);
          const m = await measure(page);
          const bad: string[] = [];
          if (m.scroll > 1) bad.push(`scroll${m.scroll}(run${m.runScroll}/item${m.itemScroll})`);
          if (m.side > 1) bad.push(`side${m.side}`);
          if (m.minFont < 13) bad.push(`font${m.minFont} ${m.minFontWhat}`);
          if (m.minBtn < 44) bad.push(`btn${m.minBtn} ${m.minBtnWhat}`);
          if (m.outside.length) bad.push(`out:${m.outside.join(' | ')}`);
          if (m.clipped.length) bad.push(`clip:${m.clipped.join(' | ')}`);
          rows.push(`${w}x${h} ${state}: ${bad.length ? bad.join('; ') : 'ok'} pic${m.minPic}`);
        }
      };
      await sweep('asking');
      // screenshots at two frames
      await page.setViewportSize({ width: 1194, height: 760 });
      await page.screenshot({ path: `~/workspace/r1069-shots/${lang}-${k.name}-1194x760.png`.replace('~', process.env.HOME ?? ''), animations: 'disabled', timeout: 20000 });
      await page.setViewportSize({ width: 667, height: 331 });
      await page.screenshot({ path: `${process.env.HOME}/workspace/r1069-shots/${lang}-${k.name}-667x331.png`, animations: 'disabled', timeout: 20000 });
      await page.setViewportSize({ width: 375, height: 553 });
      await page.screenshot({ path: `${process.env.HOME}/workspace/r1069-shots/${lang}-${k.name}-375x553.png`, animations: 'disabled', timeout: 20000 });
      // hints
      for (let rung = 1; rung <= 3; rung++) {
        const hint = page.locator('.english-hint');
        if (!(await hint.isVisible().catch(() => false))) break;
        const before = await page.evaluate(() => window.__game?.island.state()?.hintRung ?? 0);
        await hint.click({ force: true }).catch(() => undefined);
        await page.waitForTimeout(150);
        const after = await page.evaluate(() => window.__game?.island.state()?.hintRung ?? 0);
        if (after === before) break;
        await sweep(`hint${after}`);
        if (await page.locator('.english-next').isVisible().catch(() => false)) break;
      }
      // wrong then right, when not already solved
      const solved = await page.locator('.english-next').isVisible().catch(() => false);
      if (!solved) {
        await page.setViewportSize({ width: 1194, height: 834 });
        const wrongDone = await tryWrong(page, k.name).catch((e) => `err ${String(e).slice(0,80)}`);
        if (wrongDone === true) await sweep('wrong');
        else rows.push(`wrong: skipped (${wrongDone})`);
        await page.setViewportSize({ width: 1194, height: 834 });
        const rightDone = await tryRight(page, k.name).catch((e) => `err ${String(e).slice(0,120)}`);
        if (rightDone === true) await sweep('solved');
        else rows.push(`solved: skipped (${rightDone})`);
      } else {
        await sweep('solved-by-hint');
      }
      console.log(`\n=== ${lang} ${k.name} (got ${got}) ===\n${rows.join('\n')}`);
    }
  });
}

async function tryWrong(page: Page, name: string): Promise<boolean | string> {
  const exp = await currentAnswer(page);
  if (!exp) return 'no answer';
  const root = page.locator('#english-test-run');
  if ('index' in exp) {
    const choices = root.locator('.english-choice-grid .english-choice, .english-cp-option, .english-vc-scene');
    const n = await choices.count();
    if (n < 2) return 'few choices';
    await choices.nth(exp.index === 0 ? 1 : 0).click({ force: true });
    const check = root.locator('.english-cp-check, .english-vc-check');
    if (await check.isVisible().catch(() => false)) await check.click({ force: true });
    await page.waitForTimeout(300);
    return true;
  }
  if (exp.kind === 'true-false') {
    await root.locator(`.english-tf-choice[data-tf="${!exp.value}"]`).click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  if (exp.kind === 'match-pairs' && exp.pairs.length >= 2) {
    await root.locator('.english-pair-word').filter({ hasText: exp.pairs[0]!.word }).first().click({ force: true });
    await root.locator(`.english-pair-picture[aria-label="${exp.pairs[1]!.word}"]`).click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  if (exp.kind === 'order-words' || exp.kind === 'sentence-builder') {
    const cards = exp.kind === 'order-words' ? [...exp.words] : [...exp.cards];
    const order = [cards[1], cards[0], ...cards.slice(2)].filter(Boolean) as string[];
    for (const c of order)
      await root.locator('.english-bank .english-tile:not([disabled])')
        .filter({ hasText: new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().click({ force: true });
    await root.locator('.english-check, .english-sb-check').first().click({ force: true });
    await page.waitForTimeout(300);
    // clear slots for the right attempt
    const slots = root.locator('.english-slot .english-tile, .english-sb-slots .english-tile');
    for (let i = (await slots.count()) - 1; i >= 0; i--) await slots.nth(i).click({ force: true }).catch(() => undefined);
    return true;
  }
  if (exp.kind === 'same-initial-sound') {
    for (const w of exp.words)
      await root.getByRole('button', { name: w, exact: true }).click({ force: true }).catch(() => undefined);
    // also tap a wrong one if present: tap first unselected picture button then check
    await root.locator('.english-check').click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  if (exp.kind === 'number-pictures') {
    const order = [...exp.order].reverse();
    for (const i of order) await root.locator(`.english-np-picture[data-picture-index="${i}"]`).click({ force: true });
    await root.locator('.english-np-check').click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  if (exp.kind === 'place-sticker') {
    await root.locator(`.english-ps-sticker[data-sticker-index="${exp.sticker}"]`).click({ force: true });
    const places = root.locator('.english-ps-place');
    await places.nth(exp.place === 0 ? 1 : 0).click({ force: true });
    await root.locator('.english-ps-check').click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  if (exp.kind === 'color-by-text') {
    const sw = root.locator('.english-cbt-swatch');
    await sw.nth(exp.color === 0 ? 1 : 0).click({ force: true });
    await root.locator(`.english-cbt-object[data-object-index="${exp.object}"]`).click({ force: true });
    await root.locator('.english-cbt-check').click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  if (exp.kind === 'word-search') {
    const w = exp.words[0]!;
    await root.locator(`.english-ws-cell[data-cell="${w.from}"]`).click({ force: true });
    const cells = root.locator('.english-ws-cell');
    await cells.nth((w.to + 1) % (await cells.count())).click({ force: true });
    await page.waitForTimeout(300); return true;
  }
  return `no wrong for ${name}`;
}

async function tryRight(page: Page, name: string): Promise<boolean | string> {
  const exp = await currentAnswer(page);
  if (!exp) return 'no answer';
  const root = page.locator('#english-test-run');
  const press = async (t: import('@playwright/test').Locator) => { await t.click({ force: true }); };
  try {
    if (['true-false','number-pictures','place-sticker','color-by-text','case-pair','fill-pattern'].includes(exp.kind) ||
        (exp.kind === 'match-pairs' && name === 'sentence-match') ||
        (exp.kind === 'order-words' && name === 'spell')) {
      await answerWorkbookRight(page, root, press);
    } else if (exp.kind === 'word-search') {
      for (const { from, to } of exp.words) {
        await root.locator(`.english-ws-cell[data-cell="${from}"]`).click({ force: true });
        await root.locator(`.english-ws-cell[data-cell="${to}"]`).click({ force: true });
      }
      await expect(root.locator('.english-next')).toBeVisible();
    } else if (exp.kind === 'sentence-builder') {
      for (const c of exp.cards)
        await root.locator('.english-bank .english-tile:not([disabled])')
          .filter({ hasText: new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().click({ force: true });
      await root.locator('.english-sb-check').click({ force: true });
      await expect(root.locator('.english-next')).toBeVisible();
    } else {
      await answerRight(page, false);
    }
  } catch (e) {
    return `err ${String(e).slice(0, 160)}`;
  }
  await page.waitForTimeout(200);
  return true;
}
