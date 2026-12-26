// The "Xong" button before it can be pressed: its words must still read
// (contrast at least 4.5:1) in a level and in the practice dialog, while
// still looking unpressable next to the enabled button. The page's own
// buttons outside those places keep their colour.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

interface Colours {
  ratio: number;
  bg: string;
}

/** Runs in the page: the contrast of a button's words against its ground. */
function coloursInPage(el: HTMLElement): Colours {
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = (value: string) => (value.match(/[\d.]+/g) ?? []).map(Number);
  const style = getComputedStyle(el);
  const opacity = Number.parseFloat(style.opacity);
  // The button sits on a pale panel; fade both colours towards it.
  const fade = (rgb: number[]) => rgb.map((v) => v * opacity + 248 * (1 - opacity));
  const [hi, lo] = [style.color, style.backgroundColor]
    .map((colour) => luminance(fade(parse(colour))))
    .sort((a, b) => b - a) as [number, number];
  return { ratio: (hi + 0.05) / (lo + 0.05), bg: style.backgroundColor };
}

const giveColours = (page: Page) => page.evaluate(`window.coloursOf = ${coloursInPage.toString()}`);

test('disabled done button reads at 4.5:1 in levels and the dialog', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await giveColours(page);
  const rows = await page.evaluate(() => {
    const { coloursOf } = window as unknown as { coloursOf: (el: HTMLElement) => Colours };
    const make = (host: HTMLElement, className: string, disabled: boolean) => {
      const button = document.createElement('button');
      button.className = className;
      button.textContent = 'Xong';
      button.disabled = disabled;
      host.append(button);
      return button;
    };
    const out: Record<string, Colours> = {};
    const levelHost = document.createElement('div');
    levelHost.className = 'level-layer';
    document.body.append(levelHost);
    for (const [name, host] of [
      ['level', levelHost],
      ['dialog', document.getElementById('dialog-content')],
      ['page', document.body],
    ] as const) {
      if (!host) continue;
      out[`${name} done disabled`] = coloursOf(make(host as HTMLElement, 'kit-button', true));
      out[`${name} done enabled`] = coloursOf(make(host as HTMLElement, 'kit-button', false));
      out[`${name} pad ok disabled`] = coloursOf(
        make(host as HTMLElement, 'kit-pad__key kit-pad__key--ok', true),
      );
    }
    return out;
  });
  for (const place of ['level', 'dialog']) {
    expect(rows[`${place} done disabled`]?.ratio, `${place} done disabled`).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      rows[`${place} pad ok disabled`]?.ratio,
      `${place} pad ok disabled`,
    ).toBeGreaterThanOrEqual(4.5);
    // Still visibly unpressable: a different, paler ground than enabled.
    expect(rows[`${place} done disabled`]?.bg).not.toBe(rows[`${place} done enabled`]?.bg);
  }
  // The page's own button is untouched.
  expect(rows['page done disabled']?.bg).toBe('rgb(140, 167, 159)');
});

// A level's own sheet has the last word on its buttons: in the valley their words are dark, and the
// deeper green made them unreadable. So the real button of a real question is looked at.
test('the button reads in the card of every level that asks to choose several', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'colours do not depend on the screen');
  test.setTimeout(SLOW_TEST_MS);
  await startPlaying(page);
  await giveColours(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS],
  );
  const faults: string[] = [];
  const looked: string[] = [];
  for (const level of STEP_CARD_LEVELS) {
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel`)).toBeVisible();
    const buttons = await page.evaluate((name) => {
      const { coloursOf } = window as unknown as { coloursOf: (el: HTMLElement) => Colours };
      const hook = window.__levelSweep;
      const panel = document.querySelector(`.${name}-panel`);
      if (!hook || !panel) throw new Error(`the ${name} cannot be asked`);
      const found: { skill: string; waiting: Colours; ready: Colours | null }[] = [];
      for (const skill of hook.skills)
        for (const tier of [1, 2, 3] as const) {
          if (hook.present(skill, 1, tier)[0]?.kind !== 'multi') continue;
          const button = panel.querySelector<HTMLButtonElement>('.kit-multi__done');
          if (!button?.disabled) continue;
          // Colours fade over 0.15 s; both ends are read in one go.
          button.style.transition = 'none';
          const waiting = coloursOf(button);
          panel.querySelector<HTMLButtonElement>('[data-choice]')?.click();
          found.push({ skill, waiting, ready: button.disabled ? null : coloursOf(button) });
        }
      return found;
    }, level);
    if (buttons.length > 0) looked.push(level);
    for (const { skill, waiting, ready } of buttons) {
      const at = `${level} ${skill}`;
      if (waiting.ratio < 4.5) faults.push(`${at}: waiting ${waiting.ratio.toFixed(2)}:1`);
      if (!ready) faults.push(`${at}: still waiting once an answer is chosen`);
      else if (ready.ratio < 4.5) faults.push(`${at}: ready ${ready.ratio.toFixed(2)}:1`);
      else if (ready.bg === waiting.bg) faults.push(`${at}: looks the same before and after`);
    }
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  expect(looked, 'levels with such a question').toContain('valley');
  expect(looked.length, looked.join(', ')).toBeGreaterThan(2);
  expect(faults, faults.join('\n')).toEqual([]);
});
