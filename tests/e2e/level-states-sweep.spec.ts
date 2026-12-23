// Measurement sweep (not a gate): every question form of the ten maths levels,
// in every state (asking each step, hints 1-3, wrong with a hint open, done),
// on fifteen frames, Vietnamese and English. Skill levels present each skill x
// tier x seed through the level's own controller (`window.__levelSweep`, test
// builds only); the other four levels are walked stage by stage with
// Math.random pinned. Each state records scroll px, buttons under 44 px, text
// under 13 px, clipped/covered text or buttons, and whether the hint and next
// buttons are in sight. Nothing is fixed here — the output is the error table
// (level x frame) plus the worst cases, for checking layout branches against.
//
// Run on demand (one project, it sets every frame itself):
//   LEVEL_SWEEP=1 npx playwright test tests/e2e/level-states-sweep.spec.ts \
//     --project=desktop-chromium --workers=1
// Output: LEVEL_SWEEP_OUT (default test-results/level-states-sweep) holds
// records.json, table.md and worst-*.jpg screenshots of the heaviest states.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type Page, test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 7_200_000 });

const FRAMES: Array<[number, number]> = [
  [360, 640],
  [375, 667],
  [390, 844],
  [412, 915],
  [667, 375],
  [740, 360],
  [844, 390],
  [744, 1133],
  [768, 1024],
  [810, 1080],
  [834, 1194],
  [1024, 768],
  [1133, 744],
  [1194, 834],
  [1280, 720],
  [1180, 820],
  [1080, 810],
  [820, 1180],
  [393, 852],
  [744, 1058],
  [768, 950],
  [820, 1106],
  [834, 1120],
  [1024, 694],
  [1080, 735],
  [1133, 670],
  [1180, 746],
  [1194, 760],
];
const SKILL_LEVELS = ['garden', 'cave', 'market', 'numberfort', 'valley', 'workshop'];
const PLAIN_LEVELS = ['city', 'field', 'tower', 'forest'];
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
const OUT = process.env.LEVEL_SWEEP_OUT ?? 'test-results/level-states-sweep';
// Optional narrowing for a trial run: LEVEL_SWEEP_LEVELS=garden,city
// LEVEL_SWEEP_LANGS=vi LEVEL_SWEEP_FRAMES=360x640,1280x720
const only = (name: string): string[] | null =>
  process.env[name] ? (process.env[name] as string).split(',') : null;
const FRAMES_USED = only('LEVEL_SWEEP_FRAMES')
  ? FRAMES.filter(([w, h]) => only('LEVEL_SWEEP_FRAMES')?.includes(`${w}x${h}`))
  : FRAMES;
const LEVELS_USED = only('LEVEL_SWEEP_LEVELS');
const LANGS_USED = only('LEVEL_SWEEP_LANGS') ?? ['vi', 'en'];
const SKILLS_USED = only('LEVEL_SWEEP_SKILLS');

interface Row extends SweepRecord {
  level: string;
  lang: string;
  frame: string;
}

const isError = (r: Row): boolean =>
  r.scrollY > 1 ||
  r.scrollX > 1 ||
  r.smallButtons > 0 ||
  r.clipped > 0 ||
  r.covered > 0 ||
  r.hintInSight === false ||
  r.nextInSight === false ||
  r.state.startsWith('present-error');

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
}

async function enter(page: Page, level: string): Promise<void> {
  await page.evaluate((r) => window.__game?.teleportToGate(r), level);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
  await page.waitForTimeout(300);
}

async function leave(page: Page): Promise<void> {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

test('level states sweep: measure every form in every state', async ({ page }) => {
  test.skip(!process.env.LEVEL_SWEEP, 'measurement sweep: set LEVEL_SWEEP=1 to run');
  const rows: Row[] = [];
  await mkdir(OUT, { recursive: true });
  const savePartial = async (lang: string, level: string): Promise<void> => {
    const part = rows.filter((r) => r.lang === lang && r.level === level);
    await writeFile(join(OUT, `records-${lang}-${level}.json`), JSON.stringify(part));
  };
  const measureSource = measurePanelInPage.toString();
  for (const lang of LANGS_USED) {
    await boot(page, lang);
    for (const level of SKILL_LEVELS.filter((l) => !LEVELS_USED || LEVELS_USED.includes(l))) {
      await enter(page, level);
      for (const [width, height] of FRAMES_USED) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(120);
        const records = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1, 2, 3],
          measureSource,
          skills: SKILLS_USED,
        });
        for (const r of records) rows.push({ ...r, level, lang, frame: `${width}x${height}` });
        console.log(`${lang} ${level} ${width}x${height}: ${records.length} states`);
      }
      await leave(page);
      await savePartial(lang, level);
    }
    for (const level of PLAIN_LEVELS.filter((l) => !LEVELS_USED || LEVELS_USED.includes(l))) {
      const records = await walkPlainLevel(page, level, FRAMES_USED, enter, leave, measureSource);
      for (const r of records) rows.push({ ...r, level, lang });
      console.log(`${lang} ${level}: ${records.length} states`);
      await savePartial(lang, level);
    }
  }

  await mkdir(OUT, { recursive: true });
  await writeFile(join(OUT, 'records.json'), JSON.stringify(rows));
  const table = buildTable(rows);
  await writeFile(join(OUT, 'table.md'), table);
  console.log(table);

  // Screenshots of the heaviest skill-level states, re-presented at their frame.
  const worst = [...rows]
    .filter((r) => SKILL_LEVELS.includes(r.level) && r.lang === 'vi')
    .sort((a, b) => b.scrollY + b.scrollX - (a.scrollY + a.scrollX))
    .filter((r, i, all) => all.findIndex((x) => x.level === r.level) === i)
    .slice(0, 8);
  await boot(page, 'vi');
  for (const [i, r] of worst.entries()) {
    const [width, height] = r.frame.split('x').map(Number) as [number, number];
    await page.setViewportSize({ width, height });
    await enter(page, r.level);
    await page.evaluate(
      ([label, state]) => {
        const m = /^(\S+) t(\d) s(\d)$/.exec(label as string);
        const hook = (
          window as unknown as {
            __levelSweep?: { present(s: string, seed: number, tier: number): unknown };
          }
        ).__levelSweep;
        if (!m || !hook) return;
        hook.present(m[1] as string, Number(m[3]), Number(m[2]));
        const hint = document.querySelector(
          `.${(window as unknown as { __levelSweep: { level: string } }).__levelSweep.level}-hint-button`,
        ) as HTMLButtonElement | null;
        const rungs = /^hint(\d)/.exec(state as string);
        for (let k = 0; k < Number(rungs?.[1] ?? 0); k++) hint?.click();
      },
      [r.label, r.state],
    );
    await page.waitForTimeout(250);
    await page.screenshot({
      path: join(OUT, `worst-${i + 1}-${r.level}-${r.frame}.jpg`),
      type: 'jpeg',
      quality: 70,
    });
    console.log(
      `worst ${i + 1}: ${r.level} ${r.frame} ${r.label} ${r.state} scroll ${r.scrollY}/${r.scrollX}`,
    );
    await leave(page);
  }
  expect(rows.length).toBeGreaterThan(LEVELS_USED || LANGS_USED.length < 2 ? 0 : 10_000);
});

function buildTable(rows: Row[]): string {
  const lines = [
    '| màn | tiếng | khung | trạng thái | lỗi | cuộn nặng nhất | câu nặng nhất | cuộn | nút<44 | chữ<13 (min) | cắt/che | gợi ý/tiếp ngoài tầm |',
    '|---|---|---|---:|---:|---:|---|---:|---:|---:|---:|---:|',
  ];
  for (const level of [...SKILL_LEVELS, ...PLAIN_LEVELS])
    for (const lang of ['vi', 'en'])
      for (const [width, height] of FRAMES_USED) {
        const frame = `${width}x${height}`;
        const cell = rows.filter((r) => r.level === level && r.lang === lang && r.frame === frame);
        if (!cell.length) continue;
        const worst = [...cell].sort((a, b) => b.scrollY - a.scrollY)[0] as Row;
        const count = (f: (r: Row) => boolean) => cell.filter(f).length;
        const minText = Math.min(...cell.map((r) => r.minText || 99));
        lines.push(
          `| ${level} | ${lang} | ${frame} | ${cell.length} | ${count(isError)} | ${worst.scrollY}px | ${worst.label} ${worst.state} | ${count((r) => r.scrollY > 1 || r.scrollX > 1)} | ${count((r) => r.smallButtons > 0)} | ${count((r) => r.smallText > 0)} (${minText}) | ${count((r) => r.clipped > 0 || r.covered > 0)} | ${count((r) => r.hintInSight === false || r.nextInSight === false)} |`,
        );
      }
  return lines.join('\n');
}
