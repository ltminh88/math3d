// The rows a child taps most on the stage page — a block head, the day's
// practice and the shop, back to the menu — stand as high as an answer
// button on a tablet, and no two tappable things sit closer than a finger
// can tell apart, but only in windows where the whole page still fits
// without scrolling. Smaller windows keep the page they have.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

type WindowSize = readonly [width: number, height: number];

// Windows where the page fits whole: the tall rows and the finger's gap apply.
const FITTING: readonly WindowSize[] = [
  [1194, 810],
  [1180, 796],
  [1080, 786],
  [1024, 744],
  [1133, 720],
  [1366, 1000],
  [1366, 1024],
  [795, 760],
  [748, 720],
  [834, 1170],
  [820, 1156],
  [1024, 1322],
];

// Windows just under the line: the page keeps its old scroll, no more.
const UNCHANGED: readonly (readonly [number, number, number])[] = [
  // width, height, most scroll the page had before the tall rows (px)
  [744, 1109, 0],
  [768, 1000, 40],
];

const ROWS = '.english-home-block-header, .english-home-tool, .english-home-menu';

/** Measures one open page: row heights, scroll, and the closest two buttons. */
async function measure(page: Page, gapApplies: boolean): Promise<string[]> {
  return page.evaluate(
    async ({ rows, gapApplies }) => {
      await document.fonts.ready;
      const home = document.querySelector<HTMLElement>('#english-home');
      if (!home) return ['no stage page'];
      const out: string[] = [];
      const scroll = home.scrollHeight - home.clientHeight;
      if (scroll > 0.5) out.push(`page scrolls ${Math.round(scroll)}px`);
      for (const row of home.querySelectorAll<HTMLElement>(rows)) {
        const box = row.getBoundingClientRect();
        if (box.height === 0) continue;
        if (box.height < 55.5)
          out.push(`"${row.textContent?.trim()}" row ${box.height.toFixed(1)}px tall`);
      }
      if (gapApplies) {
        const buttons = [...home.querySelectorAll<HTMLElement>('button:not(:disabled)')].filter(
          (button) => {
            const box = button.getBoundingClientRect();
            return box.width > 0 && box.height > 0;
          },
        );
        for (const [i, first] of buttons.entries())
          for (const second of buttons.slice(i + 1)) {
            const a = first.getBoundingClientRect();
            const b = second.getBoundingClientRect();
            const dx = Math.max(0, Math.max(a.left - b.right, b.left - a.right));
            const dy = Math.max(0, Math.max(a.top - b.bottom, b.top - a.bottom));
            const apart = Math.hypot(dx, dy);
            if (apart < 7.5)
              out.push(
                `"${first.textContent?.trim()}" and "${second.textContent?.trim()}" ` +
                  `${apart.toFixed(1)}px apart`,
              );
          }
      }
      return [...new Set(out)];
    },
    { rows: ROWS, gapApplies },
  );
}

/** The finger's gap: sideways from 900 wide, upright once the page is tall. */
const gapApplies = ([width, height]: WindowSize): boolean =>
  (width >= 900 && width > height) || (height >= 1140 && height > width);

/** Opens the stage page as one child in one language, on its first subject. */
async function openPage(page: Page, lang: string, name: string): Promise<void> {
  await page.addInitScript((l) => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    Object.assign(globalThis, { __VIET3_READY__: true });
  }, lang);
  await openAs(page, name);
  if (name === GRADE3_NAME) await page.locator('#play-english').click();
  await expect(page.locator('#english-home')).toBeVisible();
}

/** Every subject this child has, at every window, in both languages. */
async function measureAll(
  page: Page,
  windows: readonly WindowSize[],
  check: (size: WindowSize) => boolean,
): Promise<string[]> {
  const faults: string[] = [];
  for (const lang of ['vi', 'en'])
    for (const [who, name] of [
      ['grade1', GRADE1_NAME],
      ['grade3', GRADE3_NAME],
    ] as const) {
      await openPage(page, lang, name);
      const subjects = await page
        .locator('.home-subject-tab')
        .evaluateAll((tabs) => tabs.map((tab) => (tab as HTMLElement).dataset.subject ?? ''));
      for (const subject of subjects.length ? subjects : ['english']) {
        if (subjects.length)
          await page.locator(`.home-subject-tab[data-subject="${subject}"]`).click();
        for (const size of windows) {
          await page.setViewportSize({ width: size[0], height: size[1] });
          await page.waitForTimeout(40);
          faults.push(
            ...(await measure(page, check(size))).map(
              (fault) => `${lang} ${who} ${subject} ${size[0]}x${size[1]}: ${fault}`,
            ),
          );
        }
      }
    }
  return faults;
}

for (let group = 0; group < FITTING.length; group += 3) {
  const windows = FITTING.slice(group, group + 3);
  const label = windows.map(([w, h]) => `${w}x${h}`).join(', ');
  test(`stage page rows stand tall on a tablet (${label})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-chromium', 'the test opens every window itself');
    const faults = await measureAll(page, windows, gapApplies);
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  });
}

test('windows under the line keep their old scroll', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the test opens every window itself');
  const faults: string[] = [];
  for (const lang of ['vi', 'en'])
    for (const [who, name] of [
      ['grade1', GRADE1_NAME],
      ['grade3', GRADE3_NAME],
    ] as const) {
      await openPage(page, lang, name);
      const subjects = await page
        .locator('.home-subject-tab')
        .evaluateAll((tabs) => tabs.map((tab) => (tab as HTMLElement).dataset.subject ?? ''));
      for (const subject of subjects.length ? subjects : ['english']) {
        if (subjects.length)
          await page.locator(`.home-subject-tab[data-subject="${subject}"]`).click();
        for (const [width, height, most] of UNCHANGED) {
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(40);
          const scroll = await page.evaluate(() => {
            const home = document.querySelector<HTMLElement>('#english-home');
            return home ? home.scrollHeight - home.clientHeight : -1;
          });
          if (scroll > most + 0.5)
            faults.push(`${lang} ${who} ${subject} ${width}x${height}: scrolls ${scroll}px`);
        }
      }
    }
  expect(faults, faults.join('\n')).toEqual([]);
});
