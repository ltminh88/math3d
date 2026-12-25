// The "Xong" button before it can be pressed: its words must still read
// (contrast at least 4.5:1) in a level and in the practice dialog, while
// still looking unpressable next to the enabled button. The page's own
// buttons outside those places keep their colour.
import { test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

test('disabled done button reads at 4.5:1 in levels and the dialog', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  const rows = await page.evaluate(() => {
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      }) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const parse = (value: string) => (value.match(/[\d.]+/g) ?? []).map(Number);
    const contrast = (el: HTMLElement) => {
      const style = getComputedStyle(el);
      const opacity = Number.parseFloat(style.opacity);
      const bg = parse(style.backgroundColor);
      const fg = parse(style.color);
      // The button sits on a pale panel; fade both colours towards it.
      const fade = (rgb: number[]) => rgb.map((v) => v * opacity + 248 * (1 - opacity));
      const [hi, lo] = [luminance(fade(fg)), luminance(fade(bg))].sort((a, b) => b - a) as [
        number,
        number,
      ];
      return { ratio: (hi + 0.05) / (lo + 0.05), bg: style.backgroundColor, opacity };
    };
    const make = (host: HTMLElement, className: string, disabled: boolean) => {
      const button = document.createElement('button');
      button.className = className;
      button.textContent = 'Xong';
      button.disabled = disabled;
      host.append(button);
      return button;
    };
    const out: Record<string, ReturnType<typeof contrast>> = {};
    const levelHost = document.createElement('div');
    levelHost.className = 'level-layer';
    document.body.append(levelHost);
    for (const [name, host] of [
      ['level', levelHost],
      ['dialog', document.getElementById('dialog-content')],
      ['page', document.body],
    ] as const) {
      if (!host) continue;
      out[`${name} done disabled`] = contrast(make(host as HTMLElement, 'kit-button', true));
      out[`${name} done enabled`] = contrast(make(host as HTMLElement, 'kit-button', false));
      out[`${name} pad ok disabled`] = contrast(
        make(host as HTMLElement, 'kit-pad__key kit-pad__key--ok', true),
      );
    }
    return out;
  });
  console.log(JSON.stringify(rows, null, 1));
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
