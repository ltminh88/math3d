// Scenario for reports/move-by-save-code.md. Needs the test build served:
//   npm run build:test && npm run preview -- --port 4173 --strictPort
//   node reports/move-by-save-code-scenario.mjs > /tmp/move-by-save-code.json
// Two clean browser contexts: the old device (both children played/seeded
// through window.__game and real taps) and the new device (codes imported
// in reverse order), plus same-name and whitespace variants.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:4173';
const PIN = '0582';
const out = { steps: [] };
const log = (s) => { out.steps.push(s); console.error(s); writeFileSync('/tmp/move-partial.json', JSON.stringify(out, null, 1)); };

async function boot(page, name) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready', null, { timeout: 120000 });
  await page.waitForFunction(() => '__game' in window);
  const picker = page.locator('#profile-picker');
  if (await picker.isVisible().catch(() => false)) {
    await picker.locator('.profile-card', { hasText: name }).click();
    await picker.waitFor({ state: 'hidden' });
  }
}
async function play(page) {
  const btn = page.locator('#play');
  if (await btn.isVisible().catch(() => false)) await btn.click();
  await page.waitForFunction(() => document.body.classList.contains('playing'), null, { timeout: 60000 }).catch(() => {});
}
const snap = (page) => page.evaluate(() => window.__game?.snapshot());
async function dump(page) {
  return page.evaluate(async () => {
    const ls = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
    const idb = {};
    for (const info of await indexedDB.databases()) {
      if (!info.name) continue;
      idb[info.name] = await new Promise((resolve) => {
        const req = indexedDB.open(info.name);
        req.onsuccess = () => {
          const db = req.result; const stores = {};
          const tx = db.transaction([...db.objectStoreNames], 'readonly');
          let left = db.objectStoreNames.length;
          if (!left) resolve(stores);
          for (const name of db.objectStoreNames) {
            const get = tx.objectStore(name).getAll();
            get.onsuccess = () => { stores[name] = get.result; if (--left === 0) resolve(stores); };
            get.onerror = () => { stores[name] = 'ERROR'; if (--left === 0) resolve(stores); };
          }
        };
        req.onerror = () => resolve('ERROR');
      });
    }
    return { localStorage: ls, indexedDB: idb, snapshot: window.__game?.snapshot() };
  });
}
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
async function exportCode(page) {
  const opener = (await page.locator('#settings').isVisible().catch(() => false)) ? '#settings' : '#english-home-settings';
  await page.locator(opener).click();
  await page.locator('#export-save-code').click();
  const code = await page.locator('#save-code-output').inputValue();
  await page.locator('#close-dialog').click();
  return code;
}
async function importCode(page, code) {
  // From the start screen when present, else settings has no import: reload to welcome.
  const btn = page.locator('#import-save-code');
  if (!(await btn.isVisible().catch(() => false))) {
    const opener = (await page.locator('#settings').isVisible().catch(() => false)) ? '#settings' : '#english-home-settings';
    await page.locator(opener).click().catch(() => {});
    await page.locator('#return-menu').click().catch(() => {});
    await page.waitForTimeout(800);
  }
  await page.locator('#import-save-code').click();
  await page.locator('#save-code-input').fill(code);
  await page.locator('#save-code-confirm').click();
  await passPin(page);
  const yes = page.locator('#overwrite-yes');
  if (await yes.isVisible().catch(() => false)) await yes.click();
  await page.waitForTimeout(800);
  const err = page.locator('#save-code-error');
  return (await err.isVisible().catch(() => false)) ? await err.textContent() : null;
}
async function switchTo(page, name) {
  const opener = (await page.locator('#settings').isVisible().catch(() => false)) ? '#settings' : '#english-home-settings';
  await page.locator(opener).click();
  await page.locator('#switch-player').click();
  const picker = page.locator('#profile-picker');
  await picker.waitFor({ state: 'visible', timeout: 30000 });
  await picker.locator('.profile-card', { hasText: name }).click();
  await picker.waitFor({ state: 'hidden' });
  await page.waitForTimeout(600);
}
async function buyGift(page, advance) {
  const opener = (await page.locator('#open-shop').isVisible().catch(() => false)) ? '#open-shop' : '#english-home-shop';
  await page.locator(opener).click();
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
  if (advance) {
    await page.locator('.gifts-card .gift-row [data-action="gift-advance"]').click();
    await passPin(page);
  }
  await page.locator('#close-dialog').click();
}
async function solveQuickCheck(page) {
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  await page.locator('#interact').click();
  await page.locator('#quick-check-guide-button').click();
  await page.waitForFunction(() => window.__quickCheck?.steps?.() != null, null, { timeout: 60000 });
  for (let n = 0; n < 14; n++) {
    const hook = await page.evaluate(() => window.__quickCheck ? { state: window.__quickCheck.state(), steps: window.__quickCheck.steps() } : null);
    if (!hook?.steps) break;
    const panel = page.locator('#dialog-content');
    for (const [i, step] of hook.steps.entries()) {
      const row = panel.locator('.daily-steps .kit-step').nth(i);
      if (step.kind === 'number') {
        await page.evaluate(() => document.activeElement?.blur());
        await page.keyboard.type(String(step.answer));
        await page.keyboard.press('Enter');
      } else if (step.kind === 'choice') {
        // First probe wrong on purpose: its retry/pending is part of the test.
        const buttons = row.locator('.kit-choices').getByRole('button');
        await row.locator('.kit-choices button').evaluateAll((btns, label) => {
          const b = btns.find((x) => x.textContent.trim() === label);
          if (!b) throw new Error('no choice ' + label + ' among ' + btns.map((x) => x.textContent.trim()).join('|'));
          b.click();
        }, step.label);
      } else throw new Error('quick step ' + step.kind);
      await page.waitForTimeout(250);
    }
    const next = panel.locator('.daily-next').first();
    if (await next.isVisible().catch(() => false)) await next.click();
    await page.waitForTimeout(500);
    if (!(await page.evaluate(() => !!window.__quickCheck))) break;
  }
  const close = page.locator('#close-dialog');
  if (await close.isVisible().catch(() => false)) await close.click();
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  // ---- old device, older child (grade 3) ----
  const oldCtx = await browser.newContext({ locale: 'vi-VN' });
  const old = await oldCtx.newPage();
  await boot(old, 'Anh Thử'); await play(old);
  await old.evaluate(async () => {
    const g = window.__game;
    await g.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest', 'city'], eCoins: 5000, wornAvatar: { head: 'avatar-blue-cap' } });
    for (const [lvl, stars] of [['field', [3, 3, 2, 3]], ['forest', [2, 3, 3]], ['city', [3, 2]], ['look', [3, 3, 3, 2, 3]], ['look-ex', [2, 3]]])
      await g.seedStageProgress(lvl, stars).catch(() => {});
    const facts = {};
    for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) facts[`mul:${Math.min(a,b)}x${Math.max(a,b)}`] = { box: 1 + ((a + b) % 5), attempts: 40, correct: 34 };
    for (const [i, id] of ["add-4digit", "add-5digit", "add-missing-digit", "add-sub-1000", "add-sub-1000-chain", "add-sub-1000-wp", "add-sub-10000-bug-choice", "add-sub-10000-wp", "add-sub-100000-bug-choice", "add-sub-100000-wp", "add-sub-bar-model-wp", "add-sub-bug-choice", "add-sub-column", "add-sub-compare-estimate", "add-sub-find-error", "add-sub-match", "add-sub-mental-round", "add-sub-number-line", "add-sub-true-false", "calendar-days-between", "calendar-weekday", "chance-bag", "chance-dice", "choose-all-correct", "clock-elapsed-minutes", "clock-read-5min", "clock-read-hour-half", "clock-read-minute", "clock-sang-chieu-24h", "div-2d-1d", "div-2d-1d-remainder", "div-2d-1d-wp", "div-3d-1d", "div-3d-1d-remainder", "div-4d-1d", "div-4d-1d-remainder", "div-5d-1d", "div-5d-1d-remainder", "div-hundreds-mental", "div-reduce-times", "div-rem-ceil", "div-rem-floor", "div-tens-mental", "div-thousands-mental", "expr-brackets", "expr-choose-sign", "expr-from-story", "expr-order", "fraction-of-set-circle", "fraction-of-set-number", "fraction-pick-picture", "fraction-read", "fraction-shaded", "fraction-wp", "geo-circle-parts", "geo-collinear", "geo-count-right-angles", "geo-midpoint", "geo-midpoint-length", "geo-polyline-length", "geo-radius-diameter", "geo-right-angle", "geo-shape-classify", "geo-shape-count", "geo-solid-identify", "geo-solid-parts", "meas-area-count", "meas-area-equal", "meas-area-rect", "meas-area-square", "meas-gram", "meas-gram-calc", "meas-kg-read", "meas-len-add-sub", "meas-len-choose-unit", "meas-len-compare", "meas-len-convert", "meas-len-convert-far", "meas-len-ladder", "meas-len-mixed", "meas-len-order", "meas-ml", "meas-ml-calc", "meas-mm-convert", "meas-perimeter-polygon", "meas-perimeter-rect", "meas-perimeter-square", "meas-ruler-read", "meas-temperature", "meas-temperature-compare", "meas-wp-fence", "money-change-back", "money-exchange", "money-pick-notes", "money-recognize", "money-total-notes", "money-wp", "months-days-count", "mul-2d-1d", "mul-2d-1d-wp", "mul-3d-1d", "mul-3d-1d-wp", "mul-4d-1d", "mul-5d-1d", "mul-chain-operators", "mul-div-find-error", "mul-div-large-wp", "mul-div-zero-one", "mul-hundreds-mental", "mul-tens-mental", "mul-thousands-mental", "num-", "num-compare-1000", "num-compare-10000", "num-compare-100000", "num-expand-100000", "num-neighbors-1000", "num-order-1000", "num-order-10000", "num-order-100000", "num-place-value-1000", "num-place-value-10000", "num-read-write-1000", "num-read-write-10000", "num-read-write-100000", "num-sequence-1000", "number-to-roman", "pattern-add", "pattern-skip-count", "pattern-sub", "roman-clock-hour", "roman-sequence", "roman-to-number", "round-hundreds", "round-ten-thousands", "round-tens", "round-thousands", "round-which-place", "sub-4digit", "sub-5digit", "table-facts-compare", "table-fill-missing", "table-max-min", "table-read", "table-sums", "tally-count", "tf-explain", "time-set-clock", "time-unit-convert", "times-more-vs-times", "times-order-digital", "unknown-add-sub", "unknown-add-sub-wp", "unknown-mul-div", "unknown-mul-div-wp", "wp-difference-compare", "wp-divide-then-add", "wp-divide-then-sub", "wp-more-less-then-total", "wp-times-compare", "wp-times-then-add", "wp-times-then-sub", "wp-unit-then-times"].entries()) facts[`sk:${id}`] = { box: 1 + (i % 5), attempts: 25, correct: 20 };
    for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) facts[`div:${a * b}/${a}`] = { box: 1 + ((a + b) % 5), attempts: 30, correct: 26 };
    await g.seedFactStats(facts).catch((e) => console.error('seedFactStats', String(e)));
  });
  log('old grade3 seeded');
  // cosmetic + gift (given), settings sound off / music on
  await buyGift(old, true);
  log('old grade3 gift given, PIN set');
  await old.locator('#settings').click();
  await old.locator('#toggle-sound').click();
  await old.locator('#toggle-music').click();
  await old.locator('#close-dialog').click();
  await solveQuickCheck(old).catch((e) => log('quick check: ' + e.message));
  log('old grade3 quick check done');
  // daily: answer nothing, just open+close to leave last-run/seed keys; kept-run checked separately
  await old.locator('#open-daily').click().catch(() => {});
  await old.waitForTimeout(1500);
  out.oldDailyOpen = await old.evaluate(() => ({ daily: !!window.__daily, kept: localStorage.getItem('math3d.runsInHand') }));
  await old.locator('#close-dialog').click().catch(() => {});
  out.oldGrade3 = await dump(old);
  out.codeGrade3 = await exportCode(old);
  log('code grade3 length ' + out.codeGrade3.length);

  // ---- old device, younger child (grade 1) ----
  await switchTo(old, 'Em Thử'); await play(old);
  await old.evaluate(async () => {
    const g = window.__game;
    await g.seedProgress({ eCoins: 3000 });
    for (const [lvl, stars] of [['cec', [3, 2, 3]], ['look', [2, 2, 3, 3]]])
      await g.seedStageProgress(lvl, stars).catch(() => {});
    const facts = {};
    for (const [i, id] of ["add-4digit", "add-5digit", "add-missing-digit", "add-sub-1000", "add-sub-1000-chain", "add-sub-1000-wp", "add-sub-10000-bug-choice", "add-sub-10000-wp", "add-sub-100000-bug-choice", "add-sub-100000-wp", "add-sub-bar-model-wp", "add-sub-bug-choice", "add-sub-column", "add-sub-compare-estimate", "add-sub-find-error", "add-sub-match", "add-sub-mental-round", "add-sub-number-line", "add-sub-true-false", "calendar-days-between", "calendar-weekday", "chance-bag", "chance-dice", "choose-all-correct", "clock-elapsed-minutes", "clock-read-5min", "clock-read-hour-half", "clock-read-minute", "clock-sang-chieu-24h", "div-2d-1d", "div-2d-1d-remainder", "div-2d-1d-wp", "div-3d-1d", "div-3d-1d-remainder", "div-4d-1d", "div-4d-1d-remainder", "div-5d-1d", "div-5d-1d-remainder", "div-hundreds-mental", "div-reduce-times", "div-rem-ceil", "div-rem-floor", "div-tens-mental", "div-thousands-mental", "expr-brackets", "expr-choose-sign", "expr-from-story", "expr-order", "fraction-of-set-circle", "fraction-of-set-number", "fraction-pick-picture", "fraction-read", "fraction-shaded", "fraction-wp", "geo-circle-parts", "geo-collinear", "geo-count-right-angles", "geo-midpoint", "geo-midpoint-length", "geo-polyline-length"].entries()) facts[`sk:${id}`] = { box: 1 + (i % 4), attempts: 15, correct: 12 };
    await g.seedFactStats(facts).catch(() => {});
  });
  await buyGift(old, false); // pending
  out.oldGrade1 = await dump(old);
  out.codeGrade1 = await exportCode(old);
  log('code grade1 length ' + out.codeGrade1.length);

  // ---- new device: younger first is unreachable, so older first ----
  const newCtx = await browser.newContext({ locale: 'vi-VN' });
  const neu = await newCtx.newPage();
  await boot(neu, 'Em Thử');
  out.grade1ImportButtonVisible = await neu.locator('#import-save-code').isVisible().catch(() => false);
  await neu.locator('#settings').click().catch(() => {});
  out.grade1SettingsButtons = await neu.evaluate(() => [...document.querySelectorAll('#dialog-content button')].map((b) => b.id || b.textContent.trim()));
  await neu.locator('#return-menu').click().catch(() => {});
  await neu.waitForTimeout(800);
  out.grade1AfterReturnMenu = await neu.evaluate(() => ({
    importVisible: !!document.querySelector('#import-save-code')?.offsetParent,
    englishHomeVisible: document.getElementById('english-home')?.hidden === false,
    welcomeHidden: document.getElementById('welcome')?.hidden,
  }));
  await switchTo(neu, 'Anh Thử');
  out.importGrade3Error = await importCode(neu, out.codeGrade3);
  await play(neu);
  out.newGrade3 = await dump(neu);
  // The only UI path for the younger code: import it while the older child is active.
  out.importGrade1IntoGrade3Error = await importCode(neu, out.codeGrade1);
  await play(neu);
  out.newAfterGrade1CodeIntoGrade3 = await dump(neu);
  out.reimportGrade3Error = await importCode(neu, out.codeGrade3);
  await play(neu);
  out.newGrade3Restored = await dump(neu);
  await switchTo(neu, 'Em Thử');
  out.newGrade1 = await dump(neu);
  log('new device imports done');

  // ---- whitespace variants + truncation ----
  const ws = neu; // same new device, older child active after the imports above
  await switchTo(ws, 'Anh Thử');
  const messy = '  \n' + out.codeGrade3.slice(0, 200) + '\n ' + out.codeGrade3.slice(200, 900) + ' \n\n' + out.codeGrade3.slice(900) + '  \n';
  out.whitespaceError = await importCode(ws, messy);
  out.whitespaceSnap = await snap(ws);
  out.truncatedError = await importCode(ws, out.codeGrade3.slice(0, -30));
  log('whitespace/truncation done');

  // ---- same name already playing on the new device ----
  const same = ws; await play(same);
  await same.evaluate(() => window.__game.seedProgress({ eCoins: 777 }));
  out.sameBefore = await snap(same);
  out.sameImportError = await importCode(same, out.codeGrade3);
  await play(same);
  out.sameAfter = await dump(same);
  log('same-name done');

  // ---- both devices keep playing ----
  await switchTo(old, 'Anh Thử'); await play(old);
  await old.evaluate(() => window.__game.seedProgress({ eCoins: 111 }));
  await switchTo(neu, 'Anh Thử'); await play(neu);
  await neu.evaluate(() => window.__game.seedProgress({ eCoins: 222 }));
  out.oldAfterMore = await snap(old);
  out.newAfterMore = await snap(neu);
  out.codeOldAgain = (await exportCode(old)).length;
  out.codeNewAgain = (await exportCode(neu)).length;
  log('both-playing done');
} finally {
  writeFileSync('/tmp/move-partial.json', JSON.stringify(out, null, 1));
  await browser.close();
}
console.log(JSON.stringify(out, null, 1));
