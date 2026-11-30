import { test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

// Distractor invariants hold in the real UI: 30 practice questions over all tables, each with
// 3 unique options that include the answer; answering correctly pays the original +10 XP.
test('30 practice questions: 3 unique options including the answer', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.locator('#play').click();
  await page.locator('#learn').click();
  await page.locator('#practice-all').click();
  const seen = new Set<string>();
  for (let i = 0; i < 30; i++) {
    // The shown form decides the answer (R188): direct/div-link ask the
    // product/quotient, find-factor asks the missing factor, div-link on a div
    // fact asks the dividend, count-on asks the next term, groups asks from a
    // short story instead of an equation.
    const { answer, label } = await page.locator('#dialog-content').evaluate((el) => {
      const text = (sel: string): string => el.querySelector(sel)?.textContent ?? '';
      const eq = text('.equation').trim();
      const label = eq || text('.quiz-word-story').trim();
      if (eq) {
        let m = eq.match(/^(\d+)\s*([×:])\s*(\d+)\s*=/);
        if (m) {
          const [a, b] = [Number(m[1]), Number(m[3])];
          return { answer: m[2] === '×' ? a * b : a / b, label };
        }
        m = eq.match(/^\?\s*×\s*(\d+)\s*=\s*(\d+)$/);
        if (m) return { answer: Number(m[2]) / Number(m[1]), label };
        m = eq.match(/^(\d+)\s*×\s*\?\s*=\s*(\d+)$/);
        if (m) return { answer: Number(m[2]) / Number(m[1]), label };
        m = eq.match(/^\?\s*:\s*(\d+)\s*=\s*(\d+)$/);
        if (m) return { answer: Number(m[1]) * Number(m[2]), label };
        m = eq.match(/^([\d, ]+),\s*\?$/);
        if (m) {
          const terms = (m[1] ?? '').split(',').map((s) => Number(s.trim()));
          const last = terms[terms.length - 1] ?? 0;
          // One shown term (count-on with b = 2): the step is the term itself.
          const step = terms.length > 1 ? (terms[1] ?? 0) - (terms[0] ?? 0) : (terms[0] ?? 0);
          return { answer: last + step, label };
        }
        throw new Error(`cannot parse equation: ${eq}`);
      }
      const story = text('.quiz-word-story');
      let m = story.match(/Có (\d+) nhóm, mỗi nhóm (\d+)/);
      if (m) return { answer: Number(m[1]) * Number(m[2]), label };
      m = story.match(/Có (\d+).*chia đều vào (\d+) nhóm/);
      if (m) return { answer: Number(m[1]) / Number(m[2]), label };
      throw new Error(`cannot parse groups story: ${story}`);
    });
    const values = await page
      .locator('.answer')
      .evaluateAll((buttons) => buttons.map((el) => Number((el as HTMLElement).dataset.value)));
    expect(values, label).toHaveLength(3);
    expect(new Set(values).size, label).toBe(3);
    expect(values, label).toContain(answer);
    seen.add(label);
    // dispatchEvent: no actionability wait (frames are slow behind the blurred dialog).
    await page.locator(`.answer[data-value="${answer}"]`).dispatchEvent('click');
    await expect(page.locator('#feedback')).toHaveClass(/success/);
    await page.locator('#next-question').dispatchEvent('click');
  }
  expect(seen.size).toBeGreaterThan(3);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#coins')).toHaveText('150');
});
