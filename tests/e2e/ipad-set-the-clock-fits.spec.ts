// iPads: a question that asks to set a clock fits its panel with every hint and a remark open, and
// the face the child turns the hands on keeps the size it was asked at. The child here confirms
// the clock as it starts, at 12 o'clock, which is not the answer to any question asked here.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

/** The last four are iPads with Safari's bars showing. */
const FRAMES: Array<[number, number]> = [
  [1194, 834],
  [1180, 820],
  [1080, 810],
  [1024, 768],
  [744, 1133],
  [834, 1194],
  [1133, 670],
  [1024, 694],
  [1133, 637],
  [768, 950],
];

/** The question as it is asked, then with three hints and the remark on two wrong answers. */
function setTheClockInPage(tier: number) {
  const { __levelSweep } = window as unknown as {
    __levelSweep: { present(skill: string, seed: number, tier: number): unknown };
  };
  __levelSweep.present('time-set-clock', 1, tier);
  const panel = document.querySelector('.market-panel') as HTMLElement;
  const press = (selector: string): void => panel.querySelector<HTMLElement>(selector)?.click();
  const look = () => {
    const face = panel.querySelector('.kit-clock-setter__face')?.getBoundingClientRect();
    const buttons = [...panel.querySelectorAll('.kit-clock-setter button')].map((button) =>
      button.getBoundingClientRect(),
    );
    return {
      scroll: panel.scrollHeight - panel.clientHeight,
      face: Math.round(face?.width ?? 0),
      round: Math.abs((face?.width ?? 0) - (face?.height ?? 0)) < 1,
      lowButtons: buttons.filter((b) => b.height < 44).length,
      buttonsOnFace: buttons.filter(
        (b) => face && b.top < face.bottom && b.bottom > face.top && b.left < face.right,
      ).length,
      hint: panel.querySelector('.market-hint')?.checkVisibility() ?? false,
      remark: panel.querySelector('.feedback.gentle')?.checkVisibility() ?? false,
    };
  };
  const asked = look();
  press('.kit-clock-setter__done');
  for (let n = 0; n < 3; n++) press('.market-hint-button');
  press('.kit-clock-setter__done');
  return { asked, full: look() };
}

for (const lang of ['vi', 'en'])
  test(`setting a clock fits an iPad with hints and a remark open (${lang})`, async ({ page }) => {
    await openLevel(page, 'market', lang);
    for (const [width, height] of FRAMES)
      for (const tier of [1, 2, 3])
        await test.step(`${width}x${height} tier ${tier}`, async () => {
          await page.setViewportSize({ width, height });
          const { asked, full } = await page.evaluate(setTheClockInPage, tier);
          expect(asked.face, 'a face large enough to turn its hands').toBeGreaterThanOrEqual(150);
          for (const at of [asked, full]) {
            expect(at.scroll).toBeLessThanOrEqual(1);
            expect(at).toMatchObject({ round: true, lowButtons: 0, buttonsOnFace: 0 });
          }
          expect(full).toMatchObject({ face: asked.face, hint: true, remark: true });
        });
  });
