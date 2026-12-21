// The smallest words a child reads on the welcome card, the HUD and the shop
// heading sat at 9-11.5 px. They now sit at 13 px or more on phone, phone
// landscape and tablet frames alike, without the quest step names being cut,
// the folded quest card covering the practice buttons on a short landscape
// frame, the welcome card leaving that frame, or visible world labels
// covering each other at the village start.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

// The frames are phones and a tablet: touch chrome (no zoom group, joystick shown).
test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 412, height: 839 },
  { width: 360, height: 740 },
  { width: 740, height: 360 },
  { width: 1194, height: 834 },
] as const;

const WELCOME_TEXT = ['#welcome .chapter', '.brand-text', '.brand-text b'];
const HUD_TEXT = [
  '#quest-toggle .eyebrow',
  '#xp-text',
  '#quest-progress',
  '#quest-card .reward',
  '#quest-chapter',
  '#quest-stage',
  '#quest-steps > span',
  '.world-label small',
  '#area-sub',
  '.controls-hint kbd',
  '.minimap-key kbd',
];

async function smallText(page: Page, selectors: string[]): Promise<string[]> {
  return page.evaluate((sels) => {
    const problems: string[] = [];
    for (const sel of sels) {
      const els = [...document.querySelectorAll(sel)];
      if (els.length === 0) problems.push(`${sel}: missing`);
      for (const el of els) {
        const size = Number.parseFloat(getComputedStyle(el).fontSize);
        if (size < 13) {
          problems.push(`${sel} "${(el.textContent ?? '').trim().slice(0, 28)}": ${size}px`);
        }
      }
    }
    return problems;
  }, selectors);
}

async function frameProblems(page: Page, frame: (typeof FRAMES)[number]): Promise<string[]> {
  const at = `${frame.width}x${frame.height}`;
  const problems = (await smallText(page, HUD_TEXT)).map((p) => `${at} ${p}`);
  const layout = await page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const out: string[] = [];
    // Step names and the stage line must read whole, never cut by their cell.
    for (const el of document.querySelectorAll('#quest-steps > span, #quest-stage')) {
      const h = el as HTMLElement;
      if (h.scrollWidth > h.clientWidth + 1) {
        out.push(`"${(h.textContent ?? '').trim()}" cut: ${h.scrollWidth}>${h.clientWidth}`);
      }
    }
    // Visible world labels must not cover each other.
    const labels = [...document.querySelectorAll('.world-label')].filter((el) => {
      const h = el as HTMLElement;
      const r = h.getBoundingClientRect();
      return !h.hidden && r.width > 0 && r.height > 0 && getComputedStyle(h).opacity !== '0';
    });
    for (const [i, labelA] of labels.entries()) {
      for (const labelB of labels.slice(i + 1)) {
        const a = labelA.getBoundingClientRect();
        const b = labelB.getBoundingClientRect();
        // Only the part inside the frame can cover another label for the child;
        // far gates project above the frame at the village start.
        const w = Math.min(a.right, b.right, innerWidth) - Math.max(a.left, b.left, 0);
        const h = Math.min(a.bottom, b.bottom, innerHeight) - Math.max(a.top, b.top, 0);
        if (w > 2 && h > 2)
          out.push(`labels ${labelA.id} / ${labelB.id} overlap ${Math.round(w)}x${Math.round(h)}`);
      }
    }
    // On a tablet held sideways the taller quest card must not push the
    // practice buttons down over the joystick: its centre has to stay the
    // stick's, or the child presses a button instead of walking.
    if (innerWidth >= 701 && innerHeight >= 621) {
      const joy = document.querySelector('#joystick')?.getBoundingClientRect();
      const column = document.querySelector('.hud-left')?.getBoundingClientRect();
      if (joy && column && joy.height > 0 && column.bottom > joy.top + 1) {
        out.push(
          `HUD column bottom ${Math.round(column.bottom)} covers joystick top ${Math.round(joy.top)}`,
        );
      }
    }
    return out;
  });
  return [...problems, ...layout.map((p) => `${at} ${p}`)];
}

test('welcome, HUD and shop small text reads at 13 px or more', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'frames are resized inside the test');
  await page.setViewportSize(FRAMES[0]);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('.welcome')).toBeVisible();

  const problems: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const at = `${frame.width}x${frame.height}`;
    problems.push(...(await smallText(page, WELCOME_TEXT)).map((p) => `${at} ${p}`));
    if (frame.height === 360) {
      const welcome = await page.evaluate(async () => {
        const card = document.querySelector('.welcome') as HTMLElement;
        await Promise.all(card.getAnimations().map((a) => a.finished));
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const r = card.getBoundingClientRect();
        const buttons = [...document.querySelectorAll('.welcome .play-button')].map((b) =>
          b.getBoundingClientRect(),
        );
        return { top: r.top, bottom: r.bottom, buttons };
      });
      if (welcome.top < 0) problems.push(`${at} welcome card top ${Math.round(welcome.top)}`);
      if (welcome.bottom > frame.height + 1) {
        problems.push(`${at} welcome card bottom ${Math.round(welcome.bottom)}`);
      }
      for (const [i, b] of welcome.buttons.entries()) {
        if (b.height < 44) problems.push(`${at} play button ${i + 1} is ${Math.round(b.height)}px`);
      }
    }
  }

  await page.setViewportSize(FRAMES[0]);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.settleCamera());
  // Narrow frames start with the card folded; open it so every line is measured shown.
  if (((await page.locator('#quest-card').getAttribute('class')) ?? '').includes('collapsed')) {
    await page.locator('#quest-toggle').click();
  }
  await expect(page.locator('#quest-chapter')).toBeVisible();
  await page.waitForFunction(() => {
    const el = document.getElementById('milo-label');
    return el && el.style.transform !== '' && !el.hidden;
  });

  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await page.evaluate(() => window.__game?.settleCamera());
    problems.push(...(await frameProblems(page, frame)));
  }

  // Short landscape, folded: only the heading line stays, and both practice
  // buttons sit inside the frame with nothing over their centre.
  await page.setViewportSize({ width: 740, height: 360 });
  const card = page.locator('#quest-card');
  if (!((await card.getAttribute('class')) ?? '').includes('collapsed')) {
    await page.locator('#quest-toggle').click();
  }
  await expect(card).toHaveClass(/collapsed/);
  await expect(page.locator('#quest-title')).toBeHidden();
  await expect(page.locator('#quest-bottom, .quest-bottom')).toBeHidden();
  for (const id of ['open-daily', 'open-lesson']) {
    const m = await page.evaluate(async (buttonId) => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const button = document.getElementById(buttonId) as HTMLElement;
      const r = button.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return {
        inside:
          r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1,
        covered: !(hit === button || button.contains(hit)),
        hit: hit ? `${hit.tagName}#${hit.closest('[id]')?.id ?? ''}` : 'none',
        height: r.height,
        bottom: Math.round(r.bottom),
      };
    }, id);
    if (!m.inside) problems.push(`740x360 #${id} outside the frame (bottom ${m.bottom})`);
    if (m.covered) problems.push(`740x360 #${id} centre covered by ${m.hit}`);
    if (m.height < 44) problems.push(`740x360 #${id} is ${Math.round(m.height)}px tall`);
  }
  // Phone portrait, still folded: the progress line (the child's next step)
  // stays on the card, and the column ends where it did before the readable
  // text, so the practice buttons stay clear of the wider VLM label.
  await page.setViewportSize(FRAMES[0]);
  await expect(card).toHaveClass(/collapsed/);
  await expect(page.locator('#quest-progress')).toBeVisible();
  const columnBottom = await page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return Math.round(document.querySelector('.hud-left')?.getBoundingClientRect().bottom ?? 0);
  });
  if (columnBottom > 375) {
    problems.push(`412x839 folded HUD column bottom ${columnBottom} covers the VLM label`);
  }
  await page.locator('#quest-toggle').click();
  await expect(card).not.toHaveClass(/collapsed/);

  await page.setViewportSize(FRAMES[0]);
  await page.locator('#open-shop').click();
  await expect(page.locator('.shop-panel')).toBeVisible();
  await waitDialogSettled(page);
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const at = `${frame.width}x${frame.height}`;
    problems.push(
      ...(await smallText(page, ['.shop-panel .dialog-eyebrow'])).map((p) => `${at} ${p}`),
    );
  }

  expect(problems, 'small text or layout problems').toEqual([]);
});
