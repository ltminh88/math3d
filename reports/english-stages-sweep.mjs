// English sweep: every maths screen, all six stages, iPad portrait and
// landscape. Records clipped text, text still in Vietnamese, and buttons
// under 44px. Report only; run against a build:test preview.
//   LPW_URL=http://localhost:4176/ node reports/english-stages-sweep.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const LEVELS = [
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
];
const FRAMES = [
  { width: 834, height: 1194 },
  { width: 1194, height: 834 },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const out = JSON.parse(
  process.env.RESUME
    ? await import('node:fs').then((m) =>
        m.readFileSync('reports/english-stages-sweep.json', 'utf8'),
      )
    : '[]',
);
for (const frame of FRAMES.slice(Number(process.env.FROM_FRAME ?? 0))) {
  const ctx = await browser.newContext({
    viewport: frame,
    hasTouch: true,
    isMobile: true,
    locale: 'en-US',
  });
  const page = await ctx.newPage();
  await page.addInitScript(() =>
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
  );
  await page.goto(process.env.LPW_URL ?? 'http://localhost:4176/');
  await page.waitForFunction(() => '__game' in window);
  await page.waitForFunction(
    () => !!document.querySelector('#profile-picker button')?.offsetParent,
  );
  await page.locator('#profile-picker button').first().click();
  await sleep(500);
  await page.locator('#play').click();
  await page.waitForFunction(() => document.body.classList.contains('playing'));
  await page.evaluate(async (levels) => {
    await window.__game.seedProgress({ bridgeComplete: true, completedLevels: levels });
  }, LEVELS);
  for (const level of LEVELS.slice(frame.width === 834 ? Number(process.env.FROM_LEVEL ?? 0) : 0)) {
    for (let stage = 1; stage <= 6; stage++) {
      await page.evaluate(
        async ({ level, stage }) => {
          await window.__game.seedStageProgress(level, Array(stage - 1).fill(2));
        },
        { level, stage },
      );
      await page.evaluate((l) => window.__game.enterLevel(l), level);
      await sleep(1600);
      const found = await page.evaluate(() => {
        const viet = /[àáâãèéêìíòóôõùúýăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
        const visible = (el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
        };
        const clipped = [],
          vietnamese = [],
          small = [];
        for (const el of document.querySelectorAll('.level-layer *')) {
          if (!visible(el)) continue;
          const text = [...el.childNodes]
            .filter((n) => n.nodeType === 3)
            .map((n) => n.textContent.trim())
            .join(' ')
            .trim();
          if (text && viet.test(text)) vietnamese.push(`${el.className}: ${text.slice(0, 90)}`);
          const s = getComputedStyle(el);
          if (
            text &&
            (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) &&
            (s.overflow === 'hidden' ||
              s.overflowX === 'hidden' ||
              s.overflowY === 'hidden' ||
              s.textOverflow === 'ellipsis')
          )
            clipped.push(
              `${el.className}: ${text.slice(0, 60)} ${el.scrollWidth}x${el.scrollHeight}>${el.clientWidth}x${el.clientHeight}`,
            );
        }
        for (const el of document.querySelectorAll('.level-layer button')) {
          if (!visible(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 43.5 || r.height < 43.5)
            small.push(
              `${el.className} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`,
            );
        }
        return {
          clipped,
          vietnamese,
          small,
          panelText: document.querySelector('.level-layer')?.innerText.slice(0, 200),
        };
      });
      const row = { frame: `${frame.width}x${frame.height}`, level, stage, ...found };
      out.push(row);
      console.log(
        row.frame,
        level,
        stage,
        'clip',
        found.clipped.length,
        'vi',
        found.vietnamese.length,
        'small',
        found.small.length,
      );
      writeFileSync('reports/english-stages-sweep.json', JSON.stringify(out, null, 1));
      await page.evaluate(() => document.querySelector('.level-leave')?.click());
      await sleep(900);
    }
  }
  await ctx.close();
}
await browser.close();
console.log('DONE', out.length);
