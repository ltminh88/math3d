// Every English form the daily practice box can deal, on low phones:
// asking, wrong with the hint open, and done. The question, the listen
// button, the answers and the check button stand whole in the frame
// without scrolling, words at least 13 px, buttons at least 44 px, no
// word broken in the middle, nothing under a notch. One skill is seeded
// per form, so the day plans exactly that item; the profile id is
// searched so the draw deals the wanted kind.
import { type CDPSession, type Page, test } from '@playwright/test';
import { dayNumber } from '../../src/learning/daily-intervals';
import { dailySeed } from '../../src/learning/daily-planner';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { drawDailyEnglishItem } from '../../src/ui/english/english-daily-item-draw';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { pinProfileUuid } from './pin-profile-uuid';
import { dragTraceLetter } from './trace-letter-drag';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES = [
  { width: 667, height: 331, side: 50 },
  { width: 740, height: 360, side: 50 },
  { width: 844, height: 340, side: 50 },
  { width: 812, height: 325, side: 50 },
  { width: 360, height: 640, side: 0 },
  { width: 375, height: 553, side: 0 },
  { width: 390, height: 664, side: 0 },
] as const;
const HOME = { width: 844, height: 390 };
const DAY = new Date(2026, 11, 22, 8, 0, 0);
const BOX = 5;

const FORMS = [
  { kind: 'letter-pick', skill: 'en-letters-a-d' },
  { kind: 'listen-pick-picture', skill: 'en-topic-animals' },
  { kind: 'match-pairs', skill: 'en-topic-animals' },
  { kind: 'order-words', skill: 'en-pattern-this-is' },
  { kind: 'fill-pattern', skill: 'en-pattern-this-is' },
  { kind: 'trace-letter', skill: 'en-trace-lower' },
  { kind: 'same-initial-sound', skill: 'en-initial-sound-match' },
  { kind: 'listen-choose-sentence', skill: 'en-listen-sentence' },
  { kind: 'read-and-answer', skill: 'en-look-read-answer' },
] as const;

function profileFor(skill: string, kind: string): string {
  const today = dayNumber(DAY.getTime());
  for (let n = 1; n < 20_000; n++) {
    const uuid = `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
    const seed = dailySeed(today, uuid);
    const { item } = drawDailyEnglishItem(skill as never, BOX, mulberry32(seed ^ 0x9e3779b9), []);
    if (item.kind === kind) return uuid;
  }
  throw new Error(`no profile deals ${kind} for ${skill}`);
}

async function checkFrames(
  page: Page,
  cdp: CDPSession,
  kind: string,
  state: string,
  failures: string[],
): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: frame.side, right: frame.side, bottom: frame.side ? 21 : 0 },
    });
    const m = await page.evaluate(async (side: number) => {
      await document.fonts.ready;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const content = document.getElementById('dialog-content') as HTMLElement;
      const steps = content.querySelector('.daily-steps') as HTMLElement | null;
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && el.checkVisibility();
      };
      const buttons = [...content.querySelectorAll('button')].filter(visible);
      const small = buttons
        .filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width < 44 || r.height < 44;
        })
        .map(
          (b) =>
            `${b.className} ${Math.round(b.getBoundingClientRect().width)}x${Math.round(b.getBoundingClientRect().height)}`,
        );
      const tiny = [...content.querySelectorAll('p, span, button, div')]
        .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim()))
        .filter(visible)
        .filter((el) => Number.parseFloat(getComputedStyle(el).fontSize) < 13)
        .map((el) => `${el.className}: ${getComputedStyle(el).fontSize}`);
      const outside = [
        ...content.querySelectorAll('button, .english-gloss, .feedback, .daily-hint'),
      ]
        .filter(visible)
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.left < side - 1 ||
            r.right > innerWidth - side + 1 ||
            r.top < -1 ||
            r.bottom > innerHeight - (side ? 21 : 0) + 1
          );
        })
        .map((el) => el.className);
      const inkOf = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()].filter((r) => r.width > 0);
      };
      const spilled = buttons
        .filter((b) => b.closest('.english-widget'))
        .filter((b) => (b.textContent ?? '').trim().length > 0)
        .filter((b) => {
          const box = b.getBoundingClientRect();
          return inkOf(b).some((r) => r.left < box.left + 1 || r.right > box.right - 1);
        })
        .map((b) => b.textContent?.trim());
      const broken: string[] = [];
      const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.nodeValue ?? '';
        if (!text.trim() || !(node.parentElement as HTMLElement).closest('.english-widget'))
          continue;
        for (const match of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const lines = new Set(
            [...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)),
          );
          if (lines.size > 1) broken.push(match[0]);
        }
      }
      const close = document.querySelector('#dialog > .dialog-close');
      const closeBox = close?.getBoundingClientRect();
      let underClose = 0;
      if (closeBox && steps) {
        const stepsBox = steps.getBoundingClientRect();
        for (const el of content.querySelectorAll(
          '.english-cue, .english-prompt, .english-question, .english-gloss',
        )) {
          for (const r of inkOf(el)) {
            if (r.left < closeBox.right - 1 && r.right > closeBox.left + 1)
              underClose = Math.max(
                underClose,
                Math.min(r.bottom, closeBox.bottom) - Math.max(r.top, stepsBox.top),
              );
          }
        }
      }
      return {
        broken,
        underClose,
        overflowY: content.scrollHeight - content.clientHeight,
        itemOverflowY: steps ? steps.scrollHeight - steps.clientHeight : 0,
        small,
        tiny,
        outside,
        spilled,
      };
    }, frame.side);
    const at = `${kind} ${state} ${frame.width}x${frame.height}`;
    if (m.overflowY > 1) failures.push(`${at}: dialog scrolls ${m.overflowY} px`);
    if (m.itemOverflowY > 1) failures.push(`${at}: item area scrolls ${m.itemOverflowY} px`);
    if (m.small.length) failures.push(`${at}: buttons under 44 px: ${m.small.join(', ')}`);
    if (m.tiny.length) failures.push(`${at}: text under 13 px: ${m.tiny.join(', ')}`);
    if (m.outside.length) failures.push(`${at}: outside the free screen: ${m.outside.join(', ')}`);
    if (m.spilled.length) failures.push(`${at}: words wider than button: ${m.spilled.join(', ')}`);
    if (m.broken.length) failures.push(`${at}: words broken in the middle: ${m.broken.join(', ')}`);
    if (m.underClose > 1) failures.push(`${at}: close button covers words by ${m.underClose} px`);
  }
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 0, right: 0, bottom: 0 },
  });
  await page.setViewportSize(HOME);
}

for (const form of FORMS) {
  test(`daily English ${form.kind} fits low phones in every state`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'frames are resized inside the test');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    const cdp = await page.context().newCDPSession(page);
    await page.addInitScript((startMs) => {
      Date.now = () => startMs;
    }, DAY.getTime());
    await pinProfileUuid(page, profileFor(form.skill, form.kind));
    await page.setViewportSize(HOME);
    await page.goto('/');
    await waitForStoreBoot(page, { timeout: 120_000 });
    await page.waitForFunction(() => '__game' in window);
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
    await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
    await page.evaluate(
      (skill) => window.__game?.seedFactStats({ [`sk:${skill}`]: { box: 5 } }),
      form.skill,
    );
    await page.locator('#open-daily').tap();
    await expect(page.locator('#dialog')).toHaveAttribute('open', '');
    await waitDialogSettled(page);
    await expect(page.locator(`.english-widget[data-kind="${form.kind}"]`)).toBeVisible();
    const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
    if (!expected || expected.kind !== form.kind)
      throw new Error(`expected ${form.kind}, got ${expected?.kind}`);

    const failures: string[] = [];
    await checkFrames(page, cdp, form.kind, 'asking', failures);

    const tapChoice = async (index: number) => {
      await page.locator(`.english-choice-grid [data-choice-index="${index}"]`).tap();
    };
    if ('index' in expected && typeof expected.index === 'number') {
      await tapChoice(expected.index === 0 ? 1 : 0);
    } else if (expected.kind === 'match-pairs') {
      const cols = page.locator('.english-pair-column');
      await cols.nth(0).getByRole('button', { name: expected.pairs[0]!.word, exact: true }).tap();
      await cols.nth(1).getByRole('button', { name: expected.pairs[1]!.word, exact: true }).tap();
    } else if (expected.kind === 'order-words') {
      for (const word of [...expected.words].reverse())
        await page.getByRole('button', { name: word, exact: true }).first().tap();
      await page.locator('.english-check').tap();
    } else if (expected.kind === 'same-initial-sound') {
      const wrong = page.locator('.english-choice-grid [data-choice-index]').first();
      await wrong.tap();
      const check = page.locator('.english-check');
      if (await check.isVisible().catch(() => false)) await check.tap();
    }
    const hint = page.locator('.daily-hint');
    if (await hint.isVisible().catch(() => false)) {
      await hint.tap();
      if (await hint.isVisible().catch(() => false)) await hint.tap().catch(() => {});
    }
    await page.waitForTimeout(500);
    await checkFrames(page, cdp, form.kind, 'wrong+hint', failures);

    if ('index' in expected && typeof expected.index === 'number') {
      await tapChoice(expected.index);
    } else if (expected.kind === 'match-pairs') {
      const cols = page.locator('.english-pair-column');
      for (const pair of expected.pairs) {
        const left = cols.nth(0).getByRole('button', { name: pair.word, exact: true });
        if (await left.isDisabled()) continue;
        await left.tap({ timeout: 10_000 });
        await page.waitForTimeout(300);
        await cols
          .nth(1)
          .getByRole('button', { name: pair.word, exact: true })
          .tap({ timeout: 10_000 });
        await page.waitForTimeout(300);
      }
    } else if (expected.kind === 'order-words') {
      await page.evaluate(() => {
        for (const tile of document.querySelectorAll<HTMLElement>('.english-slots .english-tile'))
          tile.click();
      });
      for (const word of expected.words)
        await page
          .locator('.english-bank')
          .getByRole('button', { name: word, exact: true })
          .first()
          .tap({ timeout: 10_000 });
      await page.locator('.english-check').tap();
    } else if (expected.kind === 'same-initial-sound') {
      await page.evaluate((words) => {
        for (const b of document.querySelectorAll<HTMLElement>(
          '.english-choice-grid [data-choice-index]',
        )) {
          const picked =
            b.classList.contains('selected') || b.getAttribute('aria-pressed') === 'true';
          const want = words.includes(b.getAttribute('aria-label') ?? '');
          if (picked !== want) b.click();
        }
      }, expected.words);
      await page.locator('.english-check').tap();
    } else if (expected.kind === 'trace-letter') {
      await dragTraceLetter(page);
    }
    await expect(page.locator('.daily-next')).toBeVisible({ timeout: 15_000 });
    await checkFrames(page, cdp, form.kind, 'done', failures);

    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
  });
}
