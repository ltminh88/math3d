// Every maths level's done card must fit the frame whole: card and the
// "Về cổng" button visible and tappable without scrolling, button at least
// 44 px tall, no text under 13 px, on the phone sizes the layout audit
// covers plus one iPad. Playing ten levels to their cards would take half
// an hour of CI, so each card is mounted with the exact DOM its celebration
// function builds (medal, title, stars, stage line, VLM line, rewards,
// first-clear bonus, back button) and the longest lines any level uses,
// inside the real entered level so its own CSS applies. Resizing the
// viewport re-lays the card out exactly as a fresh entry at that size would.
// Caveat: the mounted DOM is a copy, so if a celebration function's real
// markup changes this spec can stay green without noticing; the real card
// is cross-checked in forest-level.spec.ts.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const SIZES = [
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 375, height: 667 },
  { width: 390, height: 664 },
  { width: 360, height: 740 },
  { width: 412, height: 839 },
  { width: 834, height: 1194 },
] as const;

const LEVELS = [
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
] as const;

interface DoneMeasure {
  card: { top: number; bottom: number; left: number; right: number };
  button: { top: number; bottom: number; height: number };
  scroll: number;
  minFont: number;
  innerWidth: number;
  innerHeight: number;
}

async function measure(page: Page, cardSel: string): Promise<DoneMeasure> {
  return page.evaluate((sel) => {
    const card = document.querySelector(sel) as HTMLElement;
    const button = card.querySelector('button.primary') as HTMLElement;
    const r = card.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    let minFont = Number.POSITIVE_INFINITY;
    for (const el of card.querySelectorAll('h2, p, button')) {
      if ((el.textContent ?? '').trim() && !(el as HTMLElement).hidden)
        minFont = Math.min(minFont, Number.parseFloat(getComputedStyle(el).fontSize));
    }
    return {
      card: { top: r.top, bottom: r.bottom, left: r.left, right: r.right },
      button: { top: b.top, bottom: b.bottom, height: b.height },
      scroll: card.scrollHeight - card.clientHeight,
      minFont,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
    };
  }, cardSel);
}

function check(violations: string[], level: string, size: (typeof SIZES)[number], m: DoneMeasure) {
  const label = `${level} ${size.width}x${size.height}`;
  if (m.card.top < -1) violations.push(`${label} card top ${m.card.top.toFixed(1)} < 0`);
  if (m.card.left < -1) violations.push(`${label} card left ${m.card.left.toFixed(1)} < 0`);
  if (m.card.bottom > m.innerHeight + 1)
    violations.push(
      `${label} card bottom ${m.card.bottom.toFixed(1)} > ${m.innerHeight} (overflow ${(m.card.bottom - m.innerHeight).toFixed(1)}px)`,
    );
  if (m.card.right > m.innerWidth + 1)
    violations.push(`${label} card right ${m.card.right.toFixed(1)} > ${m.innerWidth}`);
  if (m.button.top < -1 || m.button.bottom > m.innerHeight + 1)
    violations.push(
      `${label} back button ${m.button.top.toFixed(1)}..${m.button.bottom.toFixed(1)} outside ${m.innerHeight}`,
    );
  if (m.scroll > 1) violations.push(`${label} card scrolls ${m.scroll}px, button needs a scroll`);
  if (m.button.height < 44)
    violations.push(`${label} button height ${m.button.height.toFixed(1)} < 44`);
  if (m.minFont < 13) violations.push(`${label} min font ${m.minFont}px < 13px`);
}

async function enter(page: Page, level: string): Promise<void> {
  const outcome = await page.evaluate((id) => window.__game?.enterLevel(id), level);
  expect(outcome, `enter ${level}`).toBe('entered');
  await expect(page.locator('.level-layer')).toBeVisible();
  await page.waitForTimeout(400);
}

async function leave(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => (document.querySelector('.level-leave') as HTMLElement)?.click());
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

test('maths done cards fit whole, back button visible, on phones and iPad', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);

  const violations: string[] = [];
  for (const level of LEVELS) {
    await enter(page, level);
    await page.evaluate((id) => {
      const layer = document.querySelector('.level-layer') as HTMLElement;
      const card = document.createElement('section');
      card.className = `${id}-done glass`;
      card.innerHTML = `<div class="completion-medal" aria-hidden="true">★</div>
        <h2>Bạn đã giải hết câu đố trong hang!</h2><p class="${id}-stars">★★★</p>
        <p class="${id}-stage-line">Chặng 6/6 · 3 sao</p>
        <p class="${id}-done__line"><strong>VLM:</strong> <span>Hoa nở thành hàng, cân thăng bằng, hạt giống nảy mầm. Bác làm vườn cảm ơn bạn!</span></p>
        <p class="completion-rewards">+120 XP · +40 xu</p>
        <p class="completion-rewards ${id}-bonus">Thưởng lần đầu hoàn thành: +50 XP · +10 xu</p>
        <button type="button" class="primary ${id}-back">Về cổng</button>`;
      layer.append(card);
    }, level);
    await page.waitForTimeout(700);
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await page.waitForTimeout(150);
      check(violations, level, size, await measure(page, `.${level}-done`));
    }
    await leave(page);
  }

  // Field celebrates inside its round panel instead of a separate card.
  await enter(page, 'field');
  await page.evaluate(() => {
    const panel = document.querySelector('.field-panel') as HTMLElement;
    panel.classList.add('field-panel--done');
    const set = (sel: string, text: string) => {
      const el = panel.querySelector(sel) as HTMLElement;
      if (el) el.textContent = text;
    };
    set('.field-eyebrow', 'CÁNH ĐỒNG');
    set('.field-prompt', 'Cánh đồng đã xong rồi!');
    set('.field-tip', '+120 XP · +40 xu');
    const tools = panel.querySelector('.field-tools') as HTMLElement;
    if (tools) tools.hidden = true;
    const body = panel.querySelector('.field-body') as HTMLElement;
    body.innerHTML =
      '<p class="field-stars">★★★</p><p class="field-tip">Chặng 6/6 · 3 sao</p>' +
      '<p class="field-tip field-bonus">Thưởng lần đầu hoàn thành: +50 XP · +10 xu</p>';
    const next = panel.querySelector('.field-next') as HTMLButtonElement;
    next.hidden = false;
    next.textContent = 'Về cổng';
  });
  await page.waitForTimeout(700);
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.waitForTimeout(150);
    check(violations, 'field', size, await measure(page, '.field-panel--done'));
  }
  await leave(page);

  expect(violations, violations.join('\n')).toEqual([]);
  expect(errors).toEqual([]);
});
