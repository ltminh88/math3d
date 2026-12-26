// A sentence ending in a lone mark ("... thay cho dấu ?") must not drop
// the mark to a line of its own: the last two words travel together, at
// every phone frame, on the real step card.
import { test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 180_000 });

const FRAMES = [
  { width: 360, height: 640 },
  { width: 375, height: 553 },
  { width: 667, height: 331 },
  { width: 740, height: 360 },
] as const;

const SKILLS = [
  'expr-order',
  'expr-brackets',
  'unknown-mul-div',
  'num-sequence-1000',
  'num-sequence-10000',
  'add-sub-1000-chain',
] as const;

test('the last two words before a lone mark stay on one line', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => window.__game !== undefined);
  let seen = 0;
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const result = await page.evaluate(
      (skills) => {
        const broken: string[] = [];
        let found = 0;
        for (const skill of skills)
          for (let seed = 1; seed <= 60; seed++) {
            try {
              window.__game?.mountStepCard(skill, seed, 3);
            } catch {
              continue;
            }
            const card = document.querySelector('.kit-step-card');
            if (!card) continue;
            for (const el of card.querySelectorAll(
              '.kit-step-card__story, .kit-step__prompt, .kit-step__statement',
            )) {
              const text = el.textContent ?? '';
              if (!/(dấu \?| □)[.,!;]?$/.test(text.trim())) continue;
              found += 1;
              const span = el.querySelector('.kit-expr--nowrap');
              if (!span) {
                broken.push(`${skill} seed ${seed} no nowrap span: "${text.trim()}"`);
                continue;
              }
              const range = document.createRange();
              range.selectNodeContents(span);
              const tops = new Set(
                [...range.getClientRects()]
                  .filter((r) => r.width > 0)
                  .map((r) => Math.round(r.top)),
              );
              if (tops.size > 1) broken.push(`${skill} seed ${seed} split: "${text.trim()}"`);
            }
          }
        return { found, broken };
      },
      [...SKILLS],
    );
    seen += result.found;
    expect(result.broken, `${frame.width}x${frame.height}`).toEqual([]);
  }
  expect(seen, 'sentences ending in a lone mark looked at').toBeGreaterThan(0);
});
