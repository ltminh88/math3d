// An answer of the daily practice that earns coins sends up a small note, "+5 xu tiếng Anh". It rises
// from the button that leads on. It used to rise from the upper edge of the practice box instead,
// and was out of sight before it could be read.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openEnglishQuestion, openPracticeWithEnglish } from './practice-english-questions';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** Answers right at once, then stops the note at moments of its way up: the part of it in sight. */
function noteOnItsWay(page: Page): Promise<{ says: string; seen: number[] }> {
  return page.evaluate(async () => {
    const right = window.__game?.island.currentAnswer() as { index?: number } | null | undefined;
    const answer = `.english-choice-grid [data-choice-index="${right?.index}"]`;
    (document.querySelector(answer) as HTMLElement).click();
    const note = document.querySelector('#dialog .reward-pop') as HTMLElement;
    const box = document.getElementById('dialog-content') as HTMLElement;
    const flight = note.getAnimations()[0];
    flight?.pause();
    const seen: number[] = [];
    for (const moment of flight ? [300, 600, 900] : [0]) {
      if (flight) flight.currentTime = moment;
      const at = note.getBoundingClientRect();
      const room = box.getBoundingClientRect();
      const wide = Math.min(at.right, room.right) - Math.max(at.left, room.left);
      const high = Math.min(at.bottom, room.bottom) - Math.max(at.top, room.top);
      seen.push(Math.round((100 * Math.max(0, wide) * Math.max(0, high)) / at.width / at.height));
    }
    return { says: note.textContent as string, seen };
  });
}

for (const motion of ['no-preference', 'reduce'] as const)
  test(`the coins of an answer can be read, motion: ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await openPracticeWithEnglish(page);
    for (const [width, height] of [
      [1194, 834],
      [412, 839],
      [844, 390],
    ] as const) {
      await page.setViewportSize({ width, height });
      await openEnglishQuestion(page, { skillId: 'en-pattern-i-can', box: 1, seed: 7919 });
      const { says, seen } = await noteOnItsWay(page);
      expect(says).toMatch(/^\+\d xu tiếng Anh$/);
      expect(Math.min(...seen), `${width}x${height}: ${seen} % in sight`).toBe(100);
    }
  });
