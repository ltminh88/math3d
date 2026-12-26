// R1158: how long a child waits on a slow device. 1194x834, touch, CPU throttled 4x
// (Emulation.setCPUThrottlingRate). Times are tap -> the next thing is tappable / the
// screen has changed, plus main-thread longtasks (>50 ms) overlapping the wait.
// The VM renders 3D in software, so frame rate is not measured; longtask time is.
// Usage: node reports/waits-on-slow-devices.mjs <phase>   phase: 1a|1b|1c|1d|1e|all
// Needs the test build served at WAITS_URL (default http://localhost:4176/).
import { chromium } from '../node_modules/playwright/index.mjs';
import fs from 'node:fs';

const BASE = process.env.WAITS_URL ?? 'http://localhost:4176/';
const phase = process.argv[2] ?? 'all';
const REPS = 5;
const results = [];
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
function record(name, times, longtasks) {
  const row = {
    name,
    times: times.map(Math.round),
    median: Math.round(median(times)),
    worst: Math.round(Math.max(...times)),
    longtaskMs: longtasks.map((x) => Math.round(x)),
    longtaskMedian: Math.round(median(longtasks)),
  };
  results.push(row);
  console.log(
    `${name}: median ${row.median} ms, worst ${row.worst} ms, longtask median ${row.longtaskMedian} ms [${row.times.join(', ')}]`,
  );
  return row;
}

async function newPage(throttle = true) {
  const ctx = await browser.newContext({
    viewport: { width: 1194, height: 834 },
    hasTouch: true,
    isMobile: true,
    locale: 'vi-VN',
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
    window.__longtasks = [];
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          window.__longtasks.push({ start: e.startTime, dur: e.duration });
      }).observe({ entryTypes: ['longtask'] });
    } catch {}
  });
  const cdp = await ctx.newCDPSession(page);
  const setThrottle = (rate) => cdp.send('Emulation.setCPUThrottlingRate', { rate });
  if (throttle) await setThrottle(4);
  return { ctx, page, cdp, setThrottle };
}

/** Longtask ms overlapping [t0, t1] (Date.now wall clock), and the longest single one. */
async function longtasksBetween(page, t0, t1) {
  return page.evaluate(
    ([a, b]) => {
      const origin = performance.timeOrigin;
      let total = 0;
      let longest = 0;
      for (const t of window.__longtasks ?? []) {
        const s = origin + t.start;
        const e = s + t.dur;
        if (e > a && s < b) {
          total += Math.min(e, b) - Math.max(s, a);
          longest = Math.max(longest, t.dur);
        }
      }
      return { total, longest };
    },
    [t0, t1],
  );
}

/** Tap the centre of a locator; resolve when `ready` (a page function) turns true.
 *  Timing is in-page: pointerdown -> the mutation that makes `ready` true, so CDP
 *  dispatch and rAF polling on the software renderer do not inflate the wait. */
async function tapLocator(page, locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('no box to tap');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function tapAndWait(page, locator, ready, arg) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('no box to tap');
  return probeTap(page, box.x + box.width / 2, box.y + box.height / 2, ready, arg);
}

async function probeTap(page, x, y, ready, arg) {
  await page.evaluate(
    ([readySrc, a]) => {
      const readyFn = eval(readySrc);
      window.__probe = { down: null, done: null };
      const check = () => {
        if (window.__probe.down !== null && window.__probe.done === null && readyFn(a))
          window.__probe.done = performance.now();
      };
      window.__probeObs?.disconnect();
      window.__probeObs = new MutationObserver(check);
      window.__probeObs.observe(document.documentElement, {
        subtree: true, childList: true, attributes: true, characterData: true,
      });
      window.addEventListener(
        'pointerdown',
        () => { window.__probe.down = performance.now(); check(); },
        { capture: true, once: true },
      );
      // Some changes are pure layout/animation with no mutation; poll cheaply too.
      window.__probeTimer = setInterval(check, 16);
    },
    [ready.toString(), arg ?? null],
  );
  const t0 = Date.now();
  await page.touchscreen.tap(x, y);
  await page.waitForFunction(() => window.__probe?.done !== null, null, {
    timeout: 20_000, polling: 100,
  });
  const t1 = Date.now();
  const delta = await page.evaluate(() => {
    clearInterval(window.__probeTimer);
    window.__probeObs?.disconnect();
    return window.__probe.done - window.__probe.down;
  });
  const lt = await longtasksBetween(page, t0, t1);
  return { ms: delta, longtask: lt.total, longest: lt.longest };
}

const visibleEnabled = (sel) =>
  [...document.querySelectorAll(sel)].some((el) => {
    if (el.offsetParent === null || el.disabled) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit === el || el.contains(hit);
  });

async function bootToWorld(page, { seed = true } = {}) {
  await page.goto(BASE);
  await page.waitForFunction(() => '__game' in window);
  await page.waitForFunction(visibleEnabled, '#profile-picker button', { timeout: 30_000 });
  await tapLocator(page, page.locator('#profile-picker button').first());
  await page.waitForFunction(
    () => !document.querySelector('#profile-picker')?.offsetParent,
    null,
    { timeout: 30_000 },
  );
  await tapLocator(page, page.locator('#play'));
  await page.waitForFunction(() => document.body.classList.contains('playing'));
  if (seed) {
    await page.evaluate(async () => {
      await window.__game.seedProgress({
        bridgeComplete: true,
        completedLevels: [
          'field', 'forest', 'city', 'tower', 'valley',
          'garden', 'numberfort', 'market', 'workshop', 'cave', 'island', 'look',
        ],
      });
      await window.__game.seedStageProgress('island', Array(49).fill(2));
      await window.__game.seedStageProgress('look', Array(52).fill(2));
    });
  }
  await page.waitForTimeout(400);
}

async function leaveLevel(page) {
  const leave = page.locator('.level-leave:visible');
  if (await leave.count()) {
    await tapLocator(page, leave.first());
    await page.waitForFunction(() => !document.querySelector('.level-leave')?.offsetParent, null, {
      timeout: 30_000,
    }).catch(() => {});
  }
  await page.waitForTimeout(300);
}

// ---- 1a: open page -> pick a child -> play -> walk in the world ----
async function phase1a() {
  const pick = [], play = [], walk = [], ltPick = [], ltPlay = [], ltWalk = [];
  for (let rep = 0; rep < REPS; rep++) {
    const { ctx, page } = await newPage();
    let t0 = Date.now();
    await page.goto(BASE);
    await page.waitForFunction(visibleEnabled, '#profile-picker button', { polling: 'raf' });
    let t1 = Date.now();
    pick.push(t1 - t0);
    ltPick.push((await longtasksBetween(page, t0, t1)).total);
    const r1 = await tapAndWait(page, page.locator('#profile-picker button').first(), visibleEnabled, '#play');
    play.push(r1.ms); ltPlay.push(r1.longtask);
    const r2 = await tapAndWait(
      page,
      page.locator('#play'),
      () => document.body.classList.contains('playing') && !!document.querySelector('#open-map')?.offsetParent,
    );
    walk.push(r2.ms); ltWalk.push(r2.longtask);
    await ctx.close();
  }
  record('1a open page -> child card tappable', pick, ltPick);
  record('1a pick child -> play button tappable', play, ltPlay);
  record('1a press play -> in the world (HUD up)', walk, ltWalk);
}

// ---- 1b: tap the gate prompt -> first answer tappable, 10 maths + 2 English ----
const LEVELS = [
  'garden', 'cave', 'market', 'numberfort', 'valley',
  'workshop', 'field', 'forest', 'city', 'tower', 'island', 'look',
];
async function phase1b() {
  const { ctx, page, setThrottle } = await newPage(false);
  await bootToWorld(page);
  for (const level of LEVELS) {
    const times = [], lts = [];
    for (let rep = 0; rep < REPS; rep++) {
      await setThrottle(1);
      await page.evaluate((l) => window.__game.teleportToGate(l), level);
      await page.waitForFunction(
        () => {
          const i = document.querySelector('#interact');
          return i && !i.hidden && i.offsetParent !== null;
        },
        null,
        { timeout: 30_000 },
      );
      await page.waitForTimeout(300);
      await setThrottle(4);
      const answerSel =
        `.${level}-panel button:not(.level-leave):not(.level-zoom__button)` +
        `:not([class*="hint"]):not(.island-guide):not(.english-listen):not(.english-parent-unlock)`;
      let r;
      try {
        r = await tapAndWait(page, page.locator('#interact'), visibleEnabled, answerSel);
      } catch {
        await page.screenshot({ path: `/tmp/waits-fail-${level}-${rep}.png` });
        console.log(`1b ${level} rep ${rep}: first tap did not open, retrying`);
        r = await tapAndWait(page, page.locator('#interact'), visibleEnabled, answerSel);
      }
      times.push(r.ms); lts.push(r.longtask);
      await setThrottle(1);
      await leaveLevel(page);
    }
    record(`1b gate -> first answer: ${level}`, times, lts);
  }
  await ctx.close();
}

// ---- 1c maths: tap an answer (wrong, then right) -> screen changes, per step kind ----
async function findStep(page, kind) {
  return page.evaluate((kind) => {
    const hook = window.__levelSweep;
    if (!hook) return null;
    for (const skill of hook.skills)
      for (const tier of [1, 2, 3])
        for (let seed = 1; seed <= 40; seed++) {
          const [step] = hook.present(skill, seed, tier);
          if (step?.kind === kind) return { skill, seed, tier, step };
        }
    return null;
  }, kind);
}

async function phase1cMaths() {
  const { ctx, page, setThrottle } = await newPage(false);
  await bootToWorld(page);
  // Garden holds most kinds; market the clock, valley multi, workshop match/order.
  const homes = {
    choice: 'garden', verdict: 'garden', number: 'garden',
    multi: 'valley', order: 'workshop', match: 'workshop', 'set-clock': 'market',
  };
  for (const [kind, level] of Object.entries(homes)) {
    await setThrottle(1);
    await page.evaluate((l) => window.__game.enterLevel(l), level);
    await page.locator(`.${level}-panel`).waitFor({ state: 'visible' });
    const found = await findStep(page, kind);
    if (!found) {
      console.log(`1c maths ${kind}: NOT FOUND in ${level}`);
      await leaveLevel(page);
      continue;
    }
    for (const right of [false, true]) {
      const times = [], lts = [];
      for (let rep = 0; rep < REPS; rep++) {
        await setThrottle(1);
        await page.evaluate(
          ({ skill, seed, tier }) => window.__levelSweep.present(skill, seed, tier),
          found,
        );
        await page.waitForTimeout(200);
        // Where to tap, and what change to wait for.
        const plan = await page.evaluate(
          ({ level, kind, step, right }) => {
            const root = document.querySelector(`.${level}-panel`);
            const inStep = (s) => [...root.querySelectorAll(`.kit-step:last-child ${s}`)];
            const centre = (el) => {
              const r = el.getBoundingClientRect();
              return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            };
            let target = null;
            if (kind === 'choice') {
              const btns = inStep('.kit-choices button');
              const idx = 'index' in step ? step.index : btns.findIndex((b) => b.textContent === step.label);
              target = btns[right ? idx : idx === 0 ? 1 : 0];
            } else if (kind === 'verdict') {
              target = inStep(`[data-verdict="${right ? step.answer : !step.answer}"]`)[0];
            } else if (kind === 'number') {
              // Type the number unthrottled; the measured tap is the OK key.
              const digits = String(right ? step.answer : step.answer + 1);
              for (const d of digits)
                inStep('.kit-pad__key').find((b) => b.textContent === d)?.click();
              target = inStep('.kit-pad__key--ok')[0];
            } else if (kind === 'multi') {
              target = inStep('[data-choice]').find((b) => b.offsetParent) ?? inStep('button').find((b) => b.offsetParent);
            } else {
              target =
                inStep('.kit-order button, .kit-match button, [data-choice], button').find(
                  (b) => b.offsetParent && !b.disabled,
                ) ?? null;
            }
            return target
              ? { ...centre(target), before: root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') }
              : null;
          },
          { level, kind, step: found.step, right },
        );
        if (!plan) break;
        await setThrottle(4);
        const r = await probeTap(
          page, plan.x, plan.y,
          ({ level, before }) => {
            const root = document.querySelector(`.${level}-panel`);
            return root && root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') !== before;
          },
          { level, before: plan.before },
        ).catch(() => null);
        if (!r) { console.log(`1c maths ${kind} rep ${rep}: tap made no change`); continue; }
        times.push(r.ms);
        lts.push(r.longtask);
      }
      if (times.length)
        record(`1c maths ${kind} ${right ? 'right' : 'wrong'} (${found.skill} t${found.tier})`, times, lts);
    }
    await setThrottle(1);
    await leaveLevel(page);
  }
  await ctx.close();
}

// ---- 1c English: tap the first answer -> screen changes, per kind ----
const ENGLISH_KINDS = [
  ['letter-pick', 'en-letters-a-d', 1],
  ['listen-pick-picture', 'en-words-a-d', 1],
  ['fill-pattern', 'en-look-u1-pattern', 3],
  ['listen-choose-sentence', 'en-listen-sentence', 1],
  ['match-pairs', 'en-words-a-d', 1],
  ['order-words', 'en-pattern-i-like', 1],
  ['sentence-builder', 'en-lwb-sentence-builder', 2],
  ['true-false', 'en-lwb-true-false', 1],
  ['word-search', 'en-lwb-word-search', 13],
  ['case-pair', 'en-lwb-case-pair', 4],
  ['read-and-answer', 'en-look-read-answer', 4],
  ['number-pictures', 'en-lwb-picture-order', 8],
  ['same-initial-sound', 'en-initial-sound-match', 1],
  ['trace-letter', 'en-trace-lower', 1],
  ['place-sticker', 'en-lwb-place-sticker', 1],
  ['color-by-text', 'en-lwb-color-by-text', 1],
];
async function phase1cEnglish() {
  const { ctx, page, setThrottle } = await newPage(false);
  await bootToWorld(page);
  for (const [kind, skillId, stage] of ENGLISH_KINDS) {
    const times = [], lts = [];
    for (let rep = 0; rep < REPS; rep++) {
      await setThrottle(1);
      await page.evaluate(
        ({ skillId, kind, stage }) => {
          document.getElementById('english-test-run')?.remove();
          window.__game.island.startWorkbookScript([{ skillId, kind }], 3, stage);
        },
        { skillId, kind, stage },
      );
      const shown = await page
        .waitForFunction(
          (k) => window.__game.island.state()?.kind === k &&
            !!document.querySelector('#english-test-run .english-widget'),
          kind,
          { timeout: 20_000 },
        )
        .then(() => true)
        .catch(() => false);
      if (!shown) break;
      await page.waitForTimeout(300);
      const plan = await page.evaluate(() => {
        const root = document.querySelector('#english-test-run');
        const btn = [...root.querySelectorAll('button')].find(
          (b) =>
            b.offsetParent &&
            !b.disabled &&
            !/hint|listen|parent|next|check/i.test(b.className),
        );
        if (!btn) return null;
        const r = btn.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, before: root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') };
      });
      if (!plan) break;
      await setThrottle(4);
      const r = await probeTap(
        page, plan.x, plan.y,
        (before) => {
          const root = document.querySelector('#english-test-run');
          return root && root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') !== before;
        },
        plan.before,
      ).catch(() => null);
      if (r) {
        times.push(r.ms);
        lts.push(r.longtask);
      }
    }
    if (times.length) record(`1c english ${kind} first tap`, times, lts);
    else console.log(`1c english ${kind}: no tap measured`);
  }
  await ctx.close();
}


// ---- 1c2: kinds the level sweep cannot present first (multi/order/match via step card),
//      and English kinds whose first tap is on the board, not a button ----
async function phase1c2() {
  const { ctx, page, setThrottle } = await newPage(false);
  await bootToWorld(page);
  for (const [kind, skill] of [['multi', 'choose-all-correct'], ['order', 'meas-len-order'], ['match', 'add-sub-match']]) {
    const times = [], lts = [];
    for (let rep = 0; rep < REPS; rep++) {
      await setThrottle(1);
      const plan = await page.evaluate(({ skill }) => {
        const steps = window.__game.mountStepCard(skill, 1, 1);
        const root = document.querySelector('#test-step-card');
        const btn = [...root.querySelectorAll('button')].find((b) => b.offsetParent && !b.disabled);
        if (!btn) return null;
        const r = btn.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, kind: steps[0]?.kind,
          before: root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') };
      }, { skill });
      if (!plan) break;
      await page.waitForTimeout(600);
      await setThrottle(4);
      const r = await probeTap(page, plan.x, plan.y, (before) => {
        const root = document.querySelector('#test-step-card');
        return root && root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') !== before;
      }, plan.before).catch(() => null);
      if (r) { times.push(r.ms); lts.push(r.longtask); }
      else console.log(`1c2 maths ${kind} rep ${rep}: no change (step kind ${plan.kind})`);
    }
    if (times.length) record(`1c maths ${kind} first tap (${skill}, step card)`, times, lts);
  }
  await page.evaluate(() => document.querySelector('#test-step-card')?.remove());
  for (const [kind, skillId, stage] of [
    ['same-initial-sound', 'en-initial-sound-match', 6],
    ['place-sticker', 'en-lwb-place-sticker', 5],
    ['color-by-text', 'en-lwb-color-by-text', 5],
  ]) {
    const times = [], lts = [];
    for (let rep = 0; rep < REPS; rep++) {
      await setThrottle(1);
      await page.evaluate(({ skillId, kind, stage }) => {
        document.getElementById('english-test-run')?.remove();
        window.__game.island.startWorkbookScript([{ skillId, kind }], 3, stage);
      }, { skillId, kind, stage });
      const shown = await page.waitForFunction(
        (k) => window.__game.island.state()?.kind === k && !!document.querySelector('#english-test-run .english-widget'),
        kind, { timeout: 20_000 },
      ).then(() => true).catch(() => false);
      if (!shown) { console.log(`1c2 english ${kind}: not shown at stage ${stage}`); break; }
      await page.waitForTimeout(400);
      const plan = await page.evaluate(() => {
        const root = document.querySelector('#english-test-run');
        const els = [...root.querySelectorAll('button, [role="button"], canvas, svg')].filter(
          (b) => b.offsetParent && !/hint|listen|parent|next/i.test(b.className?.baseVal ?? b.className ?? ''),
        );
        const el = els[0];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2,
          before: root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') };
      });
      if (!plan) break;
      await setThrottle(4);
      const r = await probeTap(page, plan.x, plan.y, (before) => {
        const root = document.querySelector('#english-test-run');
        return root && root.innerText + '|' + [...root.querySelectorAll('button')].map((b) => b.className + b.getAttribute('aria-pressed') + (b.parentElement?.className ?? '')).join(',') !== before;
      }, plan.before).catch(() => null);
      if (r) { times.push(r.ms); lts.push(r.longtask); }
    }
    if (times.length) record(`1c english ${kind} first tap`, times, lts);
    else console.log(`1c english ${kind}: no tap measured`);
  }
  await ctx.close();
}

// ---- 1d: next question; leave a level ----
async function phase1d() {
  const { ctx, page, setThrottle } = await newPage(false);
  await bootToWorld(page);
  await page.evaluate(() => window.__game.enterLevel('garden'));
  await page.locator('.garden-panel').waitFor({ state: 'visible' });
  const nextTimes = [], nextLt = [], leaveTimes = [], leaveLt = [];
  for (let rep = 0; rep < REPS; rep++) {
    await setThrottle(1);
    const next = await page.evaluate(async () => {
      const hook = window.__levelSweep;
      const root = document.querySelector('.garden-panel');
      for (const skill of hook.skills)
        for (let seed = 1; seed <= 20; seed++) {
          const steps = hook.present(skill, seed, 1);
          const step = steps[0];
          if (!step || step.kind !== 'choice') continue;
          const btns = [...root.querySelectorAll('.kit-step:last-child .kit-choices button')];
          const idx = 'index' in step ? step.index : btns.findIndex((b) => b.textContent === step.label);
          btns[idx]?.click();
          await new Promise((r) => setTimeout(r, 300));
          const n = [...root.querySelectorAll('button')].find(
            (b) => b.offsetParent && !b.disabled && /tiếp|next/i.test(b.textContent),
          );
          if (n) {
            const r = n.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, before: root.innerText };
          }
        }
      return null;
    });
    if (!next) break;
    await page.waitForTimeout(600);
    await setThrottle(4);
    const r = await probeTap(
      page, next.x, next.y,
      (before) => document.querySelector('.garden-panel')?.innerText !== before,
      next.before,
    ).catch(() => null);
    if (r) { nextTimes.push(r.ms); nextLt.push(r.longtask); }
  }
  if (nextTimes.length) record('1d garden next question -> answer tappable', nextTimes, nextLt);
  for (let rep = 0; rep < REPS; rep++) {
    await setThrottle(1);
    if (!(await page.locator('.garden-panel').count())) {
      await page.evaluate(() => window.__game.enterLevel('garden'));
      await page.locator('.garden-panel').waitFor({ state: 'visible' });
    }
    await page.waitForTimeout(300);
    await setThrottle(4);
    const r = await tapAndWait(
      page,
      page.locator('.level-leave'),
      () => !document.querySelector('.garden-panel')?.offsetParent &&
        !!document.querySelector('#open-map')?.offsetParent,
    );
    leaveTimes.push(r.ms); leaveLt.push(r.longtask);
  }
  record('1d leave garden -> back in the world', leaveTimes, leaveLt);
  await ctx.close();
}

// ---- 1e: daily practice, shop, sticker book, map, settings ----
async function phase1e() {
  const { ctx, page, setThrottle } = await newPage(false);
  await bootToWorld(page);
  await page.evaluate(async () => { await window.__game.seedStageProgress('field', [3,3,3,3,3,3]); });
  const spots = [
    ['daily practice', '#open-daily', '#dialog[open] #dialog-content'],
    ['shop', '#open-shop', '#dialog[open] #dialog-content button'],
    ['sticker book', '#sticker-book-button', '#dialog[open] .sticker-grid button'],
    ['map', '#open-map', '#world-map:not([hidden]) #close-map'],
    ['settings', '#settings', '#dialog[open] #dialog-content button'],
  ];
  for (const [name, btn, ready] of spots) {
    const times = [], lts = [];
    for (let rep = 0; rep < REPS; rep++) {
      await setThrottle(1);
      await page.keyboard.press('Escape').catch(() => {});
      await page.evaluate(() => {
        document.querySelector('#dialog')?.close?.();
        const map = document.querySelector('#world-map');
        if (map) map.hidden = true;
      });
      await page.waitForTimeout(300);
      if (!(await page.locator(btn).count())) break;
      await setThrottle(4);
      const r = await tapAndWait(page, page.locator(btn).first(), visibleEnabled, ready);
      times.push(r.ms); lts.push(r.longtask);
    }
    if (times.length) record(`1e open ${name}`, times, lts);
    else console.log(`1e open ${name}: button not found`);
  }
  await ctx.close();
}

const phases = { '1a': phase1a, '1b': phase1b, '1c': async () => { await phase1cMaths(); await phase1cEnglish(); }, '1c2': phase1c2, '1d': phase1d, '1e': phase1e };
if (phase === 'all') for (const p of Object.values(phases)) await p();
else await phases[phase]();
await browser.close();
fs.writeFileSync(
  new URL(`./waits-${phase}.json`, import.meta.url),
  JSON.stringify(results, null, 1),
);
console.log('wrote', results.length, 'rows');
