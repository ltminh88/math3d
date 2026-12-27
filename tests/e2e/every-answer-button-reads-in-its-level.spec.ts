// The workshop gave every button of its question card dark words, also the green one that sends the
// answer: "Xong" could hardly be read (1.8 : 1) until all was chosen, and paled once it was ready.
// Every button of every kind of question is measured in its own level, resting and ready.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'colours only, one browser is enough');
});

/** Every look a button of this level has, with the question where it was seen first. */
function looks(page: Page, level: string) {
  return page.evaluate((name) => {
    const sweep = window.__levelSweep;
    const panel = document.querySelector(`.${name}-panel`);
    if (sweep?.level !== name || !panel) throw new Error(`the ${name} cannot be asked`);
    const numbers = (colour: string) => (colour.match(/[\d.]+/g) ?? []).map(Number);
    const light = (colour: string) => {
      const [r = 0, g = 0, b = 0] = numbers(colour).map((value) => {
        const s = value / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const seen: Record<string, { ratio: number; ground: string }> = {};
    const look = (button: HTMLButtonElement, at: string) => {
      const { color, backgroundColor, opacity } = getComputedStyle(button);
      const [low = 0, high = 0] = [light(color), light(backgroundColor)].sort((a, b) => a - b);
      const solid = Number(opacity) === 1 && (numbers(backgroundColor)[3] ?? 1) === 1;
      const kind = button.className.replace(/kit-button /, '');
      seen[`${kind}${button.disabled ? ', resting' : ''} (${at})`] ??= {
        ratio: solid ? (high + 0.05) / (low + 0.05) : 0,
        ground: backgroundColor,
      };
    };
    const kinds = new Set<string>();
    for (const skill of sweep.skills)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 6; seed++) {
          const [step] = sweep.present(skill, seed, tier);
          if (!step || kinds.has(step.kind)) continue;
          kinds.add(step.kind);
          for (const button of panel.querySelectorAll<HTMLButtonElement>('.kit-step-card button')) {
            if (!button.checkVisibility()) continue;
            // Colours fade over 0.15 s; both ends are read in one go.
            button.style.transition = 'none';
            look(button, step.kind);
            if (!button.disabled) continue;
            button.disabled = false;
            look(button, step.kind);
          }
        }
    return { seen, kinds: [...kinds] };
  }, level);
}

test('every answer button of the maths levels reads, resting and ready', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (completedLevels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels }),
    ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS],
  );
  const asked = new Set<string>();
  const faults: string[] = [];
  for (const level of STEP_CARD_LEVELS) {
    expect(await page.evaluate((id) => window.__game?.enterLevel(id as never), level)).toBe(
      'entered',
    );
    await expect(page.locator(`.${level}-panel button`).first()).toBeVisible();
    const { seen, kinds } = await looks(page, level);
    for (const kind of kinds) asked.add(kind);
    for (const [name, { ratio, ground }] of Object.entries(seen)) {
      if (ratio < 4.5) faults.push(`${level} ${name}: ${ratio.toFixed(1)} : 1`);
      const resting = seen[name.replace(' (', ', resting (')];
      if (resting && resting.ground === ground) faults.push(`${level} ${name}: never looks ready`);
    }
    await page.locator('.level-leave').tap();
    await expect(page.locator('.level-layer')).toHaveCount(0);
  }
  expect([...asked].sort()).toEqual(
    expect.arrayContaining(['choice', 'multi', 'number', 'order', 'set-clock', 'verdict']),
  );
  expect(faults, faults.join('\n')).toEqual([]);
});
