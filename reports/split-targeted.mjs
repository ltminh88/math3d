// Targeted split-window checks: daily question, lesson picker, resize mid-question,
// and hand-verification shots of the worst maths/English states.
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';
const BASE = process.env.SPLIT_URL ?? 'http://localhost:4176/';
const FRAMES = [[507,694],[507,768],[590,760],[590,834],[639,950],[678,950],[694,694],[438,950],[795,760],[981,950]];
const rows = [];
const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const MEASURE = (sel) => {
  const root = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().width > 0);
  if (!root) return { missing: sel };
  let scrollY = 0;
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const s = getComputedStyle(el);
    if (el === root || /auto|scroll/.test(s.overflowY)) scrollY = Math.max(scrollY, el.scrollHeight - el.clientHeight);
  }
  let small = 0, clip = 0, below = 0;
  for (const b of root.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (!r.width || getComputedStyle(b).display === 'none') continue;
    if (r.width < 43.5 || r.height < 43.5) small++;
    if (r.left < -1 || r.right > innerWidth + 1) clip++;
    if (r.top >= innerHeight) below++;
  }
  const rr = root.getBoundingClientRect();
  return { root: `${Math.round(rr.width)}x${Math.round(rr.height)}`, scrollY: Math.round(scrollY), smallButtons: small, clipped: clip, belowFold: below, text: root.innerText?.slice(0, 120) };
};
async function boot(page) {
  await page.goto(BASE);
  await page.waitForFunction(() => '__game' in window, null, { timeout: 90_000 });
  await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 90_000 });
  await page.locator('#profile-picker button').first().tap();
  await page.waitForTimeout(500);
  await page.locator('#play').tap();
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60_000 });
  await page.evaluate(async () => {
    await window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['field','forest','city','tower','valley','garden','numberfort','market','workshop','cave','island','look'] });
    await window.__game.seedStageProgress('field', [2,2,2,2,2,2]);
    await window.__game.seedStageProgress('island', Array(49).fill(2));
    await window.__game.seedStageProgress('look', Array(52).fill(2));
  });
  await page.waitForTimeout(600);
}
async function record(page, frame, surface, sel, shot = true) {
  await page.waitForTimeout(500);
  const m = await page.evaluate(MEASURE, sel);
  rows.push({ frame, surface, ...m });
  console.log(frame, surface, JSON.stringify(m));
  if (shot) await page.screenshot({ path: `reports/split-shots/${surface}-${frame}.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
}
for (const [w, h] of FRAMES) {
  const frame = `${w}x${h}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'vi-VN', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })));
  try {
    await boot(page);
    await page.evaluate(() => window.__game.openPracticeItem('add-sub-column', 1, 2));
    await page.waitForTimeout(900);
    await record(page, frame, 'daily-question', '#dialog[open]');
    await page.locator('#dialog .dialog-close').tap().catch(()=>{}); await page.waitForTimeout(400);
    await page.waitForTimeout(500);
    await page.locator('#open-lesson').tap({ timeout: 10_000 });
    await record(page, frame, 'lesson-picker', '#dialog[open]');
    await page.locator('#dialog .dialog-close').tap().catch(()=>{}); await page.waitForTimeout(400);
    await page.waitForTimeout(400);
    if (frame === '981x950' || frame === '795x760') {
      for (const [name, btn, root] of [['shop','#open-shop','#dialog[open]'],['sticker-book','#sticker-book-button','#dialog[open]'],['map','#open-map','#world-map:not([hidden])']]) {
        await page.locator(btn).tap({ timeout: 10_000 }).catch(() => {});
        await record(page, frame, name, root);
        await page.evaluate(() => { document.querySelector('#dialog .dialog-close')?.click(); const m = document.querySelector('#world-map'); if (m) m.hidden = true; });
        await page.waitForTimeout(400);
      }
    }
  } catch (e) { console.log(frame, 'ERROR', String(e).slice(0, 200)); rows.push({ frame, surface: 'error', missing: String(e).slice(0, 200) }); }
  fs.writeFileSync('reports/split-targeted.json', JSON.stringify(rows, null, 1));
  await ctx.close();
}
// Resize mid-question + hand-verification shots
{
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, locale: 'vi-VN', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })));
  await boot(page);
  await page.evaluate(() => window.__game.teleportToGate('garden'));
  await page.waitForTimeout(500);
  await page.locator('#interact').tap();
  await page.waitForFunction(() => document.querySelector('.garden-panel')?.offsetParent, null, { timeout: 30_000 });
  const snap = () => page.evaluate(() => document.querySelector('.garden-panel')?.innerText?.slice(0, 300));
  const before = await snap();
  await record(page, '1194x834', 'resize-before', '.garden-panel');
  await page.setViewportSize({ width: 590, height: 834 });
  await page.waitForTimeout(900);
  const mid = await snap();
  await record(page, '590x834', 'resize-mid', '.garden-panel');
  await page.setViewportSize({ width: 981, height: 950 });
  await page.waitForTimeout(900);
  await record(page, '981x950', 'resize-wide', '.garden-panel');
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.waitForTimeout(900);
  const after = await snap();
  await record(page, '1194x834', 'resize-after', '.garden-panel');
  rows.push({ frame: 'resize', surface: 'same-question', sameBeforeMid: before === mid, sameMidAfter: mid === after });
  console.log('resize same', before === mid, mid === after);
  await page.evaluate(() => document.querySelector('.level-leave')?.click());
  await page.waitForTimeout(600);
  // workshop area cells at 981x950, market clock wrong, english listen at 694x694
  await page.setViewportSize({ width: 981, height: 950 });
  await page.evaluate(() => window.__game.teleportToGate('workshop'));
  await page.waitForTimeout(500);
  await page.locator('#interact').tap();
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__levelSweep?.present('meas-area-equal', 1, 3));
  await record(page, '981x950', 'workshop-area-equal', '.workshop-panel');
  await page.evaluate(() => document.querySelector('.level-leave')?.click());
  await page.waitForTimeout(600);
  await page.evaluate(() => window.__game.teleportToGate('market'));
  await page.waitForTimeout(500);
  await page.locator('#interact').tap();
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__levelSweep?.present('clock-read-5min', 1, 2));
  await record(page, '981x950', 'market-clock', '.market-panel');
  await page.setViewportSize({ width: 694, height: 694 });
  await page.evaluate(() => { document.getElementById('english-test-run')?.remove(); window.__game.island.startWorkbookScript([{ skillId: 'en-words-a-d', kind: 'listen-pick-picture' }], 3, 1); });
  await page.waitForTimeout(1500);
  await record(page, '694x694', 'english-listen-pick', '#english-test-run');
  await ctx.close();
}
fs.writeFileSync('reports/split-targeted.json', JSON.stringify(rows, null, 1));
await browser.close();
console.log('rows', rows.length);
