// "Set out 3 567 −" over "2 381 again" reads as two numbers, and "6 xăng-ti-" over "mét" as metres.
// Wherever a level writes a sentence, a sum, a number with its unit and a unit written with hyphens
// stand on one line as long as the line has room for them. On a narrow column they used to break
// in the remarks, the hints and the stories. Every question is looked at in every state.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type SweepMeasure, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

type Frame = [width: number, height: number];
const PHONE: Frame = [375, 667];
const SIDEWAYS: Frame = [667, 375];
const IPAD: Frame = [834, 1194];

/** Where the narrow line is: each level breaks its sentences on other screens. */
const NARROW: Record<string, Frame[]> = {
  cave: [PHONE, IPAD],
  garden: [PHONE],
  numberfort: [SIDEWAYS],
  valley: [PHONE],
  workshop: [PHONE, SIDEWAYS, IPAD],
  city: [PHONE, SIDEWAYS, IPAD],
  tower: [SIDEWAYS],
};

/** Serialized into the page, so it stands on its own. The broken pieces are in `sample`. */
function brokenPiecesInPage(level: string): SweepMeasure {
  const NUMBER = '[\\d?][\\d?,\\u202F]*';
  const UNIT = '(?:cm²|dm²|m²|mm|cm|dm|km|kg|ml|m|g|l|°C)(?!\\p{L})';
  const TERM = `\\(?${NUMBER}(?: ${UNIT})?\\)?`;
  const PIECE = new RegExp(
    `${TERM}(?: [+−×:÷<>=] ${TERM})+|${NUMBER} ${UNIT}|\\p{L}+(?:-\\p{L}+)+`,
    'gu',
  );
  const challenge = document.querySelector('.reasoning-round');
  const panel = challenge ?? document.querySelector(`.${level}-panel`);
  const broken: string[] = [];
  let looked = 0;
  for (const line of panel?.querySelectorAll<HTMLElement>(
    '.feedback, .hint-area, .question-intro, [class*="-story"], [class*="__story"], [class*="__prompt"]',
  ) ?? []) {
    if (!line.checkVisibility()) continue;
    const letters: DOMRect[] = [];
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      for (let at = 0; at < (node.nodeValue ?? '').length; at++) {
        const letter = document.createRange();
        letter.setStart(node, at);
        letter.setEnd(node, at + 1);
        letters.push(letter.getBoundingClientRect());
      }
    }
    // On phones the question of a step runs on in the line of its row: an inline element has no
    // width of its own, so the room is that of the box around it.
    let box: HTMLElement = line;
    while (getComputedStyle(box).display === 'inline') box = box.parentElement as HTMLElement;
    const style = getComputedStyle(box);
    const room =
      box.clientWidth -
      Number.parseFloat(style.paddingLeft) -
      Number.parseFloat(style.paddingRight);
    for (const { 0: piece, index } of (line.textContent ?? '').matchAll(PIECE)) {
      const drawn = letters.slice(index, index + piece.length).filter((r) => r.width > 0);
      const wide = drawn.reduce((sum, r) => sum + r.width, 0);
      if (wide > room - 4) continue;
      looked += 1;
      const tops = drawn.map((r) => r.top + r.height / 2);
      if (Math.max(...tops) - Math.min(...tops) > 9) broken.push(piece);
    }
  }
  return {
    scrollY: 0,
    scrollX: 0,
    smallButtons: 0,
    smallText: 0,
    minText: 0,
    clipped: 0,
    covered: 0,
    hintInSight: null,
    nextInSight: null,
    sample: broken.join(' | '),
    pic: looked,
    picText: 0,
    flatPictures: 0,
    overlaps: 0,
    brokenAnswers: 0,
    escapedPictureParts: 0,
  };
}

const at = ({ label, state, sample }: { label: string; state: string; sample: string }) =>
  `${label} ${state}: ${sample}`;

for (const lang of ['vi', 'en'])
  for (const level of ['cave', 'garden', 'numberfort', 'valley', 'workshop'])
    test(`${level}, ${lang}: no sum and no unit breaks over two lines`, async ({ page }) => {
      await openLevel(page, level, lang);
      const broken: string[] = [];
      let looked = 0;
      for (const [width, height] of NARROW[level] ?? []) {
        await page.setViewportSize({ width, height });
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: brokenPiecesInPage.toString(),
        });
        looked += states.reduce((sum, { pic }) => sum + pic, 0);
        broken.push(
          ...states.filter(({ sample }) => sample).map((s) => `${width}x${height} ${at(s)}`),
        );
      }
      expect(looked, 'sums and units looked at').toBeGreaterThan(20);
      expect([...new Set(broken)]).toEqual([]);
    });

const enter = async (page: Page, level: string) => {
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
};
const leave = async (page: Page) => {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
};

// Six stages take a while to walk, so every screen has a test of its own.
for (const level of ['city', 'tower'])
  for (const frame of NARROW[level] ?? [])
    test(`${level}, ${frame.join('x')}: no sum and no unit breaks over two lines`, async ({
      page,
    }) => {
      await openLevel(page, level, 'vi');
      await leave(page);
      const states = await walkPlainLevel(
        page,
        level,
        [frame],
        enter,
        leave,
        brokenPiecesInPage.toString(),
      );
      expect(states.reduce((sum, { pic }) => sum + pic, 0)).toBeGreaterThan(20);
      expect([...new Set(states.filter(({ sample }) => sample).map(at))]).toEqual([]);
    });
