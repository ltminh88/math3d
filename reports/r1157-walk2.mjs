// R1157 part 2: stage answers, exit, daily, shop, settings, back; EN home.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = '/tmp/r1157'; mkdirSync(OUT, { recursive: true });
const results = []; const save = () => writeFileSync(`${OUT}/walk2.json`, JSON.stringify(results, null, 1));
const auditFn = () => {
  const vw = innerWidth, vh = innerHeight, issues = [], seen = [];
  const picker = document.querySelector('#profile-picker');
  const dlg = document.querySelector('dialog[open]');
  const scope = picker && !picker.hidden ? picker : dlg;
  for (const e of (scope ?? document).querySelectorAll('button,a,input,select,[role="button"]')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || r.height < 2 || s.display === 'none' || s.visibility === 'hidden' || e.disabled) continue;
    if (!(r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw)) continue;
    const name = `${e.id ? '#' + e.id : ''}.${[...e.classList].slice(0, 2).join('.')} "${(e.textContent || '').trim().slice(0, 36)}"`;
    seen.push(name);
    if (r.left < -1 || r.right > vw + 1) issues.push({ kind: 'offscreen-x', name, rect: [r.x, r.y, r.width, r.height].map(Math.round) });
    const cx = Math.min(Math.max(r.x + r.width / 2, 1), vw - 1), cy = Math.min(Math.max(r.y + r.height / 2, 1), vh - 1);
    const hit = document.elementFromPoint(cx, cy);
    if (hit && hit !== e && !e.contains(hit) && !hit.contains(e) && r.top >= 0 && r.bottom <= vh)
      issues.push({ kind: 'covered-center', name, hit: `${hit.id ? '#' + hit.id : ''}.${[...hit.classList].slice(0, 2).join('.')}`, rect: [r.x, r.y, r.width, r.height].map(Math.round) });
  }
  return { issues, buttons: seen, hScroll: document.documentElement.scrollWidth > vw + 1 };
};
async function screen(page, frame, label) {
  await page.waitForTimeout(800);
  const a = await page.evaluate(auditFn);
  await page.screenshot({ path: `${OUT}/${frame}-${label}.png` });
  results.push({ frame, label, ...a }); save();
  console.log(frame, label, JSON.stringify(a.issues), 'btns', a.buttons.length);
  return a;
}
async function tap(page, sel, label) {
  const loc = page.locator(sel).first();
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const box = await loc.boundingBox().catch(() => null);
  if (!box) { console.log(' NO BOX', label); results.push({ label: 'no-box', sel }); return false; }
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1000); console.log(' tapped', label); return true;
}
const vis = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
const feedback = (page) => page.evaluate(() => {
  const panel = document.querySelector('.island-panel, .english-run, dialog[open]');
  return { text: (panel?.textContent || '').replace(/\s+/g, ' ').slice(0, 300),
    marked: [...document.querySelectorAll('.english-choice')].map((e) => `${e.textContent.trim()}:${e.className}`) };
});

async function walk(browser, frame, w, h, lang) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, locale: 'vi-VN' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => results.push({ frame, label: 'pageerror', err: String(e).slice(0, 200) }));
  await page.goto('http://localhost:4174/', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready', null, { timeout: 180000 });
  await page.waitForTimeout(800);
  if (frame === '844x390') await page.evaluate(() => { const st = document.createElement('style'); st.textContent = ':root{--notch-left:47px;--notch-right:47px}'; document.head.append(st); });
  await tap(page, '.profile-card[data-learner="grade1"]', 'grade1');
  await page.waitForFunction(() => document.querySelector('#profile-picker')?.hidden, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3000);
  if (lang === 'en') {
    await tap(page, '#language', 'language EN');
    await page.waitForTimeout(3000);
    await screen(page, frame, 'p2-after-language');
    if (await vis(page, '#profile-picker .profile-card')) {
      results.push({ frame, label: 'picker-reappeared-after-language' }); save();
      await tap(page, '.profile-card[data-learner="grade1"]', 'grade1 again');
      await page.waitForFunction(() => document.querySelector('#profile-picker')?.hidden, null, { timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(3000);
    }
    if (await vis(page, '#play-english')) { await tap(page, '#play-english', 'play english'); await page.waitForTimeout(2500); }
    await screen(page, frame, 'p2-english-home-en-top');
    const sc = await page.evaluate(async () => {
      const el = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientHeight - a.clientHeight)[0];
      if (!el) return { none: true };
      el.scrollTop = el.scrollHeight; await new Promise((r) => setTimeout(r, 600));
      return { cls: el.className, scrollH: el.scrollHeight, clientH: el.clientHeight, top: Math.round(el.scrollTop) };
    });
    results.push({ frame, label: 'home-scroll-en', ...sc }); save();
    await screen(page, frame, 'p2-english-home-en-bottom');
    await page.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollTop) e.scrollTop = 0; });
    await page.waitForTimeout(500);
  }
  // stage 1
  await tap(page, '.english-home-card[data-stage="1"]', 'stage1');
  await page.waitForTimeout(2500);
  const api = await page.evaluate(() => ({ keys: Object.keys(window.__game ?? {}), island: window.__game?.island ? Object.keys(window.__game.island) : null,
    state: (() => { try { return JSON.stringify(window.__game?.island?.state?.()).slice(0, 400); } catch { return 'err'; } })() }));
  results.push({ frame, label: 'game-api', ...api }); save(); console.log(frame, 'api', JSON.stringify(api).slice(0, 400));
  await screen(page, frame, 'p2-stage1-q1');
  for (let q = 1; q <= 2; q++) {
    const choices = page.locator('.english-choice');
    const n = await choices.count();
    const texts = await choices.allTextContents();
    console.log(frame, 'q' + q, texts);
    if (!n) break;
    // q1: first choice; q2: last choice — feedback tells right/wrong
    await tap(page, `.english-choice >> nth=${q === 1 ? 0 : n - 1}`, `answer q${q}`);
    await page.waitForTimeout(1500);
    const fb = await feedback(page);
    results.push({ frame, label: `feedback-q${q}`, ...fb }); save();
    console.log(frame, 'fb q' + q, JSON.stringify(fb).slice(0, 350));
    await screen(page, frame, `p2-after-q${q}`);
    const next = page.locator('button', { hasText: /Tiếp|Next/ }).first();
    if (await next.isVisible().catch(() => false)) { await next.click().catch(() => {}); await page.waitForTimeout(1500); }
  }
  // exit run: "Về thế giới" / "Back to world"
  const exit = page.locator('button', { hasText: /Về thế giới|Back to world/ }).first();
  if (await exit.isVisible().catch(() => false)) { const b = await exit.boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); console.log(frame, 'tapped exit'); }
  else results.push({ frame, label: 'exit-not-visible' });
  await page.waitForTimeout(2000);
  const leave = page.locator('button', { hasText: /^(Thoát|Rời đi|Đồng ý|Leave|Yes)/ }).first();
  if (await leave.isVisible().catch(() => false)) { await leave.click().catch(() => {}); await page.waitForTimeout(1500); }
  await screen(page, frame, 'p2-after-exit');
  // daily
  if (await vis(page, '#english-home-daily')) { await tap(page, '#english-home-daily', 'daily'); await page.waitForTimeout(2500); await screen(page, frame, 'p2-daily'); }
  else results.push({ frame, label: 'daily-not-visible' });
  if (await vis(page, '#close-dialog')) await tap(page, '#close-dialog', 'close daily');
  await page.waitForTimeout(800);
  // shop
  if (await vis(page, '#english-home-shop')) { await tap(page, '#english-home-shop', 'shop'); await page.waitForTimeout(2500); await screen(page, frame, 'p2-shop'); }
  else results.push({ frame, label: 'shop-not-visible' });
  if (await vis(page, '#close-dialog')) await tap(page, '#close-dialog', 'close shop');
  await page.waitForTimeout(800);
  // settings
  if (await vis(page, '#settings')) { await tap(page, '#settings', 'settings'); await page.waitForTimeout(2000); await screen(page, frame, 'p2-settings'); }
  if (await vis(page, '#close-dialog')) await tap(page, '#close-dialog', 'close settings');
  await page.waitForTimeout(800);
  // back to first screen
  await screen(page, frame, 'p2-before-back');
  await tap(page, '.brand', 'brand back');
  await page.waitForTimeout(2000);
  await screen(page, frame, 'p2-back-first');
  await ctx.close();
}
const browser = await chromium.launch();
for (const [f, w, h, lang] of [['834x1194',834,1194,'vi'],['1194x834',1194,834,'vi'],['390x664',390,664,'vi'],['390x664-en',390,664,'en'],['844x390',844,390,'vi']]) {
  try { await walk(browser, f, w, h, lang); }
  catch (e) { results.push({ frame: f, label: 'walk2-error', err: String(e).slice(0, 300) }); save(); console.log(f, 'ERROR', String(e).slice(0, 300)); }
}
await browser.close(); console.log('DONE2');
