// Split-window measure: surfaces other than the ten maths levels.
// Usage: node reports/split-other.mjs [frames csv]  (needs test build at SPLIT_URL)
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';

const BASE = process.env.SPLIT_URL ?? 'http://localhost:4176/';
const FRAMES = (process.argv[2] ?? '507x694,507x768,590x760,590x834,639x950,678x950,694x694,438x950,795x760,981x950')
  .split(',').map((f) => f.split('x').map(Number));
const OUT = process.env.SPLIT_OUT ?? 'reports/split-other.json';
const rows = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

// Generic fault measure inside a root selector (first visible match).
const MEASURE = (sel) => {
  const roots = [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0);
  const root = roots[0];
  if (!root) return { missing: sel };
  const rr = root.getBoundingClientRect();
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const s = getComputedStyle(el);
    return s.display === 'none' || s.visibility === 'hidden' ? null : r;
  };
  let scrollY = 0, scrollX = 0;
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const s = getComputedStyle(el);
    if (el === root || /auto|scroll/.test(s.overflowY)) scrollY = Math.max(scrollY, el.scrollHeight - el.clientHeight);
    if (el === root || /auto|scroll/.test(s.overflowX)) scrollX = Math.max(scrollX, el.scrollWidth - el.clientWidth);
  }
  let smallButtons = 0, clipped = 0, covered = 0, belowFold = 0, smallText = 0, minText = 99;
  const samples = [];
  const note = (k, el) => { if (samples.length < 4) samples.push(`${k}:${(el.className?.baseVal ?? el.className ?? '').toString().slice(0, 36)}:${(el.textContent ?? '').trim().slice(0, 24)}`); };
  for (const btn of root.querySelectorAll('button')) {
    const r = vis(btn); if (!r) continue;
    if (r.width < 43.5 || r.height < 43.5) { smallButtons++; note(`btn${Math.round(r.width)}x${Math.round(r.height)}`, btn); }
    if (r.left < -1 || r.right > innerWidth + 1) { clipped++; note('clipX', btn); }
    else if (r.top >= innerHeight || r.bottom <= 0) { belowFold++; note('below', btn); }
    else {
      const at = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
      if (at && at !== btn && !btn.contains(at) && !at.contains(btn) && !at.closest('#toast')) { covered++; note('cover', btn); }
    }
  }
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('svg')) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const r = vis(el); if (!r) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size) { minText = Math.min(minText, size); if (size < 12.5) { smallText++; note(`txt${size}`, el); } }
    if (r.left < -1 || r.right > innerWidth + 1) { clipped++; note('clipTxt', el); }
  }
  // Empty share: viewport area not covered by root's visible leaf boxes (rough, capped).
  const leaves = [...root.querySelectorAll('*')].filter((e) => vis(e) && ![...e.children].some((c) => vis(c)));
  let coveredArea = 0;
  for (const e of leaves.slice(0, 400)) { const r = e.getBoundingClientRect(); coveredArea += Math.min(r.width, innerWidth) * Math.min(r.height, innerHeight); }
  return {
    root: `${Math.round(rr.width)}x${Math.round(rr.height)}@${Math.round(rr.left)},${Math.round(rr.top)}`,
    scrollY: Math.round(scrollY), scrollX: Math.round(scrollX), smallButtons, clipped, covered,
    belowFold, smallText, minText: minText === 99 ? 0 : minText,
    rootShare: Math.round((rr.width * rr.height) / (innerWidth * innerHeight) * 100),
    leafShare: Math.min(100, Math.round(coveredArea / (innerWidth * innerHeight) * 100)),
    samples,
  };
};

async function shot(page, name) {
  fs.mkdirSync('reports/split-shots', { recursive: true });
  await page.screenshot({ path: `reports/split-shots/${name}.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
}
async function record(page, frame, surface, sel, doShot = false) {
  await page.waitForTimeout(350);
  const m = await page.evaluate(MEASURE, sel).catch((e) => ({ missing: String(e).slice(0, 80) }));
  const row = { frame, surface, ...m };
  rows.push(row);
  console.log(frame, surface, JSON.stringify(m));
  if (doShot) await shot(page, `${surface.replaceAll(/[^a-z0-9]+/gi, '-')}-${frame}`);
  return row;
}
const tap = async (page, loc) => {
  const b = await loc.first().boundingBox().catch(() => null);
  if (!b) return false;
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  return true;
};

const ENGLISH_KINDS = [
  ['letter-pick', 'en-letters-a-d', 1], ['listen-pick-picture', 'en-words-a-d', 1],
  ['fill-pattern', 'en-look-u1-pattern', 3], ['listen-choose-sentence', 'en-listen-sentence', 1],
  ['match-pairs', 'en-words-a-d', 1], ['order-words', 'en-pattern-i-like', 1],
  ['sentence-builder', 'en-lwb-sentence-builder', 2], ['true-false', 'en-lwb-true-false', 1],
  ['word-search', 'en-lwb-word-search', 13], ['case-pair', 'en-lwb-case-pair', 4],
  ['read-and-answer', 'en-look-read-answer', 4], ['number-pictures', 'en-lwb-picture-order', 8],
  ['same-initial-sound', 'en-initial-sound-match', 6], ['trace-letter', 'en-trace-lower', 1],
  ['place-sticker', 'en-lwb-place-sticker', 5], ['color-by-text', 'en-lwb-color-by-text', 5],
];

for (const [w, h] of FRAMES) {
  const frame = `${w}x${h}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'vi-VN', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })));
  await page.goto(BASE);
  await page.waitForFunction(() => '__game' in window, null, { timeout: 60_000 });
  await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 60_000 }).catch(() => {});
  await record(page, frame, 'profile-picker', '#profile-picker', true);
  // start screen of each child
  const kids = await page.locator('#profile-picker button').count();
  for (let i = 0; i < Math.min(kids, 2); i++) {
    if (i > 0) { await page.reload(); await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 60_000 }).catch(() => {}); }
    await tap(page, page.locator('#profile-picker button').nth(i));
    await page.waitForTimeout(600);
    await record(page, frame, `start-child-${i + 1}`, 'body', i === 0);
  }
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 60_000 }).catch(() => {});
  await tap(page, page.locator('#profile-picker button').first());
  await page.waitForTimeout(600);
  await page.locator('#play').click().catch(async()=>{await tap(page,page.locator('#play'));});
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 30_000 }).catch(() => {});
  await page.evaluate(async () => {
    await window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['field','forest','city','tower','valley','garden','numberfort','market','workshop','cave','island','look'] });
    await window.__game.seedStageProgress('island', Array(49).fill(2));
    await window.__game.seedStageProgress('look', Array(52).fill(2));
  }).catch(() => {});
  await page.waitForTimeout(500);
  // dialogs
  for (const [name, btn, root] of [
    ['daily-practice', '#open-daily', '#dialog[open]'],
    ['shop', '#open-shop', '#dialog[open]'],
    ['sticker-book', '#sticker-book-button', '#dialog[open]'],
    ['settings', '#settings', '#dialog[open]'],
    ['map', '#open-map', '#world-map:not([hidden])'],
  ]) {
    const ok = await tap(page, page.locator(btn));
    if (!ok) { rows.push({ frame, surface: name, missing: btn }); console.log(frame, name, 'no button'); continue; }
    await page.waitForTimeout(700);
    await record(page, frame, name, root, true);
    await page.evaluate(() => {
      document.querySelector('#dialog .dialog-close')?.click();
      const m = document.querySelector('#world-map'); if (m) m.hidden = true;
      document.querySelector('#close-map')?.click();
    });
    await page.waitForTimeout(400);
  }
  // lesson review (ôn theo bài): try lesson list entry if present
  const lessonBtn = page.locator('#open-lesson').first();
  if (await lessonBtn.count()) {
    await tap(page, lessonBtn); await page.waitForTimeout(700);
    await record(page, frame, 'lesson-list', '#dialog[open], body', true);
    await page.evaluate(() => document.querySelector('#dialog .dialog-close')?.click());
    await page.waitForTimeout(300);
  } else rows.push({ frame, surface: 'lesson-list', missing: 'no entry button found' });
  // English kinds once each (full-frame test container; real island entry measured too)
  for (const level of ['island', 'look']) {
    await page.evaluate((l) => window.__game.teleportToGate(l), level).catch(() => {});
    await page.waitForTimeout(400);
    if (await tap(page, page.locator('#interact'))) {
      await page.waitForTimeout(1200);
      await record(page, frame, `english-${level}-entry`, 'body', true);
      await page.evaluate(() => { document.querySelector('.level-leave')?.click(); window.__game.island?.abort?.(); });
      await page.waitForTimeout(600);
    } else rows.push({ frame, surface: `english-${level}-entry`, missing: 'no interact' });
  }
  for (const [kind, skillId, stage] of ENGLISH_KINDS.filter(([k]) => !process.env.SPLIT_DIALOGS || ['same-initial-sound','place-sticker','color-by-text'].includes(k))) {
    await page.evaluate(({ skillId, kind, stage }) => {
      document.getElementById('english-test-run')?.remove();
      window.__game.island.startWorkbookScript([{ skillId, kind }], 3, stage);
    }, { skillId, kind, stage }).catch(() => {});
    const shown = await page.waitForFunction((k) => window.__game.island.state()?.kind === k && !!document.querySelector('#english-test-run .english-widget'), kind, { timeout: 15_000 }).then(() => true).catch(() => false);
    if (!shown) { rows.push({ frame, surface: `english-${kind}`, missing: 'not shown' }); continue; }
    await record(page, frame, `english-${kind}`, '#english-test-run');
  }
  await page.evaluate(() => { document.getElementById('english-test-run')?.remove(); window.__game.island?.abort?.(); });
  // challenge round: garden stage 6 via sweep hook if present, else enter garden
  await page.evaluate(() => window.__game.teleportToGate('garden')).catch(() => {});
  await page.waitForTimeout(400);
  if (await tap(page, page.locator('#interact'))) {
    await page.waitForTimeout(1000);
    const has = await page.evaluate(() => !!window.__levelSweep);
    if (has) {
      // present a skill then resize experiment is separate; here just measure challenge-ish state
      await record(page, frame, 'challenge-garden-entry', '.garden-panel', true);
    }
    await page.evaluate(() => document.querySelector('.level-leave')?.click());
    await page.waitForTimeout(500);
  }
  fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
  await ctx.close();
}

// Resize experiment: mid-question 1194x834 -> 590x834 -> back
{
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, locale: 'vi-VN', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })));
  await page.goto(BASE);
  await page.waitForFunction(() => '__game' in window, null, { timeout: 60_000 });
  await page.waitForFunction(() => document.querySelector('#profile-picker button')?.offsetParent, null, { timeout: 60_000 }).catch(() => {});
  await tap(page, page.locator('#profile-picker button'));
  await page.waitForTimeout(500);
  await page.locator('#play').click().catch(async()=>{await tap(page,page.locator('#play'));});
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 30_000 }).catch(() => {});
  await page.evaluate(async () => { await window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['garden'] }); });
  await page.evaluate(() => window.__game.teleportToGate('garden'));
  await page.waitForTimeout(400);
  await tap(page, page.locator('#interact'));
  await page.waitForTimeout(1200);
  const snap = () => page.evaluate(() => ({
    text: document.querySelector('.garden-panel')?.innerText?.slice(0, 200),
    buttons: [...document.querySelectorAll('.garden-panel button')].filter((b) => b.offsetParent).length,
  }));
  const before = await snap();
  await record(page, '1194x834', 'resize-before', '.garden-panel', true);
  await page.setViewportSize({ width: 590, height: 834 });
  await page.waitForTimeout(800);
  const mid = await snap();
  await record(page, '590x834', 'resize-mid', '.garden-panel', true);
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.waitForTimeout(800);
  const after = await snap();
  await record(page, '1194x834', 'resize-after', '.garden-panel', true);
  rows.push({ frame: 'resize', surface: 'same-question', before, mid, after, sameText: before.text === mid.text && mid.text === after.text });
  console.log('resize sameText', before.text === mid.text && mid.text === after.text);
  await ctx.close();
}
fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
await browser.close();
console.log('rows', rows.length);
