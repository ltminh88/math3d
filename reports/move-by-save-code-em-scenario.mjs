// Younger child on reviewer/save-code-for-every-child (settings import button).
//   BASE_URL=http://localhost:4174 node reports/move-by-save-code-em-scenario.mjs
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const BASE = process.env.BASE_URL ?? 'http://localhost:4174';
const PIN = '0582';
const out = {};
const log = (s) => { console.error(s); writeFileSync('/tmp/move-em-partial.json', JSON.stringify(out, null, 1)); };
async function boot(page, name) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready', null, { timeout: 120000 });
  await page.waitForFunction(() => '__game' in window);
  const picker = page.locator('#profile-picker');
  if (await picker.isVisible().catch(() => false)) {
    await picker.locator('.profile-card', { hasText: name }).click();
    await picker.waitFor({ state: 'hidden' });
  }
  await page.waitForTimeout(800);
}
const snap = (page) => page.evaluate(() => window.__game?.snapshot());
const ls = (page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
async function typePin(page) {
  for (const d of PIN) await page.locator(`.pin-key[data-digit="${d}"]`).click();
  await page.locator('[data-action="pin-ok"]').click();
  await page.waitForTimeout(400);
}
async function passPin(page) {
  const title = page.locator('#shop-pin-title');
  await title.waitFor({ state: 'visible', timeout: 30000 });
  const setting = /Đặt mã PIN/.test((await title.textContent()) ?? '');
  await typePin(page);
  if (setting) await typePin(page);
  await title.waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {});
}
async function openSettings(page) {
  await page.evaluate(() => document.querySelector('#close-dialog')?.click());
  await page.waitForTimeout(400);
  await page.locator('#settings').click();
  await page.waitForTimeout(600);
}
async function exportCode(page) {
  await openSettings(page);
  await page.locator('#export-save-code').click();
  const code = await page.locator('#save-code-output').inputValue();
  await page.locator('#close-dialog').click();
  return code;
}
async function importViaSettings(page, code, { cancelPin = false } = {}) {
  await openSettings(page);
  const btn = page.locator('#settings-enter-save-code');
  out.enterButtonText = await btn.textContent().catch(() => null);
  await btn.click();
  await page.locator('#save-code-input').fill(code);
  await page.locator('#save-code-confirm').click();
  if (cancelPin) {
    await page.locator('#shop-pin-title').waitFor({ state: 'visible', timeout: 30000 });
    await page.locator('[data-action="pin-cancel"]').click();
    await page.waitForTimeout(600);
    return page.evaluate(() => ({
      inputValue: document.querySelector('#save-code-input')?.value ?? null,
      dialogOpen: document.querySelector('#dialog')?.hasAttribute('open'),
    }));
  }
  await passPin(page);
  const who = page.locator('#import-who');
  const warning = (await who.isVisible().catch(() => false)) ? await who.textContent() : null;
  const yes = page.locator('#overwrite-yes');
  if (await yes.isVisible().catch(() => false)) await yes.click();
  await page.waitForTimeout(800);
  const err = page.locator('#save-code-error');
  return { warning, error: (await err.isVisible().catch(() => false)) ? await err.textContent() : null };
}
async function buyGift(page) {
  await page.locator('#english-home-shop').click();
  await page.waitForTimeout(600);
  await page.locator('#shop-tab-rewards').click();
  const card = page.locator('[data-card="reward-gift-20k"]');
  await card.locator('[data-action="ask"]').click();
  const setBtn = card.locator('[data-action="pin-set-for-buy"]');
  if (await setBtn.isVisible().catch(() => false)) {
    await setBtn.click();
    await passPin(page);
    await card.locator('[data-action="ask"]').click();
  }
  await card.locator('[data-action="buy"]').click();
  await page.waitForTimeout(600);
  await page.locator('#close-dialog').click();
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const oldCtx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 834, height: 1194 } });
  const old = await oldCtx.newPage();
  await boot(old, 'Em Thử');
  await old.evaluate(async () => {
    const g = window.__game;
    await g.seedProgress({ eCoins: 5000, wornAvatar: { head: 'avatar-blue-cap' } });
    for (const [lvl, stars] of [['cec', [3, 2, 3, 3]], ['look', [2, 2, 3, 3, 2]], ['look-ex', [3, 2]]])
      await g.seedStageProgress(lvl, stars).catch(() => {});
    const facts = {};
    for (let a = 2; a <= 9; a++) for (let b = a; b <= 9; b++)
      facts[`mul:${a}x${b}`] = { box: 5, attempts: 30, correct: 28 };
    await g.seedFactStats(facts).catch(() => {});
  });
  await buyGift(old);
  out.oldSnap = await snap(old);
  out.oldLs = await ls(old);
  await old.screenshot({ animations: 'disabled', timeout: 120000, path: 'reports/move-by-save-code-em-before.png' });
  out.codeEm = await exportCode(old);
  log('em code length ' + out.codeEm.length);
  // older child's code from the same old device
  await openSettings(old);
  await old.locator('#switch-player').click();
  await old.locator('#profile-picker .profile-card', { hasText: 'Anh Thử' }).click();
  await old.waitForTimeout(800);
  await old.evaluate(() => window.__game.seedProgress({ bridgeComplete: true, completedLevels: ['field'], eCoins: 900 }));
  out.codeAnh = await exportCode(old);
  log('anh code length ' + out.codeAnh.length);

  const newCtx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 834, height: 1194 } });
  const neu = await newCtx.newPage();
  await boot(neu, 'Em Thử');
  out.newBefore = await snap(neu);
  out.importEm = await importViaSettings(neu, out.codeEm);
  out.newAfter = await snap(neu);
  out.newLs = await ls(neu);
  await neu.screenshot({ animations: 'disabled', timeout: 120000, path: 'reports/move-by-save-code-em-after.png' });
  log('em import done');
  // older child's code while younger is playing
  out.importAnhIntoEm = await importViaSettings(neu, out.codeAnh);
  out.afterAnhCode = await snap(neu);
  log('anh code into em done');
  // restore em, then wrong char, newline, cancel at PIN
  out.restoreEm = await importViaSettings(neu, out.codeEm);
  const bad = out.codeEm.slice(0, 100) + (out.codeEm[100] === 'A' ? 'B' : 'A') + out.codeEm.slice(101);
  out.wrongChar = await importViaSettings(neu, bad);
  out.afterWrongChar = await snap(neu);
  const messy = out.codeEm.slice(0, 300) + '\n' + out.codeEm.slice(300);
  out.newline = await importViaSettings(neu, messy);
  out.cancelPin = await importViaSettings(neu, out.codeEm, { cancelPin: true });
  out.afterCancel = await snap(neu);
  log('cases done');
  // frames: import dialog fits, no horizontal scroll
  out.frames = {};
  for (const [w, h] of [[834, 1194], [1133, 670], [390, 664], [667, 331]]) {
    await neu.setViewportSize({ width: w, height: h });
    await neu.evaluate(() => document.querySelector('#close-dialog')?.click());
    await neu.waitForTimeout(400);
    await openSettings(neu);
    await neu.locator('#settings-enter-save-code').click();
    await neu.waitForTimeout(600);
    out.frames[`${w}x${h}`] = await neu.evaluate(() => {
      const d = document.querySelector('#dialog');
      const c = document.querySelector('#dialog-content');
      const input = document.querySelector('#save-code-input');
      const btn = document.querySelector('#save-code-confirm');
      const r = (el) => el ? { left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right, top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom } : null;
      return {
        dialog: r(d), input: r(input), confirm: r(btn),
        contentScrollW: c?.scrollWidth, contentClientW: c?.clientWidth,
        docScrollW: document.documentElement.scrollWidth, innerW: innerWidth,
      };
    });
    await neu.screenshot({ animations: 'disabled', timeout: 120000, path: `reports/move-by-save-code-em-${w}x${h}.png` });
    await neu.locator('#close-dialog').click().catch(() => {});
  }
  log('frames done');
} finally {
  writeFileSync('/tmp/move-em-partial.json', JSON.stringify(out, null, 1));
  await browser.close();
}
console.log(JSON.stringify(out, null, 1));
