// Temporary: walk lesson 68 until money-pick-notes, then shot it.
import { test } from '@playwright/test';
import { expect, waitDialogSettled, waitForStoreBoot } from './legacy-live-save-fixtures';

test('pick-notes practice shots', async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' })));
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop', 'cave', 'market', 'numberfort'],
    }),
  );
  await page.locator('#open-lesson').click();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
  const row = page.locator('button.lesson-row[data-lesson="68"]');
  await row.evaluate((el) => {
    const topic = el.closest('details');
    if (topic) topic.open = true;
    (el as HTMLButtonElement).disabled = false;
  });
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await expect(page.locator('#dialog-content .daily-steps')).toBeVisible();
  for (let item = 0; item < 12; item++) {
    await waitDialogSettled(page);
    const skillId = await page.evaluate(() => {
      const h = (window as unknown as { __lesson?: { state(): { skillId?: string } } }).__lesson;
      return h?.state().skillId;
    });
    console.log('item', item, skillId);
    if (skillId === 'money-pick-notes') break;
    // Answer by trying choices / pad digits from the hook, then next.
    const steps = await page.evaluate(() => {
      const h = (window as unknown as { __lesson?: { steps(): unknown } }).__lesson;
      return h?.steps() as Array<{ kind: string; answer?: number; ids?: string[] }> | null;
    });
    if (!steps) break;
    for (const step of steps) {
      if (step.kind === 'choice') {
        const buttons = page.locator('#dialog-content .kit-choices button');
        const n = await buttons.count();
        for (let i = 0; i < n; i++) {
          await buttons.nth(i).click();
          await page.waitForTimeout(350);
          if (await page.locator('#dialog-content button', { hasText: /Tiếp/ }).count()) break;
        }
      } else if (step.kind === 'number') {
        for (const d of String(step.answer)) await page.keyboard.press(d);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(350);
      } else if (step.kind === 'multi') {
        for (const id of step.ids ?? [])
          await page.locator(`#dialog-content .kit-multi__option[data-choice="${id}"]`).click();
        await page.locator('#dialog-content .kit-multi__done').click();
        await page.waitForTimeout(350);
      }
    }
    const next = page.locator('#dialog-content button', { hasText: /Tiếp/ }).first();
    if (await next.count()) await next.click();
    await page.waitForTimeout(500);
  }
  console.log('multi count', await page.locator('#dialog-content .kit-multi--short').count());
  for (const [width, height] of [[393, 852], [740, 360], [1180, 820]] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
    const info = await page.evaluate(() => {
      const c = document.getElementById('dialog-content') as HTMLElement;
      const opts = [...c.querySelectorAll('.kit-multi__option')].map((e) => {
        const r = e.getBoundingClientRect();
        return `${e.textContent}:${Math.round(r.width)}x${Math.round(r.height)}@${Math.round(r.top)}`;
      });
      return `scroll ${c.scrollHeight - c.clientHeight} opts ${opts.join(' ')}`;
    });
    console.log(`practice ${width}x${height} ${info}`);
    await page.screenshot({ path: `/tmp/pick-notes-practice-${width}x${height}.jpg`, type: 'jpeg', quality: 75 });
  }
});
