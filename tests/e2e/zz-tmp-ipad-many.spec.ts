// Temporary probe: many real questions of every kind in the level panel, asking and solved.
import { appendFileSync, readFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { presser } from './two-profiles-stand-in';
import { setFrame } from './zz-tmp-notch';

const FRAMES = (process.env.FR ?? '1133x637').split(',').map((f) => f.split('x').map(Number) as [number, number]);
const CEC = ['a-d', 'e-h', 'i-l', 'm-p', 'q-t', 'u-x', 'y-z'];
const LOOK = Array.from({ length: 12 }, (_, i) => i + 1);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
type Case = { name: string; skillId: string; kind: string; stage: number; [more: string]: unknown };
const wb = (name: string, skillId: string, kind: string, stages: number[], more = {}): Case[] =>
  stages.map((stage) => ({ name, skillId, kind, stage, ...more }));
const CASES: Case[] = [
  ...wb('number-pictures', 'en-lwb-picture-order', 'number-pictures', range(1, 18)),
  ...wb('word-search', 'en-lwb-word-search', 'word-search', range(1, 18)),
  ...wb('place-sticker', 'en-lwb-place-sticker', 'place-sticker', range(1, 18)),
  ...wb('color-by-text', 'en-lwb-color-by-text', 'color-by-text', range(1, 18)),
  ...wb('case-pair', 'en-lwb-case-pair', 'case-pair', [4, 8, 12, 16]),
  ...wb('spell', 'en-lwb-spell', 'order-words', range(1, 18)),
  ...wb('sentence-match', 'en-lwb-sentence-match', 'match-pairs', range(1, 18)),
  ...wb('sentence-builder', 'en-lwb-sentence-builder', 'sentence-builder', range(1, 18)),
  ...wb('true-false', 'en-lwb-true-false', 'true-false', range(1, 18)),
  ...wb('true-false-row', 'en-lwb-true-false', 'true-false', range(1, 18), { trueFalseLayout: 'row' }),
  ...LOOK.map((u) => ({ name: 'order-words', skillId: `en-look-u${u}-pattern`, kind: 'order-words', stage: 18 })),
  ...LOOK.map((u) => ({ name: 'fill-pattern', skillId: `en-look-u${u}-pattern`, kind: 'fill-pattern', stage: 18 })),
  ...[1, 2, 5, 6].map((u) => ({ name: 'picture-fill', skillId: `en-look-u${u}-pattern`, kind: 'fill-pattern', stage: u + 1, pictureFill: true })),
  ...LOOK.map((u) => ({ name: 'match', skillId: `en-look-u${u}-words`, kind: 'match-pairs', stage: 18 })),
  ...LOOK.map((u) => ({ name: 'listen-pick', skillId: `en-look-u${u}-words`, kind: 'listen-pick-picture', stage: 18 })),
  ...CEC.map((b) => ({ name: 'match', skillId: `en-words-${b}`, kind: 'match-pairs', stage: 18 })),
  ...CEC.map((b) => ({ name: 'listen-pick', skillId: `en-words-${b}`, kind: 'listen-pick-picture', stage: 18 })),
  ...CEC.map((b) => ({ name: 'letter-pick', skillId: `en-letters-${b}`, kind: 'letter-pick', stage: 18 })),
  ...wb('listen-sentence', 'en-look-listen-sentence', 'listen-choose-sentence', range(2, 18)),
  ...wb('read-and-answer', 'en-look-read-answer', 'read-and-answer', range(2, 18)),
  ...wb('first-sound', 'en-initial-sound-match', 'same-initial-sound', range(5, 18)),
];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : undefined;
for (const lang of (process.env.LANGS ?? 'vi').split(',')) {
  for (const name of [...new Set(CASES.map((c) => c.name))].filter((n) => !ONLY || ONLY.includes(n))) {
    test(`many ${lang} ${name}`, async ({ page }, info) => {
      test.setTimeout(SLOW_TEST_MS);
      if (lang === 'en') await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })));
      await bootForWorkbook(page, presser(info), 16);
      await page.evaluate(() => window.__game?.enterLevel('look' as never));
      await page.locator('.look-panel').first().waitFor();
      if (process.env.CSS) await page.addStyleTag({ content: readFileSync(process.env.CSS, 'utf8') });
      for (const [w, h] of FRAMES) {
        await setFrame(page, w, h);
        const rows = await page.evaluate(
          async ({ cases, seeds, hold }) => {
            const out: unknown[] = [];
            const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
            const layer = document.querySelector('.level-layer') as HTMLElement;
            const read = (c: Record<string, unknown>, seed: number, state: string) => {
              const run = document.querySelector('#english-test-run .english-run') as HTMLElement;
              const panel = document.getElementById('english-test-run') as HTMLElement;
              const item = run.querySelector('.english-run__item') as HTMLElement;
              const broken: string[] = [];
              const walker = document.createTreeWalker(run, NodeFilter.SHOW_TEXT);
              let font = 99;
              let what = '';
              for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                const el = n.parentElement as HTMLElement;
                const st = getComputedStyle(el);
                if (st.visibility === 'hidden' || el.getClientRects().length === 0) continue;
                const text = n.textContent ?? '';
                for (const m of text.matchAll(/\S+/g)) {
                  const range = document.createRange();
                  range.setStart(n, m.index ?? 0);
                  range.setEnd(n, (m.index ?? 0) + m[0].length);
                  const tops = new Set([...range.getClientRects()].map((b) => Math.round(b.top / 4)));
                  if (tops.size > 1) broken.push(m[0]);
                  const box = range.getBoundingClientRect();
                  const btn = el.closest('button')?.getBoundingClientRect();
                  if (btn && !el.closest('.english-picture-emoji') && (box.left < btn.left - 1 || box.right > btn.right + 1 || box.top < btn.top - 2 || box.bottom > btn.bottom + 2)) broken.push(`OUT ${m[0]}`);
                }
                const size = Number.parseFloat(st.fontSize);
                if (/[a-zA-Z]/.test(text) && size < font) { font = size; what = `${el.className} ${text.slice(0, 20)}`; }
              }
              const check = run.querySelector<HTMLButtonElement>('.english-check');
              const cr = check && check.getClientRects().length ? check.getBoundingClientRect() : null;
              const ir = item.getBoundingClientRect();
              const cut = cr ? Math.round(Math.max(0, cr.bottom - ir.bottom, ir.top - cr.top)) : 0;
              out.push({ cut, on: Boolean(cr && check && !check.disabled), name: c.name, skill: c.skillId, stage: c.stage, seed, state, run: Math.max(run.scrollHeight - run.clientHeight, panel.scrollHeight - panel.clientHeight), item: item.scrollHeight - item.clientHeight, side: item.scrollWidth - item.clientWidth, broken: broken.slice(0, 3), font, what, text: (item.innerText ?? '').replace(/\s+/g, ' ').slice(0, 160) });
            };
            for (const c of cases)
              for (const seed of seeds) {
                const { name: _n, stage, ...slot } = c;
                try {
                  window.__game?.island.startWorkbookScript([slot] as never, seed, stage as number);
                } catch (e) {
                  out.push({ name: c.name, skill: c.skillId, stage, error: String(e) });
                  continue;
                }
                for (let i = 0; i < 40 && !document.querySelector('#english-test-run .english-widget'); i++) await frame();
                const el = document.getElementById('english-test-run');
                if (!el || !el.querySelector('.english-widget')) { out.push({ name: c.name, skill: c.skillId, stage, error: 'no widget' }); continue; }
                for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
                el.className = 'look-panel glass english-panel--asking';
                el.style.cssText = 'z-index: 10000';
                layer.appendChild(el);
                await frame();
                const got = (el.querySelector('.english-widget') as HTMLElement).dataset.kind;
                if (got !== c.kind) { out.push({ name: c.name, skill: c.skillId, stage, error: `got ${got}` }); continue; }
                read(c, seed, 'asking');
                if (hold === 'asking') continue;
                // biome-ignore lint/suspicious/noExplicitAny: a probe
                const exp = window.__game?.island.currentAnswer() as any;
                const q = (s: string) => [...el.querySelectorAll<HTMLButtonElement>(s)];
                const tile = (t: string) => q('.english-bank .english-tile:not([disabled])').find((b) => (b.textContent ?? '').trim() === t)?.click();
                if (hold === 'told') {
                  const rot = <T,>(a: T[], n: number) => [...a.slice(n), ...a.slice(0, n)];
                  const nextShown = () => q('.english-next')[0]?.hidden === false;
                  const tries: Array<() => void> = [];
                  const clearSlots = () => { for (const b of q('.english-slot .english-tile')) b.click(); };
                  if (exp.kind === 'order-words' || exp.kind === 'sentence-builder') {
                    const want = [...(exp.kind === 'order-words' ? exp.words : exp.cards)] as string[];
                    const orders = [[...want].reverse(), rot(want, 1), [want[1], want[0], ...want.slice(2)] as string[], rot(want, 2)].filter((o) => o.join(' ') !== want.join(' '));
                    for (const o of orders) tries.push(() => { clearSlots(); for (const t of o) tile(t); q('.english-check')[0]?.click(); });
                  } else if (exp.kind === 'match-pairs') {
                    const w = exp.pairs.map((x: { word: string }) => x.word) as string[];
                    for (const [a, b] of [[0, 1], [0, 2], [1, 0], [1, 2]]) tries.push(() => { q('.english-pair-word').find((x) => (x.textContent ?? '').trim() === w[a as number])?.click(); q('.english-pair-picture').find((x) => x.getAttribute('aria-label') === w[b as number])?.click(); });
                  } else if (exp.kind === 'case-pair') {
                    const wrongs = [0, 1, 2, 3].filter((i) => i !== exp.index);
                    for (const i of [...wrongs, ...wrongs]) tries.push(() => { q('.english-cp-option')[i]?.click(); q('.english-cp-check')[0]?.click(); });
                  } else if (exp.kind === 'true-false') for (let i = 0; i < 4; i++) tries.push(() => q(`.english-tf-choice[data-tf="${!exp.value}"]`)[0]?.click());
                  else if (exp.kind === 'number-pictures') {
                    const o = [...exp.order] as number[];
                    for (const order of [[...o].reverse(), rot(o, 1), rot(o, 2)]) tries.push(() => { for (const n of q('.english-np-picture.numbered')) n.click(); for (const i of order) q(`.english-np-picture[data-picture-index="${i}"]`)[0]?.click(); q('.english-np-check')[0]?.click(); });
                  } else if (exp.kind === 'place-sticker') {
                    const places = [0, 1, 2, 3].filter((i) => i !== exp.place);
                    for (const at of [...places, ...places]) tries.push(() => { const st = q(`.english-ps-sticker[data-sticker-index="${exp.sticker}"]`)[0]; if (!st?.classList.contains('selected')) st?.click(); q(`.english-ps-place[data-place-index="${at}"]`)[0]?.click(); q('.english-ps-check')[0]?.click(); });
                  } else if (exp.kind === 'color-by-text') {
                    const colors = [0, 1, 2, 3].filter((i) => i !== exp.color);
                    for (const col of [...colors, ...colors]) tries.push(() => { q(`.english-cbt-swatch[data-color-index="${col}"]`)[0]?.click(); const ob = q(`.english-cbt-object[data-object-index="${exp.object}"]`)[0]; if (!ob?.classList.contains('selected')) ob?.click(); q('.english-cbt-check')[0]?.click(); });
                  } else if (exp.kind === 'word-search') {
                    const x = exp.words[0];
                    for (const d of [1, 2, 3, 4]) tries.push(() => { q(`.english-ws-cell[data-cell="${x.from}"]`)[0]?.click(); const cells = q('.english-ws-cell'); cells[(x.to + d) % cells.length]?.click(); });
                  } else if (exp.kind === 'same-initial-sound') {
                    const wrongs = q('.english-initial-sound-grid button').map((b) => b.getAttribute('aria-label') ?? '').filter((t) => !exp.words.includes(t));
                    for (const t of [...wrongs, ...wrongs, ...wrongs]) tries.push(() => { for (const b of q('.english-initial-sound-grid button[aria-pressed="true"]')) b.click(); q('.english-initial-sound-grid button').find((b) => b.getAttribute('aria-label') === t)?.click(); q('.english-check')[0]?.click(); });
                  } else {
                    const n = q('.english-choice').length;
                    const wrongs = Array.from({ length: n }, (_, i) => i).filter((i) => i !== exp.index);
                    for (const i of [...wrongs, ...wrongs, ...wrongs]) tries.push(() => (q(`.english-choice[data-choice-index="${i}"]`)[0] ?? q('.english-choice')[i])?.click());
                  }
                  let misses = 0;
                  for (const t of tries) {
                    if (nextShown()) break;
                    t();
                    misses++;
                    for (let i = 0; i < 4; i++) await frame();
                    if (misses === 1 && !nextShown()) read(c, seed, 'wrong');
                  }
                  for (let i = 0; i < 12 && !nextShown(); i++) await frame();
                  read(c, seed, nextShown() ? 'told' : 'NOT TOLD');
                  continue;
                }
                if (exp.kind === 'order-words' || exp.kind === 'sentence-builder') {
                  const want = [...(exp.kind === 'order-words' ? exp.words : exp.cards)] as string[];
                  const wrong = [...want].reverse();
                  if (wrong.join(' ') !== want.join(' ')) {
                    for (const t of wrong) tile(t);
                    await frame();
                    read(c, seed, 'filled');
                    q('.english-check')[0]?.click();
                    await frame();
                    await frame();
                    read(c, seed, 'wrong');
                    for (const b of q('.english-slot .english-tile')) b.click();
                    for (const t of want) tile(t);
                    await frame();
                    read(c, seed, 'refilled');
                    for (const b of q('.english-slot .english-tile')) b.click();
                  }
                }
                if (exp.kind === 'match-pairs')
                  for (const p of exp.pairs) {
                    q('.english-pair-word').find((b) => (b.textContent ?? '').trim() === p.word)?.click();
                    q('.english-pair-picture').find((b) => b.getAttribute('aria-label') === p.word)?.click();
                  }
                else if (exp.kind === 'case-pair') { q('.english-cp-option')[exp.index]?.click(); q('.english-cp-check')[0]?.click(); }
                else if (exp.kind === 'true-false') q(`.english-tf-choice[data-tf="${exp.value}"]`)[0]?.click();
                else if (exp.kind === 'number-pictures') { for (const i of exp.order) q(`.english-np-picture[data-picture-index="${i}"]`)[0]?.click(); q('.english-np-check')[0]?.click(); }
                else if (exp.kind === 'order-words') { for (const t of exp.words) tile(t); q('.english-check')[0]?.click(); }
                else if (exp.kind === 'sentence-builder') { for (const t of exp.cards) tile(t); q('.english-sb-check')[0]?.click(); }
                else if (exp.kind === 'place-sticker') { q(`.english-ps-sticker[data-sticker-index="${exp.sticker}"]`)[0]?.click(); q(`.english-ps-place[data-place-index="${exp.place}"]`)[0]?.click(); q('.english-ps-check')[0]?.click(); }
                else if (exp.kind === 'color-by-text') { q(`.english-cbt-swatch[data-color-index="${exp.color}"]`)[0]?.click(); q(`.english-cbt-object[data-object-index="${exp.object}"]`)[0]?.click(); q('.english-cbt-check')[0]?.click(); }
                else if (exp.kind === 'word-search') for (const x of exp.words) { q(`.english-ws-cell[data-cell="${x.from}"]`)[0]?.click(); q(`.english-ws-cell[data-cell="${x.to}"]`)[0]?.click(); }
                else if (exp.kind === 'same-initial-sound') { for (const t of exp.words) q('.english-initial-sound-grid button').find((b) => b.getAttribute('aria-label') === t)?.click(); q('.english-check')[0]?.click(); }
                else (q(`.english-choice[data-choice-index="${exp.index}"]`)[0] ?? q('.english-choice')[exp.index])?.click();
                for (let i = 0; i < 12 && !(q('.english-next')[0] && !q('.english-next')[0]?.hidden); i++) await frame();
                await frame();
                read(c, seed, q('.english-next')[0]?.hidden === false ? 'solved' : 'NOT SOLVED');
              }
            return out;
          },
          { cases: CASES.filter((c) => c.name === name && (!process.env.STAGE || process.env.STAGE.split(',').map(Number).includes(c.stage as number)) && (!process.env.SKILL || c.skillId === process.env.SKILL)), seeds: (process.env.SEEDS ?? '3,7').split(',').map(Number), hold: process.env.HOLD ?? '' },
        );
        if (process.env.SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.SHOTS}/${process.env.TAG ?? 'p'}-${name}-${w}x${h}-${lang}-${process.env.HOLD || 'solved'}.jpg`, type: 'jpeg', quality: 80 }); }
        for (const r of rows) appendFileSync(process.env.OUT ?? '/dev/null', `${JSON.stringify({ lang, frame: `${w}x${h}`, ...(r as object) })}\n`);
      }
    });
  }
}
