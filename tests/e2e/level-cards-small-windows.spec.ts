// The question cards of the six skill levels in the small window ranges where they
// once had to scroll or hid words under another part: a near-square tablet window,
// a low sideways phone, a low upright phone, and a low computer window. The
// questions that need the most room in each range, in every state (asking each
// step, hints 1-3, wrong with the hints open, done), must fit without scrolling,
// with no letter under another part, buttons and (in the near-square and computer
// ranges) tiling cells at least 44 px, letters at least 13 px, and the answer
// buttons standing still while the hints open (the upright phone range excepted:
// there the buttons move on every phone).
// LEVEL_SWEEP=1 asks every question form at every tier as well, one test a level.
// That is some 25 minutes of work for one browser: run it after a change to a sheet
// of these levels, not on every pull request.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const LEVELS = ['workshop', 'valley', 'cave', 'garden', 'market', 'numberfort'] as const;
const ALL_LEVELS = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
];

// Each range at two edge sizes and one between them, the between size in the
// layout the range's measured faults sat in.
const BANDS = {
  // 700-800 x 730-830: a tablet window beside another app, near square.
  a: [
    [700, 730],
    [800, 830],
    [780, 780],
    // Just over 700 the upright picture layout ends; the measured faults sat here.
    [704, 735],
    [704, 760],
  ],
  // 640-750 x 350-380: a phone sideways under the browser's bars.
  b: [
    [640, 350],
    [750, 380],
    [740, 360],
    [667, 375],
  ],
  // 360-375 x 590-650: a phone upright under the browser's bars.
  c: [
    [360, 590],
    [375, 650],
    [368, 620],
    [360, 592],
    [360, 616],
    [368, 604],
    [375, 647],
  ],
  // 1000-1040 x 560-600: a low computer window.
  d: [
    [1000, 560],
    [1040, 600],
    [1020, 580],
    [1024, 569],
  ],
} as const;
type Band = keyof typeof BANDS;

type Level = (typeof LEVELS)[number];

const EVERY_FORM = Boolean(process.env.LEVEL_SWEEP);

// The questions that need the most room in each range, as skill:tier:seed. Where a
// level always had room, its longest card stands guard over the sheets beside it.
const TIGHTEST: Record<Band, Record<Level, readonly string[]>> = {
  a: {
    workshop: ['meas-len-add-sub:2:5', 'meas-area-count:3:2', 'meas-area-equal:3:2'],
    valley: ['geo-midpoint:3:2'],
    cave: ['wp-times-then-add:1:2'],
    garden: ['add-sub-number-line:3:2'],
    market: ['clock-read-hour-half:1:2'],
    numberfort: ['add-4digit:1:2', 'num-sequence-1000:3:2'],
  },
  b: {
    workshop: ['meas-area-equal:2:2', 'meas-area-rect:3:2', 'meas-perimeter-rect:1:2'],
    valley: ['geo-midpoint:3:5'],
    cave: ['choose-all-correct:1:1', 'choose-all-correct:1:2'],
    garden: ['add-sub-bar-model-wp:1:2'],
    market: ['times-order-digital:2:2', 'clock-read-5min:2:2'],
    numberfort: ['sub-4digit:1:2'],
  },
  c: {
    workshop: ['meas-len-order:1:9', 'meas-ruler-read:2:2', 'meas-area-count:3:2'],
    valley: ['geo-midpoint:3:5'],
    cave: ['choose-all-correct:1:3', 'choose-all-correct:1:16', 'choose-all-correct:2:2'],
    garden: ['pattern-add:2:2', 'add-sub-number-line:3:2', 'add-sub-bar-model-wp:1:2'],
    market: ['time-set-clock:1:2'],
    numberfort: ['num-sequence-1000:3:2'],
  },
  d: {
    workshop: ['meas-len-add-sub:2:5'],
    valley: ['geo-midpoint:3:2'],
    cave: ['choose-all-correct:1:1'],
    garden: ['add-sub-number-line:3:2'],
    market: ['times-order-digital:2:2'],
    numberfort: ['sub-4digit:1:2', 'sub-5digit:1:2'],
  },
};

// The panel measure, with where the answer buttons stand (they must not jump
// when a hint opens), the smallest tiling cell, and how far the panel and its
// buttons reach past the window's edges.
const measureSource = `(level) => {
  const measure = (${measurePanelInPage.toString()})(level);
  const panel = document.querySelector('.' + level + '-panel');
  if (!panel) return { ...measure, answers: 0, buttons: 0, tile: 0, pastEdge: 0 };
  const p = panel.getBoundingClientRect();
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  const places = (selector) => {
    let sum = 0;
    for (const b of panel.querySelectorAll(selector)) {
      const r = shown(b);
      if (r) sum = (sum * 31 + Math.round(r.left) * 4096 + Math.round(r.top)) % 1000000007;
    }
    return sum;
  };
  const answers = places('.kit-step button');
  const buttons = places('.kit-step button, .workshop-board button, [class*="-scene"] button');
  let tile = 0;
  for (const cell of panel.querySelectorAll('.ws-cell')) {
    const r = shown(cell);
    if (r) tile = tile === 0 ? Math.min(r.width, r.height) : Math.min(tile, r.width, r.height);
  }
  let pastEdge = Math.max(p.bottom - innerHeight, -p.top, p.right - innerWidth, -p.left);
  for (const b of panel.querySelectorAll('button')) {
    const r = shown(b);
    if (r) pastEdge = Math.max(pastEdge, r.bottom - innerHeight, -r.top);
  }
  const coveredLines = {};
  const say = (el) => (el.id ? '#' + el.id : '.' + String(el.getAttribute('class') || el.tagName).split(' ').slice(0, 2).join('.'));
  const clip = (el) => { let l = 0, r = innerWidth, t = 0, b = innerHeight; for (let up = el; up && up !== document.body; up = up.parentElement) { const cs = getComputedStyle(up); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue; const e = up.getBoundingClientRect(); l = Math.max(l, e.left); r = Math.min(r, e.right); t = Math.max(t, e.top); b = Math.min(b, e.bottom); } return { l, r, t, b }; };
  const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue;
    const el = node.parentElement;
    if (el.closest('svg, .kit-clock-setter')) continue;
    const st = getComputedStyle(el);
    // A part that lets taps through is never what a point on it finds.
    if (st.pointerEvents === 'none') continue;
    if (st.visibility === 'hidden' || Number(st.opacity) < 0.05 || (st.position === 'absolute' && el.getBoundingClientRect().width <= 2)) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    let c = null;
    for (const r of range.getClientRects()) {
      if (r.width < 4 || r.height < 6) continue;
      c = c || clip(el);
      let hidden = 0, asked = 0, by = '';
      for (const fx of [0.04, 0.25, 0.5, 0.75, 0.96]) for (const fy of [0.3, 0.5, 0.7]) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy;
        if (x < c.l || x > c.r - 1 || y < c.t || y > c.b - 1) continue;
        asked++;
        const hit = document.elementFromPoint(x, y);
        if (!hit || el.contains(hit) || hit.contains(el)) continue;
        if (hit.closest('.ws-side__hit')) continue; // the clear strip a finger may tap
        const over = getComputedStyle(hit); // an empty part without a colour paints nothing
        if (!hit.hasChildNodes() && over.backgroundColor === 'rgba(0, 0, 0, 0)' && over.backgroundImage === 'none') continue;
        hidden++; by = say(hit);
      }
      if (hidden) { const key = say(el) + ' under ' + by; coveredLines[key] = Math.max(coveredLines[key] || 0, Math.round((100 * hidden) / asked)); }
    }
  }
  const linesCovered = Object.entries(coveredLines).map(([k, v]) => k + ' ' + v + '%').join('; ');
  return { ...measure, answers, buttons, tile: Math.round(tile * 10) / 10, pastEdge: Math.round(pastEdge), linesCovered };
}`;

interface Record_ {
  label: string;
  state: string;
  scrollY: number;
  scrollX: number;
  smallButtons: number;
  smallText: number;
  minText: number;
  clipped: number;
  covered: number;
  hintInSight: boolean | null;
  nextInSight: boolean | null;
  sample: string;
  overlaps: number;
  escapedPictureParts: number;
  answers: number;
  buttons: number;
  tile: number;
  pastEdge: number;
  linesCovered: string;
}

async function boot(page: Page, lang: string): Promise<void> {
  await page.addInitScript((l) => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
  }, lang);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ALL_LEVELS,
  );
  // The 3D scene behind the card is not measured; hiding it keeps the sweep
  // of every form in every state inside the test's time.
  await page.addStyleTag({ content: 'canvas { display: none !important; }' });
}

async function enter(page: Page, level: Level): Promise<void> {
  expect(await page.evaluate((r) => window.__game?.enterLevel(r), level)).toBe('entered');
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
  // Linux and Android draw these letters 2-4 % wider than a Mac does. A Mac takes the
  // same room here; anywhere else the letters are that wide already.
  if (process.platform === 'darwin')
    await page.addStyleTag({
      content: `.${level}-panel, .${level}-panel * { letter-spacing: 0.012em !important; }`,
    });
  await page.waitForTimeout(150);
}

async function leave(page: Page): Promise<void> {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

function faultsOf(band: Band, level: Level, size: string, records: Record_[]): string[] {
  const faults: { weight: number; text: string }[] = [];
  const asking = new Map<string, number>();
  for (const r of records) {
    const at = `${level} ${size} ${r.label} ${r.state}`;
    const add = (weight: number, what: string) =>
      faults.push({ weight, text: `${at}: ${what} ${r.sample}`.trim() });
    if (r.state.startsWith('present-error')) add(999, r.state);
    if (r.scrollY > 1) add(r.scrollY, `scrolls ${r.scrollY}px`);
    if (r.scrollX > 1) add(r.scrollX, `scrolls sideways ${r.scrollX}px`);
    if (r.overlaps > 0) add(50 + r.overlaps, `${r.overlaps} parts over one another`);
    if (r.covered > 0) add(50 + r.covered, `${r.covered} buttons covered`);
    if (r.linesCovered) add(60, `words covered: ${r.linesCovered}`);
    if (r.clipped > 0) add(50 + r.clipped, `${r.clipped} clipped`);
    if (r.escapedPictureParts > 0)
      add(50 + r.escapedPictureParts, `${r.escapedPictureParts} parts out of their picture`);
    if (r.pastEdge > 1) add(r.pastEdge, `reaches ${r.pastEdge}px past the window edge`);
    if (r.smallButtons > 0) add(40, `${r.smallButtons} buttons under 44px`);
    if ((band === 'a' || band === 'd') && r.tile > 0 && r.tile < 43.5)
      add(40, `tiling cells ${r.tile}px`);
    if (r.smallText > 0 || (r.minText > 0 && r.minText < 12.9))
      add(40, `letters down to ${r.minText}px`);
    if (r.hintInSight === false) add(45, 'hint button out of sight');
    if (r.nextInSight === false) add(45, 'next button out of sight');
    // In the low computer window the workshop's own drawing board gives way to the
    // hint under it, as it does on every tablet; the answers beside it stand still.
    const place = band === 'd' ? r.answers : r.buttons;
    const step = /step(\d+)$/.exec(r.state)?.[1];
    if (step && r.state.startsWith('asking')) asking.set(`${r.label} step${step}`, place);
    if (step && r.state.startsWith('hint')) {
      const before = asking.get(`${r.label} step${step}`);
      if (band !== 'c' && before !== undefined && before !== place)
        add(30, 'buttons jump when the hint opens');
    }
  }
  return faults.sort((x, y) => y.weight - x.weight).map((f) => f.text);
}

async function runBand(
  page: Page,
  lang: string,
  band: Band,
  levels: readonly Level[],
): Promise<void> {
  await boot(page, lang);
  const faults: string[] = [];
  let states = 0;
  for (const level of levels) {
    await enter(page, level);
    const asked = TIGHTEST[band][level].map((named) => {
      const [skill = '', tier, seed] = named.split(':');
      return { skills: [skill], tiers: [Number(tier)], seeds: [Number(seed)] };
    });
    const sweeps = EVERY_FORM ? [{ tiers: [1, 2, 3], seeds: [2] }, ...asked] : asked;
    for (const [width, height] of BANDS[band]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(100);
      for (const questions of sweeps) {
        const records = (await page.evaluate(sweepSkillLevelInPage, {
          level,
          ...questions,
          measureSource,
        })) as unknown as Record_[];
        // A question that is never shown would pass without being looked at.
        expect(records.length, `${level} ${JSON.stringify(questions)}`).toBeGreaterThan(3);
        states += records.length;
        faults.push(...faultsOf(band, level, `${width}x${height}`, records));
      }
    }
    await leave(page);
  }
  if (process.env.LEVEL_CARDS_OUT) {
    const { appendFile } = await import('node:fs/promises');
    await appendFile(
      process.env.LEVEL_CARDS_OUT,
      `${faults.map((f) => `${lang} ${band} ${f}`).join('\n')}\n`,
    );
  }
  expect(
    faults.slice(0, 80),
    `${faults.length} faults in ${states} states (range ${band}, ${lang})`,
  ).toEqual([]);
}

for (const lang of ['vi', 'en'])
  for (const band of Object.keys(BANDS) as Band[])
    if (EVERY_FORM)
      for (const level of LEVELS)
        test(`every question form fits the small window range ${band} in ${level} (${lang})`, async ({
          page,
        }) => {
          await runBand(page, lang, band, [level]);
        });
    else
      test(`level cards fit the small window range ${band} (${lang})`, async ({ page }) => {
        await runBand(page, lang, band, LEVELS);
      });
