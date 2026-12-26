// The two start screens on phones: the menu of the child who does maths and the English home of
// the child who does not. The logo and the three round buttons of the top bar lay on them: the
// greeting with the child's name could not be read, and once the English home was scrolled, a tap
// on "Luyện tập hôm nay" opened the settings or loaded the page again.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

/** Phones upright and sideways with Safari's bars and without, small tablets, iPads. */
const FRAMES = [
  [320, 568],
  [360, 640],
  [375, 553],
  [390, 664],
  [390, 844],
  [430, 740],
  [601, 1007],
  [640, 360],
  [667, 331],
  [667, 375],
  [740, 360],
  [812, 325],
  [844, 390],
  [932, 380],
  [744, 1058],
  [768, 950],
  [768, 1024],
  [1007, 561],
  [1133, 670],
] as const;

/** Tablets, where the English home reaches the bar once a few of its blocks are open. */
const TABLETS = [
  [744, 1058],
  [768, 1024],
  [834, 1194],
  [1007, 561],
  [1007, 601],
  [1024, 694],
  [1133, 637],
  [1133, 670],
  [1194, 834],
  [1366, 910],
] as const;

/** Every word and every button of the screen that the top bar covers, at some scroll positions. */
async function covered(page: Page, screen: string, positions = 5): Promise<string[]> {
  const shares = Array.from({ length: positions }, (_, i) => i / (positions - 1));
  return page.evaluate(
    async ({ selector, shares }) => {
      const root = document.querySelector(selector) as HTMLElement;
      const twoFrames = () =>
        new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const shown = (el: Element | null) => {
        if (!el) return false;
        const { width, height } = el.getBoundingClientRect();
        return getComputedStyle(el).visibility !== 'hidden' && width > 1 && height > 1;
      };
      await document.fonts.ready;
      await twoFrames();
      const bar = [
        ...document.querySelectorAll(
          '.topbar .brand-mark, .topbar .brand-text, .topbar .village-status, .topbar button',
        ),
      ]
        .filter(shown)
        .map((el) => ({ name: el.id || el.className, rect: el.getBoundingClientRect() }));
      const found = new Set<string>();
      if (!bar.some((part) => part.name === 'settings')) found.add('the settings button is gone');
      const room = root.scrollHeight - root.clientHeight;
      for (const share of room > 1 ? shares : [0]) {
        root.scrollTop = room * share;
        await twoFrames();
        const box = root.getBoundingClientRect();
        const inBox = (top: number, bottom: number) => top >= box.top && bottom <= box.bottom;
        const words = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let node = words.nextNode(); node; node = words.nextNode()) {
          const text = (node.textContent ?? '').trim();
          if (!text || !shown(node.parentElement)) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const line of range.getClientRects()) {
            if (!inBox(line.top, line.bottom)) continue;
            for (const { name, rect } of bar) {
              const across = Math.min(line.right, rect.right) - Math.max(line.left, rect.left);
              const down = Math.min(line.bottom, rect.bottom) - Math.max(line.top, rect.top);
              if (across > 1 && down > 3) found.add(`"${text.slice(0, 24)}" lies under ${name}`);
            }
          }
        }
        for (const button of root.querySelectorAll('button')) {
          if (!shown(button) || button.disabled) continue;
          const rect = button.getBoundingClientRect();
          const y = rect.top + rect.height / 2;
          if (!inBox(y, y)) continue;
          for (const x of [0.04, 0.5, 0.96].map((part) => rect.left + rect.width * part)) {
            const hit = document.elementFromPoint(x, y)?.closest('.topbar button, .topbar a');
            if (hit)
              found.add(
                `a tap on "${(button.textContent ?? '').trim().slice(0, 20)}" goes to ${hit.id || hit.className}`,
              );
          }
        }
      }
      root.scrollTop = 0;
      return [...found];
    },
    { selector: screen, shares },
  );
}

for (const [screen, name, title] of [
  ['#english-home', GRADE1_NAME, 'the English home'],
  ['#welcome', GRADE3_NAME, 'the start menu'],
] as const) {
  test(`no word and no button of ${title} lies under the top bar`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'sets its own frames');
    await openAs(page, name);
    await expect(page.locator(screen)).toBeVisible();
    const faults: string[] = [];
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      for (const fault of await covered(page, screen)) faults.push(`${width}x${height}: ${fault}`);
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });
}

test('with every block open the English home scrolls below the bar on a tablet', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own frames');
  await openAs(page, GRADE1_NAME);
  // The first block is done: the home opens with the second one, which has the longest words.
  await page.evaluate(() => window.__game?.seedStageProgress('island', Array(8).fill(2)));
  await expect(page.locator('#english-home .english-home-block.current')).toHaveCount(1);
  const heads = page.locator('#english-home .english-home-block-header');
  const folded = page.locator('#english-home .english-home-block-header[aria-expanded="false"]');
  const faults: string[] = [];
  const look = async (state: string, positions: number) => {
    for (const [width, height] of TABLETS) {
      await page.setViewportSize({ width, height });
      for (const fault of await covered(page, '#english-home', positions))
        faults.push(`${width}x${height} ${state}: ${fault}`);
    }
  };
  await look('at the start', 5);
  await heads.evaluateAll((all) => {
    for (const head of all as HTMLElement[])
      if (head.getAttribute('aria-expanded') === 'false') head.click();
  });
  await expect(folded).toHaveCount(0);
  await look('with every block open', 13);
  expect(faults, faults.slice(0, 20).join('\n')).toEqual([]);
});

test('beside a notch the English home and the buttons stand clear of it', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own frames');
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.setViewportSize({ width: 844, height: 390 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 47, right: 47, bottom: 21 },
  });
  expect(await covered(page, '#english-home')).toEqual([]);
  // The camera's strip is 47 px wide; its hole keeps some px off the edge towards the screen.
  const edges = await page.evaluate(() => {
    const words = [...document.querySelectorAll('#english-home button, #english-home h1')];
    const buttons = [...document.querySelectorAll('.topbar button')];
    const boxes = [...words, ...buttons]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0);
    return {
      left: Math.min(...boxes.map((r) => r.left)),
      right: innerWidth - Math.max(...boxes.map((r) => r.right)),
    };
  });
  expect(edges.left).toBeGreaterThanOrEqual(42);
  expect(edges.right).toBeGreaterThanOrEqual(42);
});
