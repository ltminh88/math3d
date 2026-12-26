// A solved place-sticker board at 667x375 (a sideways phone with no notch)
// must fit its frame for every question, not just the seeded few: the gloss
// lines that appear when solved made some questions about 11 px too tall.
// Every button must also be tappable whole — centre and four corners hit
// the button itself, nothing laid over it.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback, nextRound, runState } from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const SLOT = { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' } as const;

async function measureSolved(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const run = document.querySelector('.english-run') as HTMLElement | null;
    const panel = document.querySelector('.look-panel') as HTMLElement | null;
    if (!run || !panel) return ['run or panel missing'];
    if (run.scrollHeight > run.clientHeight + 1)
      problems.push(
        `run ${run.scrollHeight} > ${run.clientHeight} (+${run.scrollHeight - run.clientHeight}px)`,
      );
    if (panel.scrollHeight > panel.clientHeight + 1)
      problems.push(
        `panel ${panel.scrollHeight} > ${panel.clientHeight} (+${panel.scrollHeight - panel.clientHeight}px)`,
      );
    const runBox = run.getBoundingClientRect();
    for (const el of run.querySelectorAll<HTMLElement>('*')) {
      if (!el.checkVisibility()) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.bottom > runBox.bottom + 1 || r.top < runBox.top - 1)
        problems.push(
          `${el.className.toString().split(' ')[0]} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.top)}..${Math.round(r.bottom)} outside run ${Math.round(runBox.top)}..${Math.round(runBox.bottom)}`,
        );
    }
    const header = run.querySelector('.english-run__header')?.getBoundingClientRect();
    const footer = run.querySelector('.english-run__footer')?.getBoundingClientRect();
    if (header && footer) {
      // The grid stretches to fill the frame, so measure the natural
      // height: the board used to fill it to the pixel, and a question
      // whose gloss wrapped one line more stood ~11 px too tall.
      const fitted = run.clientHeight;
      const clone = run.cloneNode(true) as HTMLElement;
      clone.style.cssText = `position:absolute;left:-9999px;top:0;width:${run.clientWidth}px;height:max-content;min-height:0;max-height:none;visibility:hidden`;
      panel.appendChild(clone);
      const natural = clone.offsetHeight;
      clone.remove();
      if (natural > fitted - 12)
        problems.push(`natural height ${natural} leaves only ${fitted - natural}px headroom`);
    }
    const widget = run.querySelector('.english-widget') as HTMLElement | null;
    if (widget && widget.scrollHeight > widget.clientHeight + 1)
      problems.push(`widget ${widget.scrollHeight} > ${widget.clientHeight}`);
    const named = [
      '.english-run__header',
      '.english-cue',
      '.english-listen',
      '.english-ps-command',
      '.english-ps-tray',
      '.english-ps-scene',
      '.english-ps-check',
      '.english-gloss',
      '.english-feedback',
      '.english-run__footer',
    ];
    const boxes = named
      .map((sel) => [sel, run.querySelector(sel)] as const)
      .filter(([, el]) => el && (el as HTMLElement).checkVisibility())
      .map(([sel, el]) => [sel, (el as HTMLElement).getBoundingClientRect()] as const);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const [aName, a] = boxes[i] as [string, DOMRect];
        const [bName, b] = boxes[j] as [string, DOMRect];
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1)
          problems.push(`${aName} overlaps ${bName} by ${Math.round(ox)}x${Math.round(oy)}`);
      }
    const buttons = run.querySelectorAll<HTMLElement>(
      '.english-ps-sticker, .english-ps-place, .english-ps-check, .english-next, .english-hint, .english-listen',
    );
    for (const button of buttons) {
      if (!button.checkVisibility()) continue;
      const r = button.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const name = `${button.className.split(' ')[0]} "${(button.textContent ?? '').trim().slice(0, 24)}"`;
      const style = getComputedStyle(button);
      const inset = (radius: string) => Math.min(12, Number.parseFloat(radius) * 0.3 + 2);
      const tl = inset(style.borderTopLeftRadius);
      const tr = inset(style.borderTopRightRadius);
      const bl = inset(style.borderBottomLeftRadius);
      const br = inset(style.borderBottomRightRadius);
      const points: [string, number, number][] = [
        ['centre', r.x + r.width / 2, r.y + r.height / 2],
        ['top-left', r.x + tl, r.y + tl],
        ['top-right', r.x + r.width - tr, r.y + tr],
        ['bottom-left', r.x + bl, r.y + r.height - bl],
        ['bottom-right', r.x + r.width - br, r.y + r.height - br],
      ];
      for (const [where, x, y] of points) {
        const hit = document.elementFromPoint(x, y);
        if (!hit || (hit !== button && !button.contains(hit)))
          problems.push(
            `${name} ${where} hit ${hit ? hit.className.toString().split(' ')[0] : 'nothing'}`,
          );
      }
    }
    return problems;
  });
}

test('solved place-sticker fits 667x375 for every stage and seed swept', async ({ page }, info) => {
  test.skip(
    info.project.name !== 'mobile-pixel' && info.project.name !== 'ipad-safari',
    '667x375 is set by the test',
  );
  const press = presser(info);
  await page.setViewportSize({ width: 667, height: 375 });
  await bootForWorkbook(page, press, 8);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();

  const failures: string[] = [];
  for (let stage = 2; stage <= 8; stage++) {
    const seed = stage * 7;
    await page.evaluate(
      ([slots, seed, st]) => window.__game?.island.startWorkbookScript(slots, seed, st),
      [Array.from({ length: 2 }, () => SLOT), seed, stage] as const,
    );
    await page.evaluate(() => {
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('level layer or test run missing');
      for (const panel of layer.querySelectorAll('.look-panel')) {
        if (panel !== el) panel.remove();
      }
      el.className = 'look-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    });
    await expect(page.locator('.english-widget[data-kind="place-sticker"]')).toBeVisible();
    for (let round = 1; round <= 2; round++) {
      const expected = await currentAnswer(page);
      if (expected?.kind !== 'place-sticker') throw new Error('no place-sticker answer');
      const question = await page
        .locator('.english-run')
        .innerText()
        .then((t) => t.replace(/\s+/g, ' ').slice(0, 90));
      // Wrong first, then both hints, then solved: every line that can
      // still be showing when the gloss appears.
      await press(
        page.locator(`.english-ps-sticker[data-sticker-index="${(expected.sticker + 1) % 3}"]`),
      );
      await press(page.locator(`.english-ps-place[data-place-index="${expected.place}"]`));
      await press(page.locator('.english-ps-check'));
      await expect(page.locator('.english-ps-status')).toBeVisible();
      await press(page.locator('.english-hint'));
      await press(page.locator('.english-hint'));
      await press(page.locator(`.english-ps-sticker[data-sticker-index="${expected.sticker}"]`));
      await press(page.locator('.english-ps-check'));
      await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
      await expect(page.locator('.english-gloss')).toBeVisible();
      await page.waitForTimeout(250);
      for (const problem of await measureSolved(page))
        failures.push(`stage ${stage} seed ${seed} round ${round} "${question}": ${problem}`);
      if (round < 2) await nextRound(page, press, round + 1);
    }
    expect((await runState(page))?.skillId).toBe('en-lwb-place-sticker');
  }
  expect(failures, 'solved boards that overflow or hide a button corner').toEqual([]);
});
