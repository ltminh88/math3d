// A fact-family round on a phone held sideways, with every hint opened in turn: the sums, the
// feedback, the hint with its picture and the Next button all stay in sight, nothing scrolls.
// The later hints used to push the feedback and Next up to 65 px past the frame.
import { type Page, test } from '@playwright/test';
import { type FamilyRegion, openFamilyWithTen, typeAnswer } from './fact-family-round';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES: ReadonlyArray<readonly [number, number]> = [
  [667, 375],
  [740, 360],
  [812, 375],
  [844, 390],
  [915, 412],
];
const HINT_RUNGS = 4;

/** Parts of the round that a child cannot see whole, at every frame. */
async function problems(page: Page, region: FamilyRegion, state: string): Promise<string[]> {
  const found: string[] = [];
  for (const [width, height] of FRAMES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
    const here = await page.evaluate((r) => {
      const out: string[] = [];
      const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
      const over = panel.scrollHeight - panel.clientHeight;
      if (over > 1) out.push(`panel scrolls ${over}px`);
      const frame = panel.getBoundingClientRect();
      const parts = ['question', 'hint-button', 'next'].map((name) => `.${r}-${name}`);
      const boxes = [...parts, '.kit-pad', '.hint-area', '.feedback'].flatMap((name) => {
        const box = panel.querySelector(name)?.getBoundingClientRect();
        return box && box.width > 0 && box.height > 0 ? [{ name, box }] : [];
      });
      for (const { name, box } of boxes) {
        const below = Math.round(box.bottom - frame.bottom);
        const above = Math.round(frame.top - box.top);
        if (below > 1) out.push(`${name} ends ${below}px below the panel`);
        if (above > 1) out.push(`${name} starts ${above}px above the panel`);
      }
      for (const [i, one] of boxes.entries())
        for (const two of boxes.slice(i + 1)) {
          const across =
            Math.min(one.box.right, two.box.right) - Math.max(one.box.left, two.box.left);
          const down =
            Math.min(one.box.bottom, two.box.bottom) - Math.max(one.box.top, two.box.top);
          if (across > 1 && down > 1) out.push(`${one.name} covers ${two.name}`);
        }
      return out;
    }, region);
    found.push(...here.map((p) => `${region} ${state} ${width}x${height}: ${p}`));
  }
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(150);
  return found;
}

for (const region of ['tower', 'forest'] as const)
  test(`${region} keeps a fact family and all its hints in sight in phone landscape`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
    const answers = await openFamilyWithTen(page, region);
    const found: string[] = [];
    for (const [blank, answer] of answers.entries()) {
      // The first blank asks a product, the last a division: the tower's hints for those
      // two are its shortest and its longest.
      if (blank === 0 || blank === answers.length - 1) {
        await typeAnswer(page, region, answer + 1);
        for (let rung = 1; rung <= HINT_RUNGS; rung++) {
          await page.locator(`.${region}-hint-button`).click();
          await expect(page.locator(`.${region}-panel .hint-area`)).toBeVisible();
          found.push(...(await problems(page, region, `blank ${blank + 1} hint ${rung}`)));
        }
      }
      await typeAnswer(page, region, answer);
    }
    await expect(page.locator(`.${region}-next`)).toBeVisible();
    found.push(...(await problems(page, region, 'solved')));
    expect(found).toEqual([]);
  });
