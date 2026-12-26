// CPU profiles for the slowest waits (R1158 item 2), CPU throttled 4x, 1194x834 touch.
// Aggregates self time by function from a CDP Profiler trace of one run per scenario.
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';
const BASE = process.env.WAITS_URL ?? 'http://localhost:4176/';
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

async function newPage() {
  const ctx = await browser.newContext({
    viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true,
    locale: 'vi-VN', reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
  return { ctx, page, cdp };
}

function summarise(profile) {
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map();
  const totalUs = profile.samples.length * 1000;
  for (const id of profile.samples) {
    const cf = nodes.get(id)?.callFrame;
    if (!cf) continue;
    const name = cf.functionName || '(anonymous)';
    const url = (cf.url || '').split('/').pop();
    const key = `${name} ${url}:${cf.lineNumber + 1}`;
    self.set(key, (self.get(key) ?? 0) + 1000);
  }
  const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([fn, us]) => ({ fn, ms: Math.round(us / 1000), pct: Math.round((us / totalUs) * 100) }));
  return { totalMs: Math.round(totalUs / 1000), top };
}

async function profiled(cdp, fn) {
  await cdp.send('Profiler.start');
  const t0 = Date.now();
  await fn();
  const wall = Date.now() - t0;
  const { profile } = await cdp.send('Profiler.stop');
  return { wall, ...summarise(profile) };
}

async function boot(page, seed = true) {
  await page.goto(BASE);
  await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 120_000 });
  await page.evaluate(() => document.querySelector('#profile-picker button').click());
  await page.waitForFunction(() => !document.querySelector('#profile-picker')?.offsetParent, null, { timeout: 60_000 });
  await page.evaluate(() => document.querySelector('#play').click());
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60_000 });
  if (seed) await page.evaluate(async () => {
    await window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['field','forest','city','tower','valley','garden','numberfort','market','workshop','cave','island','look'] });
    await window.__game.seedStageProgress('island', Array(49).fill(2));
    await window.__game.seedStageProgress('look', Array(52).fill(2));
  });
  await page.waitForTimeout(500);
}

const out = {};
// boot: open page -> child card
{
  const { ctx, page, cdp } = await newPage();
  out.boot = await profiled(cdp, async () => {
    await page.goto(BASE);
    await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 120_000 });
  });
  console.log('boot', JSON.stringify(out.boot));
  // play: pick child + press play -> HUD (same page, profiled separately)
  out.play = await profiled(cdp, async () => {
    await page.evaluate(() => document.querySelector('#profile-picker button').click());
    await page.waitForFunction(() => !document.querySelector('#profile-picker')?.offsetParent, null, { timeout: 60_000 });
    await page.evaluate(() => document.querySelector('#play').click());
    await page.waitForFunction(() => document.body.classList.contains('playing') && document.querySelector('#open-map')?.offsetParent, null, { timeout: 60_000 });
  });
  console.log('play', JSON.stringify(out.play));
  await page.evaluate(async () => {
    await window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['field','forest','city','tower','valley','garden','numberfort','market','workshop','cave','island','look'] });
    await window.__game.seedStageProgress('island', Array(49).fill(2));
    await window.__game.seedStageProgress('look', Array(52).fill(2));
  });
  for (const level of ['island', 'look', 'garden', 'tower', 'workshop', 'city', 'forest', 'cave']) {
    await page.evaluate((l) => window.__game.teleportToGate(l), level);
    await page.waitForFunction(() => { const i = document.querySelector('#interact'); return i && !i.hidden && i.offsetParent; }, null, { timeout: 60_000 });
    await page.waitForTimeout(400);
    out[`gate-${level}`] = await profiled(cdp, async () => {
      await page.evaluate(() => document.querySelector('#interact').click());
      await page.waitForFunction(
        (l) => [...document.querySelectorAll(`.${l}-panel button`)].some((b) => b.offsetParent && !b.disabled),
        level, { timeout: 60_000 },
      );
    });
    console.log(`gate-${level}`, JSON.stringify(out[`gate-${level}`]));
    await page.evaluate(() => document.querySelector('.level-leave')?.click());
    await page.waitForTimeout(800);
  }
  await ctx.close();
}
fs.writeFileSync(new URL('./waits-profile.json', import.meta.url), JSON.stringify(out, null, 1));
await browser.close();
console.log('done');
