// The installed app is always held sideways on a phone. The left column (player card, quest card,
// practice buttons) used to lie on the joystick there, so a child who wanted to walk opened a
// lesson instead: 9 to 12 of 96 points on the stick reached it. Every part of the walking world's
// screen must keep its own place, inside the screen and beside a notch, with the quest card folded
// or open, at a gate (its entry button shown), in both languages. The two practice buttons stay
// within reach while the quest card is open.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'phones held sideways, a touch screen');
});

/** `side`: the strip a notch reserves on both sides. 325 and 331 px: Safari's bars are showing. */
const FRAMES = [
  { width: 640, height: 360, side: 0 },
  { width: 667, height: 331, side: 0 },
  { width: 667, height: 375, side: 0 },
  { width: 740, height: 360, side: 0 },
  { width: 812, height: 325, side: 50 },
  { width: 844, height: 390, side: 47 },
  { width: 932, height: 430, side: 59 },
] as const;

/** Every level done: the longest quest card, all gates open. */
const ALL_DONE = [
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

/** What is wrong on the screen at rest; empty when all is well. */
async function faults(page: Page, side: number): Promise<string[]> {
  return page.evaluate(async (edge) => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const out: string[] = [];
    const parts: { name: string; r: DOMRect }[] = [];
    for (const name of [
      '.brand',
      '.player-card',
      '.area-label',
      '.top-right',
      '#minimap',
      '#quest-card',
      '#open-daily',
      '#open-lesson',
      '#joystick',
      '#interact',
      '#jump',
      '.toolbar',
    ]) {
      const el = document.querySelector<HTMLElement>(name);
      if (!el?.checkVisibility({ visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      parts.push({ name, r });
      if (r.left < edge || r.right > innerWidth - edge || r.top < 0 || r.bottom > innerHeight) {
        out.push(
          `${name} leaves the screen or lies under the notch: ${Math.round(r.left)}–${Math.round(r.right)} × ${Math.round(r.top)}–${Math.round(r.bottom)}`,
        );
      }
    }
    for (const [i, a] of parts.entries()) {
      for (const b of parts.slice(i + 1)) {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 0.5 && h > 0.5)
          out.push(`${a.name} and ${b.name} overlap ${Math.round(w)}×${Math.round(h)}`);
      }
    }
    // A finger anywhere on the stick moves the child.
    const stick = document.querySelector('#joystick') as HTMLElement;
    const s = stick.getBoundingClientRect();
    const taken = new Set<string>();
    for (const share of [0, 0.35, 0.7, 0.95]) {
      for (let turn = 0; turn < 24; turn += 1) {
        const angle = (turn / 24) * 2 * Math.PI;
        const hit = document.elementFromPoint(
          s.x + s.width / 2 + ((share * s.width) / 2) * Math.cos(angle),
          s.y + s.height / 2 + ((share * s.height) / 2) * Math.sin(angle),
        );
        if (!hit || !stick.contains(hit)) taken.add(hit?.closest('[id]')?.id ?? 'nothing');
      }
    }
    if (taken.size > 0) out.push(`a finger on the stick presses ${[...taken].join(', ')}`);
    for (const button of document.querySelectorAll<HTMLElement>('#hud button, .topbar button')) {
      if (button.closest('.world-label')) continue;
      if (!button.checkVisibility({ visibilityProperty: true })) continue;
      const r = button.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5)
        out.push(`#${button.id} is only ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    return out;
  }, side);
}

/** Words of the open quest card that its own box cuts off. */
const cutWords = (page: Page) =>
  page.evaluate(() => {
    const card = document.querySelector('#quest-card') as HTMLElement;
    const box = card.getBoundingClientRect();
    const out: string[] = [];
    if (card.scrollHeight > card.clientHeight + 1)
      out.push(`the card scrolls by ${card.scrollHeight - card.clientHeight} px`);
    for (const el of card.querySelectorAll<HTMLElement>(
      '.eyebrow, h2, .quest-chapter, .quest-stage, .quest-steps > span, #quest-progress, #sticker-book-button',
    )) {
      if (!el.checkVisibility() || !el.textContent?.trim()) continue;
      const r = el.getBoundingClientRect();
      if (el.scrollWidth > el.clientWidth + 1 || r.right > box.right || r.bottom > box.bottom)
        out.push(`"${el.textContent.trim()}" is cut`);
    }
    return out;
  });

async function look(page: Page, side: number, state: string): Promise<string[]> {
  await page.evaluate(() => window.__game?.settleCamera());
  const found: string[] = [];
  const card = page.locator('#quest-card');
  await expect(card).toHaveClass(/collapsed/);
  for (const fault of await faults(page, side)) found.push(`${state}, folded: ${fault}`);
  await page.locator('#quest-toggle').tap();
  await expect(card).not.toHaveClass(/collapsed/);
  for (const button of ['#open-daily', '#open-lesson'])
    if (!(await page.locator(button).isVisible())) found.push(`${state}, open: ${button} is gone`);
  for (const fault of [...(await faults(page, side)), ...(await cutWords(page))])
    found.push(`${state}, open: ${fault}`);
  return found;
}

for (const lang of ['vi', 'en'] as const)
  for (const { side, ...size } of FRAMES) {
    const at = `${size.width}x${size.height} (${lang})`;
    test(`${at}: every button of the walking world has a place of its own`, async ({ page }) => {
      await page.setViewportSize(size);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: side, right: side, bottom: side > 0 ? 21 : 0 },
      });
      await page.addInitScript((language) => {
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
      }, lang);
      await startPlaying(page);
      const found = await look(page, side, 'first quest');
      await page.locator('#quest-toggle').tap();
      await page.evaluate(
        (levels) =>
          window.__game?.seedProgress({ bridgeComplete: true, completedLevels: levels as never }),
        ALL_DONE,
      );
      await page.evaluate(() => window.__game?.teleportToGate('city'));
      const entry = page.locator('#interact');
      await expect(entry).toBeVisible();
      // It rises into its place first, from a little lower: over the toolbar.
      await expect.poll(() => entry.evaluate((el) => el.getAnimations().length)).toBe(0);
      found.push(...(await look(page, side, 'all done')));
      expect(found, at).toEqual([]);
    });
  }
