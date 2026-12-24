// English home on iPad landscape: two columns, everything in sight with
// no scrolling — the grade-1 home (learner tools showing) with a later
// block current, in both languages. Phone landscape scrolls less than
// the single column did.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const IPAD_LANDSCAPE = [
  [1024, 694],
  [1133, 670],
  [1194, 834],
  [1366, 910],
] as const;
const PHONE_LANDSCAPE = [
  [844, 390],
  [740, 360],
] as const;

async function measure(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const home = document.getElementById('english-home') as HTMLElement;
    home.scrollTop = 0;
    const blocks = [...home.querySelectorAll('.english-home-block')].map((el) =>
      el.getBoundingClientRect(),
    );
    const columns = new Set(blocks.map((b) => Math.round(b.left)));
    return {
      scroll: home.scrollHeight - home.clientHeight,
      sideways: home.scrollWidth - home.clientWidth,
      width: Math.round(home.getBoundingClientRect().width),
      columns: columns.size,
      current: home.querySelector('.english-home-block.current')?.getAttribute('data-block-from'),
    };
  });
}

for (const lang of ['vi', 'en'] as const) {
  test(`English home fits iPad landscape without scrolling, ${lang}`, async ({ page }, info) => {
    test.skip(
      info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
      'resized frames run on desktop and tablet portrait',
    );
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    }, lang);
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    // A later block current: locked cards carry their lock lines.
    await page.evaluate(() => window.__game?.seedStageProgress('island', Array(8).fill(2)));
    await expect(page.locator('.english-home-block.current')).toHaveAttribute(
      'data-block-from',
      '9',
    );
    const failures: string[] = [];
    for (const [w, h] of IPAD_LANDSCAPE) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(80);
      const m = await measure(page);
      console.log(`HOME ${lang} ${w}x${h} scroll=${m.scroll} width=${m.width} cols=${m.columns}`);
      if (m.scroll > 1) failures.push(`${lang} ${w}x${h}: scroll ${m.scroll}`);
      if (m.sideways > 1) failures.push(`${lang} ${w}x${h}: sideways ${m.sideways}`);
      if (m.columns < 2) failures.push(`${lang} ${w}x${h}: blocks in ${m.columns} column`);
    }
    for (const [w, h] of PHONE_LANDSCAPE) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(80);
      const m = await measure(page);
      console.log(`HOME ${lang} ${w}x${h} scroll=${m.scroll} width=${m.width} cols=${m.columns}`);
      if (m.sideways > 1) failures.push(`${lang} ${w}x${h}: sideways ${m.sideways}`);
      if (m.scroll > 420) failures.push(`${lang} ${w}x${h}: scroll ${m.scroll} > 420`);
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}
