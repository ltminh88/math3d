// R1157: walk every grade-1 screen on reviewer/save-code-for-every-child, audit cover/dead-ends.
//   node reports/r1157-walk.mjs   (preview of that branch on :4174)
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const BASE = 'http://localhost:4174';
const OUT = '/tmp/r1157';
mkdirSync(OUT, { recursive: true });
const results = [];
const save = () => writeFileSync(`${OUT}/walk.json`, JSON.stringify(results, null, 1));

const auditFn = () => {
  const vw = innerWidth, vh = innerHeight, issues = [], seen = [];
  const picker = document.querySelector('#profile-picker');
  const dlg = document.querySelector('dialog[open]');
  const scope = picker && !picker.hidden ? picker : dlg;
  const els = [...(scope ?? document).querySelectorAll('button,a,input,select,[role="button"]')];
  for (const e of els) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || r.height < 2 || s.display === 'none' || s.visibility === 'hidden' || e.disabled) continue;
    const name = `${e.id ? '#' + e.id : ''}.${[...e.classList].slice(0, 2).join('.')} "${(e.textContent || e.value || '').trim().slice(0, 36)}"`;
    const inView = r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    if (!inView) continue;
    seen.push(name);
    if (r.left < -1 || r.right > vw + 1) issues.push({ kind: 'offscreen-x', name, rect: [r.x, r.y, r.width, r.height].map(Math.round) });
    const cx = Math.min(Math.max(r.x + r.width / 2, 1), vw - 1), cy = Math.min(Math.max(r.y + r.height / 2, 1), vh - 1);
    const hit = document.elementFromPoint(cx, cy);
    if (hit && hit !== e && !e.contains(hit) && !hit.contains(e))
      issues.push({ kind: 'covered-center', name, hit: `${hit.id ? '#' + hit.id : ''}.${[...hit.classList].slice(0, 2).join('.')} "${(hit.textContent || '').trim().slice(0, 30)}"`, rect: [r.x, r.y, r.width, r.height].map(Math.round) });
    if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === 'hidden')
      issues.push({ kind: 'text-clipped-x', name, sw: e.scrollWidth, cw: e.clientWidth });
  }
  const hScroll = document.documentElement.scrollWidth > vw + 1;
  return { issues, buttons: seen, hScroll, docW: document.documentElement.scrollWidth };
};

async function screen(page, frame, label) {
  await page.waitForTimeout(700);
  const a = await page.evaluate(auditFn);
  const shot = `${OUT}/${frame}-${label}.png`;
  await page.screenshot({ path: shot });
  results.push({ frame, label, ...a, shot });
  save();
  console.log(frame, label, 'issues:', JSON.stringify(a.issues), 'hScroll:', a.hScroll);
  return a;
}
async function tap(page, sel, label) {
  const loc = page.locator(sel).first();
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const box = await loc.boundingBox();
  if (!box) { console.log('  NO BOX', label, sel); return false; }
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(900);
  console.log('  tapped', label);
  return true;
}
const visible = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);

async function walk(browser, frame, w, h, lang) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, locale: 'vi-VN' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => results.push({ frame, label: 'pageerror', err: String(e).slice(0, 200) }));
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready', null, { timeout: 120000 });
  await page.waitForTimeout(800);
  if (frame === '844x390') await page.evaluate(() => {
    const st = document.createElement('style');
    st.textContent = ':root{--notch-left:47px;--notch-right:47px}';
    document.head.append(st);
  });
  await screen(page, frame, '01-picker');
  await tap(page, '.profile-card[data-learner="grade1"]', 'grade1 card (real tap)');
  await page.waitForFunction(() => document.querySelector('#profile-picker')?.hidden, null, { timeout: 60000 }).catch(() => results.push({ frame, label: 'picker-still-open-after-tap-60s' }));
  await screen(page, frame, '02-welcome');
  if (lang === 'en') { await tap(page, '#language', 'language EN'); await screen(page, frame, '02b-welcome-en'); }
  await tap(page, '#play-english', 'Tieng Anh lop 1');
  await page.waitForTimeout(1500);
  await screen(page, frame, '03-english-home-top');
  // scroll english home top -> bottom
  const scrolled = await page.evaluate(async () => {
    const cands = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
    const el = cands.sort((a, b) => b.clientHeight - a.clientHeight)[0];
    if (!el) return { none: true, docH: document.documentElement.scrollHeight, vh: innerHeight };
    const steps = [];
    for (let i = 1; i <= 6; i++) {
      el.scrollTop = (el.scrollHeight - el.clientHeight) * i / 6;
      await new Promise((r) => setTimeout(r, 350));
      steps.push(Math.round(el.scrollTop));
    }
    return { cls: el.className, scrollH: el.scrollHeight, clientH: el.clientHeight, steps };
  });
  results.push({ frame, label: 'home-scroll', ...scrolled });
  await screen(page, frame, '04-english-home-bottom');
  await page.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollTop) e.scrollTop = 0; scrollTo(0, 0); });
  await page.waitForTimeout(500);
  // book card if present, else stage card 1 directly
  const bookSel = '[data-book], .book-card, .english-book-card';
  if (await visible(page, bookSel)) { await tap(page, bookSel, 'book card'); await screen(page, frame, '05-stage-map'); }
  const stageSel = '.english-home-card[data-stage="1"], [data-stage="1"]';
  await tap(page, stageSel, 'stage 1');
  await page.waitForTimeout(1800);
  await screen(page, frame, '06-stage1-q1');
  // answer: one right, one wrong (use currentAnswer when exposed)
  for (const mode of ['right', 'wrong']) {
    const info = await page.evaluate(() => ({
      ans: window.__game?.island?.currentAnswer?.() ?? null,
      btns: [...document.querySelectorAll('.english-run button, .island-panel button, #dialog button')]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden'; })
        .map((e) => ({ id: e.id, cls: e.className, text: (e.textContent || '').trim().slice(0, 40), label: e.getAttribute('aria-label') })),
    }));
    results.push({ frame, label: `answer-${mode}-info`, ...info });
    save();
    console.log(frame, mode, JSON.stringify(info).slice(0, 600));
    const picked = await page.evaluate(({ ans, mode }) => {
      const btns = [...document.querySelectorAll('.english-run button, .island-panel button')]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.disabled; })
        .filter((e) => !/close|exit|hint|listen|sound|back/i.test(`${e.id} ${e.className}`));
      if (!btns.length) return null;
      const want = ans ? String(ans.label ?? ans.text ?? ans.word ?? ans.letter ?? ans.value ?? '') : '';
      let idx = want ? btns.findIndex((e) => (e.textContent || '').trim() === want || e.getAttribute('aria-label') === want) : -1;
      if (typeof ans?.index === 'number') idx = ans.index;
      if (idx < 0) idx = 0;
      if (mode === 'wrong') idx = btns.findIndex((_, i) => i !== idx);
      const e = btns[idx]; if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, text: (e.textContent || '').trim().slice(0, 40), idx };
    }, { ans: info.ans, mode });
    if (picked) { await page.touchscreen.tap(picked.x, picked.y); console.log(frame, 'answered', mode, picked); }
    await page.waitForTimeout(1600);
    await screen(page, frame, `07-after-${mode}`);
    // advance if a next/continue button shows
    const next = page.locator('button', { hasText: /Tiếp|Next|Câu tiếp|Tiếp tục/ }).first();
    if (await next.isVisible().catch(() => false)) { await next.click().catch(() => {}); await page.waitForTimeout(1200); }
  }
  // exit run
  for (const sel of ['#close-dialog', '.island-exit', '[data-action="exit"]', 'button[aria-label*="Thoát"]', 'button[aria-label*="Đóng"]', 'button[aria-label*="Close"]', 'button[aria-label*="Exit"]']) {
    if (await visible(page, sel)) { await tap(page, sel, 'exit run ' + sel); break; }
  }
  await page.waitForTimeout(1000);
  // confirm-leave dialog if any
  const leave = page.locator('button', { hasText: /Thoát|Rời|Đồng ý|Leave|Yes/ }).first();
  if (await leave.isVisible().catch(() => false)) { await leave.click().catch(() => {}); await page.waitForTimeout(1000); }
  await screen(page, frame, '08-after-exit');
  // daily practice
  if (await visible(page, '#open-daily')) { await tap(page, '#open-daily', 'daily'); await page.waitForTimeout(1500); await screen(page, frame, '09-daily'); }
  else results.push({ frame, label: 'daily-button-not-visible' });
  if (await visible(page, '#close-dialog')) await tap(page, '#close-dialog', 'close daily');
  await page.waitForTimeout(600);
  // shop
  const shopSel = (await visible(page, '#english-home-shop')) ? '#english-home-shop' : '#shop';
  if (await visible(page, shopSel)) { await tap(page, shopSel, 'shop'); await page.waitForTimeout(1500); await screen(page, frame, '10-shop'); }
  else results.push({ frame, label: 'shop-button-not-visible' });
  if (await visible(page, '#close-dialog')) await tap(page, '#close-dialog', 'close shop');
  await page.waitForTimeout(600);
  // settings
  if (await visible(page, '#settings')) { await tap(page, '#settings', 'settings'); await page.waitForTimeout(1200); await screen(page, frame, '11-settings'); }
  if (await visible(page, '#close-dialog')) await tap(page, '#close-dialog', 'close settings');
  await page.waitForTimeout(600);
  // back to first screen
  for (const sel of ['#english-home-back', 'button[aria-label*="menu" i]', '.brand']) {
    if (await visible(page, sel)) { await tap(page, sel, 'back ' + sel); break; }
  }
  await page.waitForTimeout(1200);
  await screen(page, frame, '12-back-first');
  await ctx.close();
}

const browser = await chromium.launch();
const frames = [
  ['834x1194', 834, 1194, 'vi'],
  ['1194x834', 1194, 834, 'vi'],
  ['390x664', 390, 664, 'vi'],
  ['390x664-en', 390, 664, 'en'],
  ['844x390', 844, 390, 'vi'],
];
for (const [f, w, h, lang] of frames) {
  try { await walk(browser, f, w, h, lang); }
  catch (e) { results.push({ frame: f, label: 'walk-error', err: String(e).slice(0, 300) }); save(); console.log(f, 'ERROR', String(e).slice(0, 300)); }
}
await browser.close();
console.log('DONE');
