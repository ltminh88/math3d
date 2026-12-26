// After-a-year probe: seed two full profiles (grade 3 + grade 1), walk every
// screen at four frames (+390x664 English) with real taps, audit cover/clip/
// overflow, measure boot time, save-code length and import time. No game code
// is changed; seeding uses window.__game plus direct IndexedDB writes in the
// exact shapes src/store/ writes.
//   npx vite build --mode test && npx vite preview --port 4175 --strictPort
//   node reports/after-a-year-probe.mjs
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:4175';
const OUT = '/tmp/after-a-year';
mkdirSync(OUT, { recursive: true });
const results = { screens: [], measures: {}, notes: [] };
const save = () => writeFileSync(`${OUT}/probe.json`, JSON.stringify(results, null, 1));
const log = (...a) => { console.log(...a); save(); };

// Skill ids from the catalog sources (entry('id', ...) in skill-catalog + family lists).
function skillIds() {
  const ids = new Set();
  const files = ['src/learning/skill-catalog.ts'];
  for (const dir of readdirSync('src', { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of readdirSync(`src/${dir.name}`)) {
      if (f.endsWith('-skill-entries.ts')) files.push(`src/${dir.name}/${f}`);
    }
  }
  for (const f of files) {
    for (const m of readFileSync(f, 'utf8').matchAll(/entry\('([a-z][a-z0-9-]*)'/g)) ids.add(m[1]);
  }
  return [...ids];
}
const SKILLS = skillIds();
const COSMETICS = [...readFileSync('src/shop/cosmetic-catalog.ts', 'utf8')
  .matchAll(/item\('([a-z0-9-]+)', '([a-z-]+)', \d+, '([a-z]+)'/g)]
  .map((m) => ({ id: m[1], slot: m[2], anchor: m[3] }));
log('skills', SKILLS.length, 'cosmetics', COSMETICS.length);

const auditFn = () => {
  const vw = innerWidth, vh = innerHeight, issues = [], seen = [];
  const picker = document.querySelector('#profile-picker');
  const dlg = document.querySelector('dialog[open]');
  const map = document.querySelector('#world-map');
  const scope = picker && !picker.hidden ? picker : dlg ?? (map && map.getBoundingClientRect().width > 0 && getComputedStyle(map).display !== 'none' ? map : null);
  const nameOf = (e) => `${e.id ? '#' + e.id : ''}.${[...e.classList].slice(0, 2).join('.')} "${(e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  for (const e of (scope ?? document).querySelectorAll('button,a,input,select,[role="button"]')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || r.height < 2 || s.display === 'none' || s.visibility === 'hidden' || e.disabled) continue;
    if (!(r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw)) continue;
    seen.push(nameOf(e));
    if (r.left < -1 || r.right > vw + 1)
      issues.push({ kind: 'offscreen-x', name: nameOf(e), rect: [r.x, r.y, r.width, r.height].map(Math.round) });
    const cx = Math.min(Math.max(r.x + r.width / 2, 1), vw - 1);
    const cy = Math.min(Math.max(r.y + r.height / 2, 1), vh - 1);
    const hit = document.elementFromPoint(cx, cy);
    if (hit && hit !== e && !e.contains(hit) && !hit.contains(e))
      issues.push({ kind: 'covered-center', name: nameOf(e), hit: nameOf(hit), rect: [r.x, r.y, r.width, r.height].map(Math.round) });
  }
  // Text clipped by its own box (big numbers in small pills/cards).
  for (const e of (scope ?? document).querySelectorAll('span,div,p,strong,b,td,th,li,h1,h2,h3')) {
    if (e.children.length || !(e.textContent || '').trim()) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || r.height < 2 || s.display === 'none' || s.visibility === 'hidden') continue;
    if (!(r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw)) continue;
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX === 'hidden' && s.textOverflow !== 'ellipsis')
      issues.push({ kind: 'text-clipped-x', name: nameOf(e), sw: e.scrollWidth, cw: e.clientWidth, rect: [r.x, r.y, r.width, r.height].map(Math.round) });
    if (e.scrollHeight > e.clientHeight + 2 && s.overflowY === 'hidden')
      issues.push({ kind: 'text-clipped-y', name: nameOf(e), sh: e.scrollHeight, ch: e.clientHeight, rect: [r.x, r.y, r.width, r.height].map(Math.round) });
  }
  // Long lists: scrollable areas and whether they can actually scroll.
  const scrollers = [...(scope ?? document).querySelectorAll('*')]
    .filter((e) => e.scrollHeight > e.clientHeight + 40)
    .map((e) => ({
      name: nameOf(e), scrollH: e.scrollHeight, clientH: e.clientHeight,
      overflowY: getComputedStyle(e).overflowY,
      rect: [e.getBoundingClientRect().x, e.getBoundingClientRect().y, e.getBoundingClientRect().width, e.getBoundingClientRect().height].map(Math.round),
    }))
    .filter((s) => s.rect[3] > 40)
    .slice(0, 8);
  return {
    issues, buttons: seen, scrollers,
    hScroll: document.documentElement.scrollWidth > vw + 1,
    text: (scope ?? document.body).innerText?.replace(/\n{2,}/g, '\n').slice(0, 1500),
  };
};

async function screen(page, kid, frame, label, shot = true) {
  await page.waitForTimeout(650);
  const a = await page.evaluate(auditFn);
  const file = `${OUT}/${kid}-${frame}-${label}.png`;
  if (shot) await page.screenshot({ path: file }).catch(() => {});
  results.screens.push({ kid, frame, label, ...a, shot: shot ? file : null });
  save();
  log(kid, frame, label, 'issues:', JSON.stringify(a.issues), 'hScroll:', a.hScroll);
  return a;
}
async function tap(page, sel, label) {
  const loc = page.locator(sel).first();
  if (!(await loc.isVisible().catch(() => false))) { log('  NOT VISIBLE', label, sel); return false; }
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const box = await loc.boundingBox().catch(() => null);
  if (!box) { log('  NO BOX', label, sel); return false; }
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(850);
  return true;
}
const visible = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
async function closeDialog(page) {
  if (await visible(page, '#close-dialog')) await tap(page, '#close-dialog', 'close');
  await page.waitForTimeout(450);
}
async function bootReady(page) {
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready', null, { timeout: 120000 });
  await page.waitForFunction(() => '__game' in window, null, { timeout: 60000 }).catch(() => {});
}
async function pickKid(page, learner) {
  const picker = page.locator('#profile-picker');
  if (await picker.isVisible().catch(() => false)) {
    await tap(page, `.profile-card[data-learner="${learner}"]`, `pick ${learner}`);
    await picker.waitFor({ state: 'hidden', timeout: 60000 }).catch(() => {});
  }
  await page.waitForTimeout(700);
}

// Direct IndexedDB writes in src/store shapes for what has no seed hook.
async function idbSeed(page, profileId, opts) {
  await page.evaluate(async ({ profileId, opts, skills, cosmetics }) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('math3d');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    const put = (store, value) => new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
    const get = (store, key) => new Promise((res, rej) => {
      const r = db.transaction(store).objectStore(store).get(key);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    await put('wallet', { profileId, coins: 99999, eCoins: 99999, xp: opts.xp });
    const day = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
    await put('meta', { key: `daily:${profileId}`, value: { lastDailyDay: day - 1, dailyStreak: 365 } });
    await put('meta', { key: `sessionCount:${profileId}`, value: 400 });
    const rewards = ['reward-mario-1h', 'reward-pokemon-game-1h', 'reward-pokemon-coin', 'reward-gift-20k', 'reward-gift-50k', 'reward-gift-100k'];
    const logEntries = [];
    for (let w = 51; w >= 0; w--) {
      const at = Date.now() - w * 7 * 86400000;
      logEntries.push({
        entryId: `year-${w}`, rewardId: rewards[w % rewards.length], at,
        status: w === 0 ? 'pending' : 'used',
        ...(w === 0 ? {} : { givenAt: at + 3600000, usedAt: at + 7200000 }),
      });
    }
    await put('meta', { key: `reward-log:${profileId}`, value: logEntries });
    const monday = day - ((new Date().getDay() + 6) % 7);
    await put('meta', { key: `reward-week:${profileId}`, value: { week: monday, rewardId: rewards[0], at: Date.now() } });
    if (opts.shop) {
      for (const c of cosmetics) await put('ownedCosmetics', { profileId, cosmeticId: c.id, acquiredAt: Date.now() - 86400000 });
      const profile = await get('profiles', profileId);
      const pick = (slot, anchor) => cosmetics.find((c) => c.slot === slot && c.anchor === anchor)?.id;
      profile.settings = {
        ...profile.settings,
        equipped: {
          vlm: { head: pick('vlm-outfit', 'head'), neck: pick('vlm-outfit', 'neck'), back: pick('vlm-outfit', 'back') },
          avatar: { head: pick('avatar-outfit', 'head'), neck: pick('avatar-outfit', 'neck'), back: pick('avatar-outfit', 'back') },
          decor: cosmetics.filter((c) => c.slot === 'village-decor').map((c) => c.id),
        },
      };
      await put('profiles', profile);
    }
    // Every skill + table fact: box 5 (all stickers), last seen 40 days ago (all due).
    const stat = {
      attempts: 200, correct: 190, totalMs: 200000, box: 5, lastSeenSession: 1,
      lastSeenAt: Date.now() - 40 * 86400000, streak: 10, fluent: true, errs: [],
      recent: 1023, recentCount: 10, seen: [],
    };
    const tx = db.transaction('factStats', 'readwrite');
    const store = tx.objectStore('factStats');
    for (const id of skills) store.put({ profileId, key: `sk:${id}`, ...stat });
    for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) {
      store.put({ profileId, key: `mul:${Math.min(a, b)}x${Math.max(a, b)}`, ...stat });
      store.put({ profileId, key: `div:${a * b}/${a}`, ...stat });
    }
    await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
  }, { profileId, opts, skills: SKILLS, cosmetics: COSMETICS });
}

const GRADE3_STAGES = { field: 6, forest: 6, city: 6, tower: 6, garden: 5, valley: 5, workshop: 5, cave: 5, market: 5, numberfort: 5, island: 49, look: 52 };
const GRADE1_STAGES = { island: 49, look: 52, 'look-wb': 21, 'look-ex': 57 };

async function seedKid(page, learner, stages, opts) {
  await page.evaluate(async (stages) => {
    const g = window.__game;
    await g.seedProgress({ bridgeComplete: true, questComplete: true, completedLevels: Object.keys(stages) });
    for (const [lvl, n] of Object.entries(stages)) await g.seedStageProgress(lvl, Array(n).fill(3));
  }, stages);
  const profileId = await page.evaluate(() => window.__game.snapshot().profile.id);
  await idbSeed(page, profileId, opts);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
  await bootReady(page);
  await pickKid(page, learner);
  const snap = await page.evaluate(() => window.__game.snapshot());
  log(learner, 'seeded snapshot wallet', JSON.stringify(snap.wallet), 'daily', JSON.stringify(snap.daily),
    'levels', Object.keys(snap.levelProgress).length, 'facts', Object.keys(snap.factStats).length,
    'owned', snap.ownedCosmetics.length, 'rewardLog', snap.rewardLog?.length);
  return snap;
}

async function shopWalk(page, kid, frame) {
  const sel = (await visible(page, '#open-shop')) ? '#open-shop' : '#english-home-shop';
  if (!(await tap(page, sel, 'shop'))) return;
  await screen(page, kid, frame, 'shop-first-tab');
  const tabs = await page.evaluate(() =>
    [...document.querySelectorAll('[id^="shop-tab-"]')].map((e) => e.id));
  results.notes.push(`${kid} ${frame} shop tabs: ${tabs.join(',')}`);
  for (const id of tabs) {
    await tap(page, `#${id}`, id);
    await screen(page, kid, frame, id);
    // scroll the tab content to the bottom (gift journal is long)
    const sc = await page.evaluate(async () => {
      const dlg = document.querySelector('dialog[open]');
      const cands = [...(dlg ?? document).querySelectorAll('*')]
        .filter((e) => e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
      const el = cands.sort((a, b) => b.clientHeight - a.clientHeight)[0];
      if (!el) return null;
      el.scrollTop = el.scrollHeight;
      await new Promise((r) => setTimeout(r, 500));
      return { cls: el.className, scrollH: el.scrollHeight, clientH: el.clientHeight, top: Math.round(el.scrollTop) };
    });
    results.notes.push(`${kid} ${frame} ${id} scroll: ${JSON.stringify(sc)}`);
    await screen(page, kid, frame, `${id}-bottom`);
  }
  await closeDialog(page);
}

async function settingsWalk(page, kid, frame) {
  const sel = (await visible(page, '#settings')) ? '#settings' : '#english-home-settings';
  if (!(await tap(page, sel, 'settings'))) return null;
  await screen(page, kid, frame, 'settings');
  await page.evaluate(async () => {
    const dlg = document.querySelector('dialog[open]');
    const cands = [...(dlg ?? document).querySelectorAll('*')]
      .filter((e) => e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
    const el = cands.sort((a, b) => b.clientHeight - a.clientHeight)[0];
    if (el) { el.scrollTop = el.scrollHeight; await new Promise((r) => setTimeout(r, 500)); }
  });
  await screen(page, kid, frame, 'settings-bottom');
  let code = null;
  if (await tap(page, '#export-save-code', 'export')) {
    await screen(page, kid, frame, 'export-code');
    code = await page.locator('#save-code-output').inputValue().catch(() => null);
    if (code) { results.measures[`codeLength_${kid}`] = code.length; results[`code_${kid}`] = code; save(); }
  }
  await closeDialog(page);
  return code;
}

async function grade3Walk(page, frame) {
  await screen(page, 'grade3', frame, 'welcome');
  await tap(page, '#play', 'play');
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await screen(page, 'grade3', frame, 'world');
  const quest = await page.evaluate(() => document.querySelector('#quest-card')?.innerText?.replace(/\s+/g, ' ').slice(0, 300));
  results.notes.push(`grade3 ${frame} quest-card: ${quest}`);
  if (await tap(page, '#open-map', 'map')) {
    await screen(page, 'grade3', frame, 'map');
    const cards = await page.evaluate(() =>
      [...document.querySelectorAll('#map-regions button, #world-map button, dialog[open] button')]
        .filter((e) => e.getBoundingClientRect().width > 0 && e.id !== 'close-map')
        .map((e) => ({ id: e.id, cls: e.className, text: (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) })));
    results.notes.push(`grade3 ${frame} map buttons: ${JSON.stringify(cards)}`);
    // Tap each level card in turn, audit its detail.
    const n = await page.locator('#map-regions button').count().catch(() => 0);
    for (let i = 0; i < n; i++) {
      const btn = page.locator('#map-regions button').nth(i);
      const label = ((await btn.textContent().catch(() => '')) || `card${i}`).trim().replace(/\s+/g, ' ').slice(0, 30);
      await btn.scrollIntoViewIfNeeded().catch(() => {});
      const box = await btn.boundingBox().catch(() => null);
      if (!box) continue;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(700);
      await screen(page, 'grade3', frame, `map-card-${i}`, false);
      results.notes.push(`grade3 ${frame} map-card-${i}: ${label}`);
    }
    if (await visible(page, '#close-map')) await tap(page, '#close-map', 'close map');
    else await closeDialog(page);
  }
  if (await tap(page, '#open-daily', 'daily')) {
    await screen(page, 'grade3', frame, 'daily');
    await closeDialog(page);
  }
  if (await tap(page, '#open-lesson', 'lesson')) {
    await screen(page, 'grade3', frame, 'lesson');
    await closeDialog(page);
  }
  // Quick check lives in the guide; try help/guide entries.
  let qc = false;
  await page.evaluate(() => window.__game?.teleport(-3, 3.6)).catch(() => {});
  await page.waitForTimeout(900);
  for (const sel of ['#interact', '#milo-label', '#help']) {
    if (await visible(page, sel)) {
      await tap(page, sel, `guide ${sel}`);
      await screen(page, 'grade3', frame, `guide-${sel.slice(1)}`);
      if (await visible(page, '#quick-check-guide-button')) {
        await tap(page, '#quick-check-guide-button', 'quick check');
        await page.waitForTimeout(1500);
        await screen(page, 'grade3', frame, 'quick-check');
        qc = true;
        await closeDialog(page);
      }
      await closeDialog(page);
      if (qc) break;
    }
  }
  if (!qc) results.notes.push(`grade3 ${frame} quick-check button not found`);
  // Sticker book: real button if present, else the test hook (noted).
  let stickerVia = 'button';
  if (!(await tap(page, '#sticker-book-button', 'sticker book'))) {
    stickerVia = 'hook';
    await page.evaluate(() => window.__game.openStickerBook());
    await page.waitForTimeout(900);
  }
  results.notes.push(`grade3 ${frame} sticker via ${stickerVia}`);
  for (let p = 0; p < 16; p++) {
    await screen(page, 'grade3', frame, `stickers-p${p}`, p === 0);
    if (!(await visible(page, '#sticker-next'))) break;
    const before = await page.evaluate(() => document.querySelector('dialog[open]')?.innerText);
    await tap(page, '#sticker-next', 'sticker next');
    const after = await page.evaluate(() => document.querySelector('dialog[open]')?.innerText);
    if (before === after) { results.notes.push(`grade3 ${frame} sticker pages ended at ${p}`); break; }
  }
  await closeDialog(page);
  await shopWalk(page, 'grade3', frame);
  return settingsWalk(page, 'grade3', frame);
}

async function grade1Walk(page, frame) {
  await screen(page, 'grade1', frame, 'welcome');
  if (await visible(page, '#play-english')) await tap(page, '#play-english', 'english home');
  await page.waitForTimeout(1300);
  await screen(page, 'grade1', frame, 'english-home-top');
  const sc = await page.evaluate(async () => {
    const cands = [...document.querySelectorAll('*')]
      .filter((e) => e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
    const el = cands.sort((a, b) => b.clientHeight - a.clientHeight)[0];
    if (!el) return null;
    const steps = [];
    for (let i = 1; i <= 4; i++) {
      el.scrollTop = (el.scrollHeight - el.clientHeight) * i / 4;
      await new Promise((r) => setTimeout(r, 450));
      steps.push(Math.round(el.scrollTop));
    }
    return { cls: el.className, scrollH: el.scrollHeight, clientH: el.clientHeight, steps };
  });
  results.notes.push(`grade1 ${frame} home scroll: ${JSON.stringify(sc)}`);
  await screen(page, 'grade1', frame, 'english-home-bottom');
  await page.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollTop) e.scrollTop = 0; scrollTo(0, 0); });
  await page.waitForTimeout(500);
  if (await tap(page, '#open-daily', 'daily')) {
    await screen(page, 'grade1', frame, 'daily');
    await closeDialog(page);
  }
  await shopWalk(page, 'grade1', frame);
  return settingsWalk(page, 'grade1', frame);
}

const FRAMES = [
  ['1194x834', 1194, 834, 'vi'],
  ['834x1194', 834, 1194, 'vi'],
  ['390x664', 390, 664, 'vi'],
  ['844x390', 844, 390, 'vi'],
  ['390x664-en', 390, 664, 'en'],
];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  // Fresh-profile boot times (3 clean contexts).
  const freshBoots = [];
  for (let i = 0; i < 3; i++) {
    const c = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, locale: 'vi-VN' });
    const p = await c.newPage();
    const t0 = Date.now();
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await bootReady(p);
    await p.locator('#profile-picker').waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
    freshBoots.push(Date.now() - t0);
    await c.close();
  }
  results.measures.freshBootMs = freshBoots;
  log('fresh boots', freshBoots);

  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, locale: 'vi-VN' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => results.notes.push(`pageerror: ${String(e).slice(0, 200)}`));
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await bootReady(page);
  await screen(page, 'both', '1194x834', 'picker');
  await pickKid(page, 'grade3');
  await tap(page, '#play', 'play');
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60000 }).catch(() => {});
  await seedKid(page, 'grade3', GRADE3_STAGES, { xp: 250000, shop: true });

  // Seeded boot times (reload to welcome after picking is not needed: picker shows).
  const seededBoots = [];
  for (let i = 0; i < 3; i++) {
    const t0 = Date.now();
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
    await bootReady(page);
    await page.locator('#profile-picker').waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
    seededBoots.push(Date.now() - t0);
  }
  results.measures.seededBootMs = seededBoots;
  log('seeded boots', seededBoots);

  let code3 = null;
  for (const [frame, w, h, lang] of FRAMES) {
   try {
    await page.setViewportSize({ width: w, height: h });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
    await bootReady(page);
    if (frame === '844x390') await page.evaluate(() => {
      const st = document.createElement('style');
      st.textContent = ':root{--notch-left:47px;--notch-right:47px}';
      document.head.append(st);
    });
    await pickKid(page, 'grade3');
    if (lang === 'en' && await visible(page, '#language')) {
      await tap(page, '#language', 'language EN');
      await page.waitForTimeout(1500);
      await bootReady(page).catch(() => {});
      await pickKid(page, 'grade3');
    }
    const code = await grade3Walk(page, frame).catch((e) => { log('grade3 walk error', frame, String(e).slice(0, 200)); return null; });
    if (code) code3 = code;
    if (lang === 'en' && await visible(page, '#language')) {
      await tap(page, '#language', 'language back VI').catch(() => {});
      await page.waitForTimeout(1500);
    }
   } catch (e) { log('grade3 frame error', frame, String(e).slice(0, 200)); }
  }
  results.measures.codeGrade3Length = code3?.length ?? null;
  log('code grade3 length', results.measures.codeGrade3Length);

  // Grade 1 in the same device.
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
  await bootReady(page);
  await pickKid(page, 'grade1');
  await seedKid(page, 'grade1', GRADE1_STAGES, { xp: 150000, shop: false });
  let code1 = null;
  for (const [frame, w, h, lang] of FRAMES) {
   try {
    await page.setViewportSize({ width: w, height: h });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
    await bootReady(page);
    if (frame === '844x390') await page.evaluate(() => {
      const st = document.createElement('style');
      st.textContent = ':root{--notch-left:47px;--notch-right:47px}';
      document.head.append(st);
    });
    await pickKid(page, 'grade1');
    if (lang === 'en' && await visible(page, '#language')) {
      await tap(page, '#language', 'language EN');
      await page.waitForTimeout(1500);
      await bootReady(page).catch(() => {});
      await pickKid(page, 'grade1');
    }
    const code = await grade1Walk(page, frame).catch((e) => { log('grade1 walk error', frame, String(e).slice(0, 200)); return null; });
    if (code) code1 = code;
    if (lang === 'en' && await visible(page, '#language')) {
      await tap(page, '#language', 'language back VI').catch(() => {});
      await page.waitForTimeout(1500);
    }
   } catch (e) { log('grade1 frame error', frame, String(e).slice(0, 200)); }
  }
  results.measures.codeGrade1Length = code1?.length ?? null;
  log('code grade1 length', results.measures.codeGrade1Length);
  await ctx.close();

  // Import timing in a clean device, each code.
  for (const [kid, code] of [['grade3', code3], ['grade1', code1]]) {
    if (!code) continue;
    const c = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, locale: 'vi-VN' });
    const p = await c.newPage();
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await bootReady(p);
    await pickKid(p, kid);
    // Grade 1 imports through settings; grade 3 from the welcome screen.
    if (!(await visible(p, '#import-save-code'))) {
      const sel = (await visible(p, '#settings')) ? '#settings' : '#english-home-settings';
      await tap(p, sel, 'settings for import');
      await tap(p, '#settings-enter-save-code', 'enter save code');
    } else {
      await tap(p, '#import-save-code', 'import');
    }
    await p.locator('#save-code-input').fill(code);
    const t0 = Date.now();
    await tap(p, '#save-code-confirm', 'confirm import');
    // PIN step may appear (set a PIN), then overwrite confirm.
    for (let i = 0; i < 40; i++) {
      if (await visible(p, '#overwrite-yes')) { await tap(p, '#overwrite-yes', 'overwrite yes'); break; }
      if (await visible(p, '#shop-pin-title')) {
        for (const d of '0582') await p.locator(`.pin-key[data-digit="${d}"]`).click();
        await p.locator('[data-action="pin-ok"]').click();
        await p.waitForTimeout(500);
        continue;
      }
      const err = await p.locator('#save-code-error').textContent().catch(() => null);
      if (err && await visible(p, '#save-code-error')) { results.notes.push(`import ${kid} error: ${err}`); break; }
      if (!(await visible(p, '#save-code-input'))) break;
      await p.waitForTimeout(400);
    }
    await p.waitForTimeout(1200);
    results.measures[`importMs_${kid}`] = Date.now() - t0;
    const snap = await p.evaluate(() => window.__game?.snapshot()).catch(() => null);
    results.notes.push(`import ${kid}: wallet ${JSON.stringify(snap?.wallet)} levels ${snap ? Object.keys(snap.levelProgress).length : '?'}`);
    log('import', kid, results.measures[`importMs_${kid}`], 'ms');
    await c.close();
  }
} finally {
  save();
  await browser.close();
}
console.log('DONE', JSON.stringify(results.measures));
