// Drawn answer buttons on a phone held sideways, 320 to 430 tall: the drawing's frame of 120
// stands at least 90 px wide, and the buttons stay put when a hint opens, when a wrong pick is
// answered, and when both show together. Nothing scrolls, nothing covers anything else, and the
// words after a wrong pick are never cut. Both languages, with the question's loudspeaker.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

async function openMath1(page: Page, lang: 'vi' | 'en'): Promise<void> {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  if (lang === 'en')
    await page.addInitScript(() =>
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
    );
  await giveTheDeviceAVoice(page); // Its loudspeaker takes room beside the question.
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

interface Measure {
  buttons: { x: number; y: number; width: number; height: number; frame: number }[];
  /** Room from the card's edges to the first and last button: equal when the row is centred. */
  margins: [number, number];
  scroll: number;
  overlaps: string[];
  feedbackCut: boolean;
  speaker: boolean;
}

const measure = (page: Page): Promise<Measure> =>
  page.evaluate(() => {
    const panel = document.querySelector('.math1-panel') as HTMLElement;
    const rect = (el: Element | null) => el?.getBoundingClientRect();
    const buttons = [...panel.querySelectorAll('.kit-choices--drawn button')].map((b) => {
      const box = b.getBoundingClientRect();
      const face = b.querySelector('svg.g1-shape-face')?.getBoundingClientRect();
      return {
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        // The drawing's own frame of 120 inside the face's frame of 132.
        frame: Math.min(face?.width ?? 0, face?.height ?? 0) * (120 / 132),
      };
    });
    const named: [string, DOMRect | undefined][] = [
      ['story', rect(panel.querySelector('.kit-step-card__story'))],
      ['hint', rect(panel.querySelector('.numberfort-hint'))],
      ['feedback', rect(panel.querySelector('.feedback'))],
      ['speaker', rect(panel.querySelector('.kit-question-speaker'))],
    ];
    const overlaps: string[] = [];
    for (const [name, box] of named) {
      if (!box || box.width === 0) continue;
      for (const button of buttons) {
        const across = Math.min(box.right, button.x + button.width) - Math.max(box.x, button.x);
        const down = Math.min(box.bottom, button.y + button.height) - Math.max(box.y, button.y);
        if (across > 1 && down > 1) overlaps.push(name);
      }
    }
    const feedback = panel.querySelector('.feedback') as HTMLElement | null;
    const panelBox = panel.getBoundingClientRect();
    const feedbackBox = rect(feedback);
    const firstButton = buttons[0];
    const lastButton = buttons.at(-1);
    return {
      buttons,
      margins: [
        (firstButton?.x ?? 0) - panelBox.x,
        panelBox.x + panelBox.width - ((lastButton?.x ?? 0) + (lastButton?.width ?? 0)),
      ],
      scroll: panel.scrollHeight - panel.clientHeight,
      overlaps,
      feedbackCut: Boolean(
        feedbackBox &&
          feedbackBox.height > 0 &&
          (feedbackBox.bottom > panelBox.bottom + 1 ||
            feedbackBox.top < panelBox.top - 1 ||
            (feedback?.scrollHeight ?? 0) > (feedback?.clientHeight ?? 0) + 1),
      ),
      speaker: Boolean(rect(panel.querySelector('.kit-question-speaker'))?.width),
    };
  });

const stayedPut = (where: string, before: Measure, after: Measure) => {
  after.buttons.forEach((button, i) => {
    expect(
      Math.abs(button.x - (before.buttons[i]?.x ?? 0)),
      `${where} button ${i} x`,
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(button.y - (before.buttons[i]?.y ?? 0)),
      `${where} button ${i} y`,
    ).toBeLessThanOrEqual(1);
  });
};

for (const lang of ['vi', 'en'] as const)
  test(`drawn buttons stay big and still on low sideways phones (${lang})`, async ({ page }) => {
    await openMath1(page, lang);
    const frames = [
      [568, 320],
      [693, 320],
      [640, 360],
      [667, 375],
      [740, 360],
      [844, 390],
      [915, 412],
      [800, 430],
    ] as const;
    for (const [width, height] of frames) {
      const where = `${lang} ${width}x${height}`;
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.__levelSweep?.present('g1-flat-shapes', 1, 1));
      await expect(page.locator('.math1-panel .kit-choices--drawn button')).toHaveCount(3);
      await expect(page.locator('.math1-panel .kit-question-speaker')).toBeVisible();
      const first = await measure(page);
      expect(first.speaker, `${where} speaker`).toBe(true);
      expect(
        Math.abs(first.margins[0] - first.margins[1]),
        `${where} margins ${first.margins}`,
      ).toBeLessThanOrEqual(2);
      for (const button of first.buttons)
        expect(button.frame, `${where} frame width`).toBeGreaterThanOrEqual(89.5);
      // The one size allowed a few px of scroll, in English only.
      const scrollRoom = lang === 'en' && width === 568 ? 4 : 1;
      expect(first.scroll, `${where} scroll`).toBeLessThanOrEqual(scrollRoom);
      expect(first.overlaps, `${where} overlaps`).toEqual([]);

      await page.locator('.numberfort-hint-button').click();
      await expect(page.locator('.math1-panel .numberfort-hint')).toBeVisible();
      const hinted = await measure(page);
      stayedPut(`${where} hint`, first, hinted);
      expect(hinted.scroll, `${where} hint scroll`).toBeLessThanOrEqual(scrollRoom);
      expect(hinted.overlaps, `${where} hint overlaps`).toEqual([]);

      // A wrong pick, with the hint still open: both rows show together.
      const wrong = await page.evaluate(() => {
        const step = window.__math1?.state().steps[0] as { index: number; count: number };
        return (step.index + 1) % step.count;
      });
      const picked = page.locator('.math1-panel .kit-choices--drawn button').nth(wrong);
      await picked.tap();
      await expect(page.locator('.math1-panel .feedback')).not.toBeEmpty();
      // A tapped button stays pressed for a while, sunk 2 px by the base sheet; measuring
      // then reads that sink as the button having moved.
      await expect.poll(() => picked.evaluate((button) => button.matches(':active'))).toBe(false);
      const answered = await measure(page);
      stayedPut(`${where} wrong pick`, first, answered);
      expect(answered.scroll, `${where} wrong scroll`).toBeLessThanOrEqual(scrollRoom);
      expect(answered.overlaps, `${where} wrong overlaps`).toEqual([]);
      expect(answered.feedbackCut, `${where} feedback cut`).toBe(false);
    }
    // The same row on a tablet: centred there too, the drawing no smaller.
    for (const [width, height] of [
      [1194, 834],
      [1024, 694],
      [795, 834],
    ] as const) {
      const where = `${lang} ${width}x${height}`;
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.__levelSweep?.present('g1-flat-shapes', 1, 1));
      await expect(page.locator('.math1-panel .kit-choices--drawn button')).toHaveCount(3);
      const tablet = await measure(page);
      expect(
        Math.abs(tablet.margins[0] - tablet.margins[1]),
        `${where} margins ${tablet.margins}`,
      ).toBeLessThanOrEqual(2);
      for (const button of tablet.buttons)
        expect(button.frame, `${where} frame width`).toBeGreaterThanOrEqual(139.5);
    }
  });
