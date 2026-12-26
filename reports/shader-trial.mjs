// Shader trial: gate tap -> first answer tappable, longtask total, and time until
// two animation frames have painted after the answer is up (scene shown proxy).
// CPU throttled x4, 1194x834 touch, 5 reps, six gates. Usage: node reports/shader-trial.mjs <a|b|c>
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';
const BASE = process.env.WAITS_URL ?? 'http://localhost:4176/';
const variant = process.argv[2] ?? 'a';
const GATES = ['island', 'look', 'garden', 'tower', 'workshop', 'city'];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, locale: 'vi-VN', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await page.addInitScript(() => {
  localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
  window.__longtasks = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longtasks.push({ start: e.startTime, dur: e.duration }); }).observe({ entryTypes: ['longtask'] }); } catch {}
});
const cdp = await ctx.newCDPSession(page);
const throttle = (rate) => cdp.send('Emulation.setCPUThrottlingRate', { rate });
const visibleEnabled = (sel) => [...document.querySelectorAll(sel)].some((el) => {
  if (el.offsetParent === null || el.disabled) return false;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return hit === el || el.contains(hit);
});
await page.goto(BASE);
await page.waitForFunction(() => '__game' in window, null, { timeout: 90_000 });
await page.waitForFunction(visibleEnabled, '#profile-picker button', { timeout: 90_000 });
await page.locator('#profile-picker button').first().tap();
await page.waitForTimeout(400);
await page.locator('#play').tap();
await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60_000 });
await page.evaluate(async () => {
  await window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['field','forest','city','tower','valley','garden','numberfort','market','workshop','cave','island','look'] });
  await window.__game.seedStageProgress('island', Array(49).fill(2));
  await window.__game.seedStageProgress('look', Array(52).fill(2));
});
await page.waitForTimeout(500);
const rows = [];
for (const gate of GATES) {
  for (let rep = 0; rep < 5; rep++) {
    await throttle(1);
    await page.evaluate((g) => window.__game.teleportToGate(g), gate);
    await page.waitForFunction(() => { const i = document.querySelector('#interact'); return i && !i.hidden && i.offsetParent !== null; }, null, { timeout: 30_000 });
    await page.waitForTimeout(300);
    await throttle(4);
    const answerSel = `.${gate}-panel button:not(.level-leave):not(.level-zoom__button):not([class*="hint"]):not(.island-guide):not(.english-listen):not(.english-parent-unlock)`;
    const t0 = Date.now();
    await page.locator('#interact').tap();
    await page.waitForFunction(visibleEnabled, answerSel, { timeout: 30_000, polling: 50 });
    const tAnswer = Date.now();
    await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    const tScene = Date.now();
    const lt = await page.evaluate(([a, b]) => {
      let total = 0;
      for (const t of window.__longtasks ?? []) { const s = performance.timeOrigin + t.start; const e = s + t.dur; if (e > a && s < b) total += Math.min(e, b) - Math.max(s, a); }
      return Math.round(total);
    }, [t0, tScene]);
    rows.push({ variant, gate, rep, answerMs: tAnswer - t0, sceneMs: tScene - t0, longtaskMs: lt });
    console.log(variant, gate, rep, tAnswer - t0, tScene - t0, lt);
    if (rep === 0) await page.screenshot({ path: `reports/shader-shots/${variant}-${gate}.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
    await throttle(1);
    const leave = page.locator('.level-leave:visible');
    if (await leave.count()) await leave.first().tap().catch(() => {});
    await page.waitForTimeout(600);
  }
}
fs.mkdirSync('reports/shader-shots', { recursive: true });
fs.writeFileSync(`reports/shader-trial-${variant}.json`, JSON.stringify(rows, null, 1));
await browser.close();
