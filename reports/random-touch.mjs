// Random-touch long run: one child, one language, one frame, seeded so the
// same run repeats exactly. Mostly taps visible buttons, sometimes anywhere,
// sometimes double, sometimes leaves/re-enters, switches language, opens
// map/shop/settings. Records console/page errors, dead screens, save-failure
// notices, wallet/stars going down, and a reload check at the end.
//   node reports/random-touch.mjs <child 0|1> <vi|en> <w> <h> <minutes> <seed>
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const [child, lang, w, h, minutes, seed] = process.argv.slice(2);
const frame = { width: Number(w), height: Number(h) };
const name = `child${child}-${lang}-${w}x${h}-s${seed}`;
const logFile = `reports/random-touch-${name}.json`;
let state = Number(seed) >>> 0;
const rng = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const events = [];
const recentActions = [];
const record = (kind, detail) => {
  events.push({ at: new Date().toISOString(), kind, detail: String(detail).slice(0, 500) });
  writeFileSync(logFile, JSON.stringify({ name, events }, null, 1));
  console.log(name, kind, String(detail).slice(0, 160));
};

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({
  viewport: frame,
  hasTouch: true,
  isMobile: true,
  locale: lang === 'vi' ? 'vi-VN' : 'en-US',
});
const page = await ctx.newPage();
page.on('console', (m) => {
  if (m.type() === 'error') record('console-error', m.text());
});
page.on('pageerror', (e) =>
  record('page-error', `${e.stack ?? e.message}\nlast: ${recentActions.slice(-5).join(' | ')}`),
);
await page.addInitScript((l) => {
  if (!localStorage.getItem('math3d.settings'))
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
}, lang);

async function enterWorld() {
  await page.waitForFunction(() => '__game' in window, null, { timeout: 180000 });
  await page.waitForFunction(
    () => !!document.querySelector('#profile-picker button')?.offsetParent,
    null,
    { timeout: 180000 },
  );
  const cards = page.locator('#profile-picker button');
  const count = await cards.count();
  await cards.nth(Math.min(Number(child), count - 1)).click({ timeout: 180000 });
  await sleep(6000);
  // The grade-1 child's Play opens the English home over the button.
  const englishHome = await page.evaluate(() =>
    (() => {
      const e = document.querySelector('#english-home');
      return !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none';
    })(),
  );
  if (!englishHome) await page.locator('#play').click({ timeout: 180000 });
  await page.waitForFunction(
    () =>
      document.body.classList.contains('playing') ||
      (() => {
        const e = document.querySelector('#english-home');
        return (
          !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'
        );
      })(),
    null,
    { timeout: 180000 },
  );
}
const wallet = () =>
  page.evaluate(() => {
    const s = window.__game?.snapshot();
    if (!s) return null;
    const stars = Object.values(s.levelProgress ?? {}).reduce(
      (sum, l) => sum + (l.stageStars ?? []).reduce((a, b) => a + b, 0),
      0,
    );
    return {
      profile: s.profile.id,
      coins: s.wallet.coins,
      eCoins: s.wallet.eCoins,
      xp: s.wallet.xp,
      stars,
      owned: (s.ownedCosmetics ?? []).length,
    };
  });

await page.goto(process.env.LPW_URL ?? 'http://localhost:4176/');
await enterWorld();
await page.evaluate(async () => {
  await window.__game.seedProgress({
    bridgeComplete: true,
    completedLevels: [
      'field',
      'forest',
      'city',
      'tower',
      'valley',
      'garden',
      'numberfort',
      'market',
      'workshop',
      'cave',
      'island',
      'look',
    ],
  });
});
let before = await wallet();
record('start', JSON.stringify(before));
const deadline = Date.now() + Number(minutes) * 60000;
let taps = 0,
  deadChecks = 0;
const recent = [];
while (Date.now() < deadline) {
  const roll = rng();
  try {
    if (roll < 0.03) {
      // Enter by a real tap: interact prompt, map enter button, or a stage
      // card on the grade-1 English home. Never enterLevel().
      const target = await page.evaluate(() => {
        for (const sel of ['#interact', '.map-enter', '.english-home-card:not([disabled])']) {
          const el = document.querySelector(sel);
          const r = el?.getBoundingClientRect();
          if (r && r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight)
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, sel };
        }
        return null;
      });
      if (target) {
        await Promise.race([page.touchscreen.tap(target.x, target.y), sleep(3000)]);
        recent.push(`enter ${target.sel}`);
      }
    } else if (roll < 0.08) {
      const special = [
        '.level-leave',
        '#language',
        '#settings',
        '[data-open="map"]',
        '#map-button',
        '[data-open="shop"]',
        '#shop-button',
      ][Math.floor(rng() * 7)];
      const el = page.locator(special).first();
      const box = await el.boundingBox().catch(() => null);
      if (box) {
        await Promise.race([
          page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2),
          sleep(3000),
        ]);
        recent.push(special);
      }
    } else if (roll < 0.2) {
      await Promise.race([
        page.touchscreen.tap(rng() * frame.width, rng() * frame.height),
        sleep(3000),
      ]);
      recent.push('anywhere');
    } else {
      const buttons = await page.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('button')) {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          if (
            r.width < 8 ||
            r.height < 8 ||
            s.visibility === 'hidden' ||
            s.display === 'none' ||
            el.disabled
          )
            continue;
          if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
          const text = (el.textContent ?? '').trim();
          if (
            /xoá|delete|reset|đặt lại|mua|buy/i.test(text) ||
            el.className.includes('profile-card')
          )
            continue;
          out.push({
            x: r.left + r.width / 2,
            y: r.top + r.height / 2,
            label: `${el.className} ${text.slice(0, 40)}`,
          });
        }
        return out;
      });
      if (buttons.length === 0) {
        deadChecks += 1;
        if (deadChecks >= 3)
          record('dead-screen', await page.evaluate(() => document.body.innerText.slice(0, 300)));
      } else {
        deadChecks = 0;
        const b = buttons[Math.floor(rng() * buttons.length)];
        const times = roll >= 0.9 ? 2 : 1;
        for (let i = 0; i < times; i++)
          await Promise.race([page.touchscreen.tap(b.x, b.y), sleep(3000)]);
        recent.push(b.label);
      }
    }
  } catch (e) {
    record('tap-failed', e.message);
  }
  taps += 1;
  recentActions.push(`${Date.now()} ${recent.at(-1) ?? ''}`);
  if (recent.length > 8) recent.shift();
  if (taps % 20 === 0) {
    const now = await wallet().catch(() => null);
    if (now && before && now.profile === before.profile) {
      for (const k of ['coins', 'eCoins', 'xp', 'stars'])
        if (now[k] < before[k])
          record('went-down', `${k} ${before[k]}->${now[k]} after ${recent.join(' | ')}`);
      before = now;
    }
    const notice = await page
      .evaluate(() => {
        const t = document.querySelector('#toast');
        return t && !t.hidden ? t.textContent : '';
      })
      .catch(() => '');
    if (/không lưu|chưa lưu|could not save|save failed|not saved/i.test(notice ?? ''))
      record('save-notice', notice);
  }
  await page
    .evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    .catch(() => {});
  await sleep(350 + rng() * 450);
}
const preReload = await wallet();
record('pre-reload', `taps=${taps} ${JSON.stringify(preReload)}`);
await page.reload();
await enterWorld();
await sleep(6000);
const postReload = await wallet();
record('post-reload', JSON.stringify(postReload));
if (preReload && postReload && preReload.profile === postReload.profile)
  for (const k of ['coins', 'eCoins', 'xp', 'stars'])
    if (postReload[k] < preReload[k])
      record('reload-lost', `${k} ${preReload[k]}->${postReload[k]}`);
await browser.close();
console.log(name, 'DONE taps', taps, 'events', events.length);
