import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const BASE = 'http://localhost:4175/';
const probe = JSON.parse(readFileSync('/tmp/after-a-year/probe.json', 'utf8'));
const out = { screens: [], notes: [] };
const browser = await chromium.launch();
async function boot(page) {
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready' && window.__game, null, { timeout: 120000 });
  await page.waitForTimeout(800);
}
async function audit(page, kid, label) {
  const r = await page.evaluate(() => {
    const dlg = document.querySelector('dialog[open]');
    const map = document.querySelector('#world-map');
    const scope = dlg ?? (map && getComputedStyle(map).display !== 'none' && map.getBoundingClientRect().width > 0 ? map : document.body);
    const issues = [];
    for (const e of scope.querySelectorAll('button, a, input, [role="button"]')) {
      const b = e.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      const name = `${e.id ? '#' + e.id : ''}.${e.className} "${(e.innerText || e.value || '').slice(0, 40)}"`;
      if (b.x < -1 || b.x + b.width > innerWidth + 1) issues.push({ kind: 'offscreen-x', name, rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] });
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      if (cx >= 0 && cx < innerWidth && cy >= 0 && cy < innerHeight) {
        const hit = document.elementFromPoint(cx, cy);
        if (hit && hit !== e && !e.contains(hit) && !hit.contains(e)) issues.push({ kind: 'covered-center', name, hit: `${hit.id ? '#' + hit.id : ''}.${hit.className}`, rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] });
      }
    }
    return { vw: innerWidth, vh: innerHeight, issues, hScroll: document.documentElement.scrollWidth > innerWidth + 1, text: (scope.innerText || '').slice(0, 900) };
  });
  out.screens.push({ kid, label, ...r });
  console.log(kid, label, r.vw + 'x' + r.vh, JSON.stringify(r.issues).slice(0, 400), 'hScroll', r.hScroll);
  await page.screenshot({ path: `/tmp/after-a-year/recheck834-${kid}-${label}.png` }).catch(() => {});
  writeFileSync('/tmp/after-a-year/recheck834.json', JSON.stringify(out, null, 1));
}
async function tap(page, sel) {
  const loc = page.locator(sel).first();
  if (!(await loc.isVisible().catch(() => false))) { out.notes.push(`not visible ${sel}`); console.log('not visible', sel); return false; }
  await loc.tap().catch(async () => { await loc.click().catch(() => {}); });
  await page.waitForTimeout(1300);
  return true;
}
async function closeDialog(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(700);
}
async function importCode(page, code, kid) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await boot(page);
  await tap(page, `.profile-card[data-learner="${kid}"]`);
  const vis = async (sel) => page.locator(sel).first().isVisible().catch(() => false);
  if (!(await vis('#import-save-code'))) {
    if (await vis('#play-english')) await tap(page, '#play-english');
    await tap(page, (await vis('#english-home-settings')) ? '#english-home-settings' : '#settings');
    console.log('settings text', (await page.evaluate(() => document.body.innerText)).slice(0, 400).replace(/\n/g, ' | '));
    await page.locator('#settings-enter-save-code').scrollIntoViewIfNeeded().catch(() => {});
    await tap(page, '#settings-enter-save-code');
    console.log('after enter-code tap', (await page.evaluate(() => document.body.innerText)).slice(0, 400).replace(/\n/g, ' | '));
  } else await tap(page, '#import-save-code');
  await page.locator('#save-code-input').fill(code);
  const t0 = Date.now();
  await tap(page, '#save-code-confirm');
  for (let i = 0; i < 60; i++) {
    if (await vis('#overwrite-yes')) { await tap(page, '#overwrite-yes'); break; }
    if (await vis('#shop-pin-title')) {
      for (const d of '0582') await page.locator(`.pin-key[data-digit="${d}"]`).click();
      await page.locator('[data-action="pin-ok"]').click();
      await page.waitForTimeout(600);
      continue;
    }
    if (!(await vis('#save-code-input'))) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(2500);
  console.log('import', kid, 'ms', Date.now() - t0, (await page.evaluate(() => document.body.innerText)).slice(0, 160).replace(/\n/g, ' | '));
}
// grade 3
if (process.env.ONLY !== 'grade1') {
  const ctx = await browser.newContext({ viewport: { width: 834, height: 1194 }, hasTouch: true, isMobile: true, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await importCode(page, probe.code_grade3, 'grade3');
  await audit(page, 'grade3', 'after-import');
  await tap(page, '.profile-card[data-learner="grade3"]');
  await audit(page, 'grade3', 'welcome');
  await tap(page, '#play');
  await audit(page, 'grade3', 'world');
  await tap(page, '#open-map');
  await audit(page, 'grade3', 'map');
  const cards = await page.locator('#map-regions button').count();
  console.log('map cards', cards);
  for (let i = 0; i < cards; i++) {
    await page.locator('#map-regions button').nth(i).tap().catch(() => {});
    await page.waitForTimeout(900);
    await audit(page, 'grade3', `map-card-${i}`);
  }
  await tap(page, '#close-map');
  await tap(page, '#open-daily');
  await audit(page, 'grade3', 'daily');
  await closeDialog(page);
  await tap(page, '#open-lesson');
  await audit(page, 'grade3', 'lesson');
  await closeDialog(page);
  await tap(page, '#sticker-book-button');
  await audit(page, 'grade3', 'stickers-p0');
  await closeDialog(page);
  await tap(page, '#open-shop');
  for (const id of ['shop-tab-vlm-outfit', 'shop-tab-avatar-outfit', 'shop-tab-village-decor', 'shop-tab-rewards']) {
    await tap(page, `#${id}`);
    await audit(page, 'grade3', id);
  }
  await closeDialog(page);
  await tap(page, '#settings');
  await audit(page, 'grade3', 'settings');
  await tap(page, '#export-save-code');
  await audit(page, 'grade3', 'export-code');
  await ctx.close();
}
// grade 1
{
  const ctx = await browser.newContext({ viewport: { width: 834, height: 1194 }, hasTouch: true, isMobile: true, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await importCode(page, probe.code_grade1, 'grade1');
  await audit(page, 'grade1', 'after-import');
  await tap(page, '.profile-card[data-learner="grade1"]');
  await audit(page, 'grade1', 'welcome');
  if (await page.locator('#play-english').isVisible().catch(() => false)) await tap(page, '#play-english');
  await audit(page, 'grade1', 'english-home');
  const daily = page.getByRole('button', { name: /Luyện tập hôm nay/ }).first();
  if (await daily.isVisible().catch(() => false)) { await daily.tap(); await page.waitForTimeout(2500); await audit(page, 'grade1', 'daily'); await closeDialog(page); }
  else out.notes.push('grade1 daily button not visible');
  await tap(page, '#english-home-shop');
  for (const id of ['shop-tab-vlm-outfit', 'shop-tab-avatar-outfit', 'shop-tab-village-decor', 'shop-tab-rewards']) {
    await tap(page, `#${id}`);
    await audit(page, 'grade1', id);
  }
  await closeDialog(page);
  await tap(page, '#english-home-settings');
  await audit(page, 'grade1', 'settings');
  await tap(page, '#export-save-code');
  await audit(page, 'grade1', 'export-code');
  await ctx.close();
}
await browser.close();
console.log('RECHECK834 DONE', JSON.stringify(out.notes));
