// Shader trial boot numbers: page open -> child picker, play -> world. CPU x4, 5 reps.
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';
const BASE = process.env.WAITS_URL ?? 'http://localhost:4176/';
const variant = process.argv[2] ?? 'a';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const visibleEnabled = (sel) => [...document.querySelectorAll(sel)].some((el) => {
  if (el.offsetParent === null || el.disabled) return false;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return hit === el || el.contains(hit);
});
const rows = [];
for (let rep = 0; rep < 5; rep++) {
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, locale: 'vi-VN', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
    window.__longtasks = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longtasks.push({ start: e.startTime, dur: e.duration }); }).observe({ entryTypes: ['longtask'] }); } catch {}
  });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const lt = (a, b) => page.evaluate(([x, y]) => {
    let total = 0;
    for (const t of window.__longtasks ?? []) { const s = performance.timeOrigin + t.start; const e = s + t.dur; if (e > x && s < y) total += Math.min(e, y) - Math.max(s, x); }
    return Math.round(total);
  }, [a, b]);
  const t0 = Date.now();
  await page.goto(BASE);
  await page.waitForFunction(visibleEnabled, '#profile-picker button', { timeout: 120_000, polling: 100 });
  const tPick = Date.now();
  await page.locator('#profile-picker button').first().tap();
  await page.waitForTimeout(400);
  const t1 = Date.now();
  await page.locator('#play').tap();
  await page.waitForFunction(() => document.body.classList.contains('playing') && !!document.querySelector('#open-map')?.offsetParent, null, { timeout: 120_000, polling: 100 });
  const tWorld = Date.now();
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  const tScene = Date.now();
  const row = { variant, rep, openMs: tPick - t0, openLongtask: await lt(t0, tPick), playMs: tWorld - t1, playSceneMs: tScene - t1, playLongtask: await lt(t1, tScene) };
  rows.push(row);
  console.log(variant, rep, JSON.stringify(row));
  if (rep === 0) await page.screenshot({ path: `reports/shader-shots/${variant}-world.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
  await ctx.close();
}
fs.writeFileSync(`reports/shader-boot-${variant}.json`, JSON.stringify(rows, null, 1));
await browser.close();
