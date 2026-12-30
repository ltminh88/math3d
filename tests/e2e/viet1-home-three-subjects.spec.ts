// Three subjects on the younger child's home: English, maths and Vietnamese
// share one page, and the page still fits a tablet held sideways.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const IPAD_LANDSCAPE = [
  [1024, 661],
  [1024, 694],
  [1024, 744],
  [1080, 702],
  [1133, 670],
  [1133, 720],
  [1180, 713],
  [1194, 727],
  [1194, 810],
  [1194, 834],
  [1366, 910],
] as const;
const OTHER = [
  [834, 1194],
  [744, 1133],
  [844, 390],
  [740, 360],
  [412, 839],
  [360, 640],
] as const;
const SUBJECTS = ['english', 'maths', 'vietnamese'] as const;

async function measure(page: Page, subject: string) {
  return page.evaluate(async (open) => {
    await document.fonts.ready;
    const home = document.getElementById('english-home') as HTMLElement;
    home.scrollTop = 0;
    const rect = (el: Element) => el.getBoundingClientRect();
    const tabs = [...home.querySelectorAll('.home-subject-tab')].map((tab) => ({
      subject: (tab as HTMLElement).dataset.subject,
      box: rect(tab),
      cut:
        (tab as HTMLElement).scrollWidth > (tab as HTMLElement).clientWidth + 1 ||
        (tab as HTMLElement).scrollHeight > (tab as HTMLElement).clientHeight + 1,
    }));
    const greeting = ['.english-home-hello', '.english-home-title']
      .map((part) => home.querySelector(part))
      .filter((el): el is Element => !!el && getComputedStyle(el).display !== 'none')
      .map(rect);
    const overlaps = (a: DOMRect, b: DOMRect) =>
      a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const blocks = [...home.querySelectorAll('.english-home-block')].map(rect);
    return {
      open,
      scroll: home.scrollHeight - home.clientHeight,
      sideways: home.scrollWidth - home.clientWidth,
      columns: new Set(blocks.map((b) => Math.round(b.left))).size,
      note: home.querySelector('.english-home-locked-note')?.textContent ?? '',
      heading: (() => {
        const title = home.querySelector('.english-home-title');
        return {
          display: title ? getComputedStyle(title).display : '',
          text: title?.textContent ?? '',
        };
      })(),
      tabs: tabs.map((tab) => ({
        subject: tab.subject,
        height: tab.box.height,
        cut: tab.cut,
        overlaps:
          tabs.some((other) => other !== tab && overlaps(tab.box, other.box)) ||
          greeting.some((line) => overlaps(tab.box, line)),
      })),
    };
  }, subject);
}

for (const lang of ['vi', 'en'] as const) {
  test(`three subjects fit the home page, ${lang}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'resized frames run on tablet landscape');
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
      (globalThis as { __VIET1_READY__?: boolean }).__VIET1_READY__ = true;
    }, lang);
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    await page.evaluate(() => window.__game?.seedStageProgress('island', Array(8).fill(2)));
    await expect(page.locator('.english-home-block.current')).toHaveAttribute(
      'data-block-from',
      '9',
    );
    const failures: string[] = [];
    const frames = [
      ...IPAD_LANDSCAPE.map(([w, h]) => ({ w, h, ipad: true })),
      ...OTHER.map(([w, h]) => ({ w, h, ipad: false })),
    ];
    for (const { w, h, ipad } of frames) {
      await page.setViewportSize({ width: w, height: h });
      for (const subject of SUBJECTS) {
        await page.evaluate((open) => {
          document.querySelector<HTMLElement>(`.home-subject-tab[data-subject="${open}"]`)?.click();
        }, subject);
        await page.waitForTimeout(60);
        await expect(page.locator('#english-home')).toHaveAttribute('data-subject', subject);
        const m = await measure(page, subject);
        const at = `${lang} ${w}x${h} ${subject}`;
        if (ipad && m.scroll > 1) failures.push(`${at}: scroll ${m.scroll}`);
        if (m.sideways > 1) failures.push(`${at}: sideways ${m.sideways}`);
        if (ipad && subject === 'english' && m.columns < 2)
          failures.push(`${at}: blocks in ${m.columns} column`);
        const least = w >= 700 && h >= 600 ? 56 : 44;
        for (const tab of m.tabs) {
          if (tab.height < least) failures.push(`${at}: ${tab.subject} tab ${tab.height}px`);
          if (tab.cut) failures.push(`${at}: ${tab.subject} tab text cut`);
          if (tab.overlaps) failures.push(`${at}: ${tab.subject} tab overlaps`);
        }
        const words =
          lang === 'vi' ? ['tiếng Anh', 'Toán', 'Tiếng Việt'] : ['English', 'maths', 'Vietnamese'];
        if (!words.every((word) => m.note.includes(word))) failures.push(`${at}: note "${m.note}"`);
        // A phone held sideways shrinks the heading to a pixel for the screen reader
        // instead of hiding it: it still stands, naming the subject that is open.
        if ((w === 740 && h === 360) || (w === 844 && h === 390)) {
          const titles =
            lang === 'vi'
              ? { english: 'Tiếng Anh lớp 1', maths: 'Toán lớp 1', vietnamese: 'Tiếng Việt lớp 1' }
              : {
                  english: 'English Grade 1',
                  maths: 'Grade 1 Maths',
                  vietnamese: 'Grade 1 Vietnamese',
                };
          if (m.heading.display === 'none' || m.heading.text !== titles[subject])
            failures.push(`${at}: heading ${m.heading.display} "${m.heading.text}"`);
        }
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}
