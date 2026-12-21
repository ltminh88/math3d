// Forest/tower landscape: family rounds stretched the pad and clipped the hint button.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
const CHAIN = ['field', 'forest', 'city', 'tower'] as const;
const SIZES: ReadonlyArray<readonly [number, number]> = [
  [740, 360],
  [844, 390],
];
async function enter(page: Page, region: string, tap: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  const done = CHAIN.slice(0, CHAIN.indexOf(region as (typeof CHAIN)[number]));
  await page.evaluate(
    (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
    done,
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await page.waitForTimeout(400);
}
async function press(target: Locator, tap: boolean): Promise<void> {
  await target.scrollIntoViewIfNeeded({ timeout: 5000 });
  if (tap) await target.tap();
  else await target.click();
  await target.page().waitForTimeout(80);
}
async function typePad(page: Page, region: string, value: number, tap: boolean): Promise<void> {
  const pad = page.locator(`.${region}-panel .kit-pad`);
  for (const digit of String(value))
    await press(pad.getByRole('button', { name: digit, exact: true }), tap);
  await press(pad.getByRole('button', { name: 'Xong' }), tap);
} /** Pad-key and hint-button problems at both landscape sizes, panel left as it is. */
async function problems(page: Page, region: string, state: string): Promise<string[]> {
  const found: string[] = [];
  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(100);
    found.push(
      ...(await page.evaluate(
        ({ r, w, h, state }) => {
          const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
          const out: string[] = [];
          const scroll = panel.scrollHeight - panel.clientHeight;
          if (scroll > 1) out.push(`${r} ${state} ${w}x${h} panel scrolls ${scroll}px`);
          if (panel.scrollTop > 1)
            out.push(`${r} ${state} ${w}x${h} panel scrolled ${Math.round(panel.scrollTop)}px`);
          const targets = [
            ...panel.querySelectorAll<HTMLElement>('.kit-pad__key'),
            ...panel.querySelectorAll<HTMLElement>(`.${r}-hint-button`),
          ].filter((k) => k.getBoundingClientRect().width > 0);
          for (const key of targets) {
            const b = key.getBoundingClientRect();
            const cx = b.x + b.width / 2;
            const cy = b.y + b.height / 2;
            const label = key.textContent?.trim() ?? '?';
            if (b.width < 44 || b.height < 44)
              out.push(
                `${r} ${state} ${w}x${h} "${label}" ${Math.round(b.width)}x${Math.round(b.height)} under 44px`,
              );
            if (cx < 0 || cx > w || cy < 0 || cy > h) {
              out.push(
                `${r} ${state} ${w}x${h} "${label}" centre ${Math.round(cx)},${Math.round(cy)} outside frame`,
              );
              continue;
            }
            const at = document.elementFromPoint(cx, cy);
            if (!(at === key || key.contains(at)))
              out.push(`${r} ${state} ${w}x${h} "${label}" centre covered`);
          }
          for (const sel of [`.${r}-prompt`, `.${r}-hint-button`, '.feedback']) {
            const el = panel.querySelector<HTMLElement>(sel);
            if (el && el.getBoundingClientRect().width > 0 && el.textContent?.trim()) {
              const size = parseFloat(getComputedStyle(el).fontSize);
              if (size < 13) out.push(`${r} ${state} ${w}x${h} ${sel} text ${size}px under 13px`);
            }
          }
          return out;
        },
        { r: region, w, h, state },
      )),
    );
  }
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(150);
  return found;
}
async function pinGeometry(page: Page, region: string): Promise<void> {
  const geometry: Record<string, number[]> = {};
  for (const [w, h] of [
    [412, 839],
    [1280, 720],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(100);
    geometry[`${w}x${h}`] = await page.evaluate((r) => {
      const b = (document.querySelector(`.${r}-panel`) as HTMLElement).getBoundingClientRect();
      return [b.x, b.y, b.width, b.height].map(Math.round);
    }, region);
  }
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(150);
  expect(geometry['412x839']?.[0], `${region} portrait panel left`).toBe(12);
  expect(geometry['412x839']?.[2], `${region} portrait panel width`).toBe(388);
  expect(geometry['1280x720']?.[0], `${region} desktop panel left`).toBe(12);
  expect(geometry['1280x720']?.[2], `${region} desktop panel width`).toBe(1256);
}
test('forest pad and hint button fit phone landscape in every state', async ({ page }, info) => {
  const tap = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 740, height: 360 });
  await enter(page, 'forest', tap);
  await pinGeometry(page, 'forest');
  const found: string[] = [];
  for (let round = 0; round < 5; round++) {
    const data = await page
      .locator('.forest-panel')
      .evaluate((el) => ({ ...(el as HTMLElement).dataset }));
    found.push(...(await problems(page, 'forest', `round${round}-asking`)));
    const deal = page.locator('.forest-deal');
    while (
      (await deal.count()) > 0 &&
      (await deal.isVisible().catch(() => false)) &&
      (await deal.isEnabled().catch(() => false))
    )
      await press(deal, tap);
    const check = page.locator('.forest-check');
    if ((await check.count()) > 0 && (await check.isVisible().catch(() => false)))
      await press(check, tap);
    const p = Number(data.dividend);
    const a = Number(data.divisor);
    const b = p / a;
    const answers = data.kind !== 'family' ? [b] : a === b ? [p, b] : [p, p, b, a];
    await typePad(page, 'forest', (answers[0] as number) + 1, tap);
    found.push(...(await problems(page, 'forest', `round${round}-wrong`)));
    const hint = page.locator('.forest-hint-button');
    if (await hint.isVisible().catch(() => false)) await press(hint, tap);
    found.push(...(await problems(page, 'forest', `round${round}-hint`)));
    for (const value of answers) await typePad(page, 'forest', value, tap);
    found.push(...(await problems(page, 'forest', `round${round}-solved`)));
    const next = page.locator('.forest-next');
    if (await next.isVisible().catch(() => false)) await press(next, tap);
  }
  expect(found).toEqual([]);
  expect(errors).toEqual([]);
});
test('tower pad and hint button fit phone landscape in every state', async ({ page }, info) => {
  const tap = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 740, height: 360 });
  await enter(page, 'tower', tap);
  await pinGeometry(page, 'tower');
  const found: string[] = [];
  for (let floor = 0; floor < 7; floor++) {
    for (let guard = 0; guard < 6; guard++) {
      const s = await page.evaluate(() => window.__tower?.state());
      if (!s || s.done) break;
      found.push(...(await problems(page, 'tower', `floor${floor}-asking`)));
      const wrong =
        s.step === 'verdict'
          ? !s.expected
          : s.step === 'choice'
            ? s.choices.find((c) => c !== s.expected)
            : (s.expected as number) + 1;
      const give = async (value: number | boolean) => {
        if (s.step === 'number') return typePad(page, 'tower', value as number, tap);
        const index =
          s.step === 'choice' ? s.choices.indexOf(value as number) : value === true ? 0 : 1;
        return press(page.locator('.tower-answers .answer').nth(index), tap);
      };
      await give(wrong as number | boolean);
      found.push(...(await problems(page, 'tower', `floor${floor}-wrong`)));
      const hint = page.locator('.tower-hint-button');
      if (await hint.isVisible().catch(() => false)) await press(hint, tap);
      found.push(...(await problems(page, 'tower', `floor${floor}-hint`)));
      await give(s.expected as number | boolean);
      found.push(...(await problems(page, 'tower', `floor${floor}-solved`)));
      const after = await page.evaluate(() => window.__tower?.state());
      if (!after || after.floor !== s.floor || after.done) break;
      const nxt = page.locator('.tower-next');
      if (await nxt.isVisible().catch(() => false)) break;
    }
    const next = page.locator('.tower-next');
    if (await next.isVisible().catch(() => false)) await press(next, tap);
  }
  expect(found).toEqual([]);
  expect(errors).toEqual([]);
});
