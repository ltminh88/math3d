// Does long play make the game heavier? 20 cycles of: every maths and
// English screen (2 questions, one wrong, a hint), one full daily practice,
// one lesson review, map/shop/sticker book/progress/settings open+close,
// 20 s walking. After each cycle, CDP metrics after two forced GCs.
// Usage: node reports/long-play-weight.mjs [cycles] [part]
//   part: all (default) | levels | daily | lesson | dialogs | walk
//   With a part, that part alone repeats `cycles` times (isolation runs).
// Needs the test build served at LPW_URL (default http://localhost:4176/).
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';
import { LEVELS, playLevel, sleep, waitFor } from './long-play-drive.mjs';
import { playPractice } from './long-play-english.mjs';

const BASE = process.env.LPW_URL ?? 'http://localhost:4176/';
const CYCLES = Number(process.argv[2] ?? 20);
const PART = process.argv[3] ?? 'all';
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--js-flags=--expose-gc'],
});
const ctx = await browser.newContext({
  viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true,
  locale: 'vi-VN', reducedMotion: 'reduce',
});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', String(e).slice(0, 200)));
const cdp = await ctx.newCDPSession(page);
await cdp.send('Performance.enable');
await cdp.send('HeapProfiler.enable');

await page.addInitScript(() => {
  localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
});
await page.goto(BASE);
await waitFor(page, () => '__game' in window);
await waitFor(page, () => !!document.querySelector('#profile-picker button')?.offsetParent);
await page.locator('#profile-picker button').first().click(); // grade-3 child
await sleep(500);
await page.locator('#play').click();
await waitFor(page, () => document.body.classList.contains('playing'));
await page.evaluate(async () => {
  await window.__game.seedProgress({
    bridgeComplete: true,
    completedLevels: ['field', 'forest', 'city', 'tower', 'valley', 'garden',
      'numberfort', 'market', 'workshop', 'cave', 'island', 'look'],
  });
  // Learned facts, so the daily set has real items from the first cycle.
  await window.__game.seedFactStats({
    'mul:3x4': { box: 1 }, 'mul:3x5': { box: 1 }, 'mul:3x6': { box: 1 },
    'mul:4x4': { box: 1 }, 'mul:4x5': { box: 2 }, 'mul:6x7': { box: 1 },
    'sk:geo-midpoint': { box: 1 }, 'sk:meas-gram': { box: 1 },
    'sk:wp-times-then-add': { box: 2 }, 'sk:pattern-skip-count': { box: 1 },
    'sk:en-letters-a-d': { box: 1 }, 'sk:en-words-a-d': { box: 1 },
  });
});
await sleep(600);

async function dialogs() {
  const openClose = async (open, closeSel = '#close-dialog') => {
    await page.evaluate(open);
    await sleep(500);
    await page.evaluate((s) => document.querySelector(s)?.click(), closeSel);
    await sleep(350);
  };
  await openClose(() => document.getElementById('open-map')?.click(), '#close-map');
  await openClose(() => document.getElementById('open-shop')?.click());
  await openClose(() => document.getElementById('sticker-book-button')?.click());
  // Progress is a tab inside the sticker book.
  await page.evaluate(() => document.getElementById('sticker-book-button')?.click());
  await sleep(500);
  await page.evaluate(() => document.querySelector('[data-progress]')?.click());
  await sleep(500);
  await page.evaluate(() => document.getElementById('close-dialog')?.click());
  await sleep(350);
  await openClose(() => document.getElementById('settings')?.click());
}

async function walk() {
  const keys = ['w', 'd', 's', 'a'];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.down(keys[i]);
    await sleep(5000);
    await page.keyboard.up(keys[i]);
  }
}

async function measure(cycle) {
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('HeapProfiler.collectGarbage');
  await sleep(300);
  const { metrics } = await cdp.send('Performance.getMetrics');
  const m = Object.fromEntries(metrics.map((x) => [x.name, x.value]));
  const rest = await page.evaluate(async () => {
    let keys = 0;
    let chars = 0;
    const byKey = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      keys += 1;
      chars += k.length + (localStorage.getItem(k)?.length ?? 0);
      byKey[k] = localStorage.getItem(k)?.length ?? 0;
    }
    // One frame's draw time standing still: rAF delta median over 10 frames.
    const deltas = await new Promise((resolve) => {
      const out = [];
      let last = performance.now();
      const tick = (t) => {
        out.push(t - last);
        last = t;
        if (out.length < 11) requestAnimationFrame(tick);
        else resolve(out.slice(1));
      };
      requestAnimationFrame(tick);
    });
    deltas.sort((a, b) => a - b);
    return {
      memory: window.__game.memory(),
      lsKeys: keys,
      lsChars: chars,
      lsByKey: byKey,
      iframes: document.querySelectorAll('iframe').length,
      frameMs: Math.round(deltas[5] * 10) / 10,
    };
  });
  const row = {
    cycle,
    heapMB: Math.round((m.JSHeapUsedSize / 1048576) * 100) / 100,
    nodes: m.Nodes,
    listeners: m.JSEventListeners,
    documents: m.Documents,
    geometries: rest.memory.geometries,
    textures: rest.memory.textures,
    lsKeys: rest.lsKeys,
    lsChars: rest.lsChars,
    lsByKey: rest.lsByKey,
    iframes: rest.iframes,
    frameMs: rest.frameMs,
  };
  console.log(JSON.stringify(row));
  return row;
}

const rows = [await measure(0)];
for (let cycle = 1; cycle <= CYCLES; cycle++) {
  const t0 = Date.now();
  if (PART === 'all' || PART === 'levels')
    for (const [i, level] of LEVELS.entries()) {
      console.log(`cycle ${cycle} level ${level}`);
      await playLevel(page, level, cycle * 31 + i * 7);
    }
  if (PART === 'all' || PART === 'daily') await playPractice(page, 'daily');
  if (PART === 'all' || PART === 'lesson') await playPractice(page, 'lesson');
  if (PART === 'all' || PART === 'dialogs') await dialogs();
  if (PART === 'all' || PART === 'walk') await walk();
  rows.push(await measure(cycle));
  console.log(`cycle ${cycle} done in ${Math.round((Date.now() - t0) / 1000)}s`);
  fs.writeFileSync(`reports/long-play-${PART}.json`, JSON.stringify(rows, null, 1));
}
await browser.close();
console.log('DONE', PART, CYCLES);
