// Phones with a notch held sideways: the page draws under the notch, so the leave
// button, zoom group, guide card, progress card and question panel must all stay
// clear of the reserved strips on both sides and below, without covering each
// other, and the panel must not scroll more than it does with no notch.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const STAGES = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
  'island',
  'look',
  'look-wb',
  'look-ex',
] as const;
const FRAMES = [
  { width: 812, height: 375 },
  { width: 844, height: 390 },
  { width: 852, height: 393 },
  { width: 932, height: 430 },
] as const;
const SIDES = [47, 50, 59] as const;

/** The five parts a child sees beside and inside the level, by stage. */
function partSelectors(stage: string): string[] {
  const guide =
    stage === 'field'
      ? '.field-speech'
      : stage === 'island'
        ? '.island-guide'
        : stage.startsWith('look')
          ? '.look-guide'
          : `.${stage}-guide`;
  const panel =
    stage === 'island'
      ? '.island-panel'
      : stage.startsWith('look')
        ? '.look-panel'
        : `.${stage}-panel`;
  return ['.level-leave', '.level-zoom', guide, `[class*="-progress"]`, panel];
}

/** What is wrong on screen at this reserved-strip width; empty when all is well. */
async function problems(page: Page, stage: string, side: number): Promise<string[]> {
  return page.evaluate(
    ({ selectors, side }) => {
      const found: string[] = [];
      const parts: { name: string; r: DOMRect }[] = [];
      for (const sel of selectors) {
        for (const el of document.querySelectorAll(sel)) {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          if (!r.width || !r.height || cs.display === 'none' || cs.visibility === 'hidden')
            continue;
          parts.push({ name: el.className.split(' ')[0] as string, r });
          if (side > 0) {
            if (r.left < side - 0.5) found.push(`${el.className} in the left strip`);
            if (r.right > innerWidth - side + 0.5) found.push(`${el.className} in the right strip`);
            if (r.bottom > innerHeight - 21 + 0.5)
              found.push(`${el.className} in the bottom strip`);
          }
          for (const node of el.querySelectorAll<HTMLElement>('*')) {
            const nr = node.getBoundingClientRect();
            if (!nr.width || !nr.height) continue;
            const ncs = getComputedStyle(node);
            if (ncs.display === 'none' || ncs.visibility === 'hidden') continue;
            if (node.tagName === 'BUTTON' && (nr.width < 44 || nr.height < 44))
              found.push(`${node.className} ${Math.round(nr.width)}x${Math.round(nr.height)}`);
            const ownText = [...node.childNodes].some(
              (n) => n.nodeType === 3 && (n.textContent ?? '').trim(),
            );
            // The field eyebrow (11 px), the English guide (12 px) and the labels
            // drawn in the workshop scene predate this layout; they must not
            // shrink further, everything else stays >= 13 px.
            if (node instanceof SVGElement) continue;
            const floor = node.closest('.dialog-eyebrow, .island-guide, .look-guide') ? 11 : 13;
            if (ownText && Number.parseFloat(ncs.fontSize) < floor)
              found.push(`${node.className} text ${ncs.fontSize}`);
          }
        }
      }
      for (let i = 0; i < parts.length; i++)
        for (let j = i + 1; j < parts.length; j++) {
          const a = parts[i] as { name: string; r: DOMRect };
          const b = parts[j] as { name: string; r: DOMRect };
          const apart =
            a.r.right <= b.r.left ||
            b.r.right <= a.r.left ||
            a.r.bottom <= b.r.top ||
            b.r.bottom <= a.r.top;
          if (!apart) found.push(`${a.name} covers ${b.name}`);
        }
      return [...new Set(found)];
    },
    { selectors: partSelectors(stage), side },
  );
}

async function panelScroll(page: Page, stage: string): Promise<number> {
  const panel = partSelectors(stage)[4] as string;
  return page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement;
    return el.scrollHeight - el.clientHeight;
  }, panel);
}

for (const stage of STAGES)
  test(`${stage}: five parts clear the notch sideways`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
    await page.setViewportSize({ width: 852, height: 393 });
    await page.addInitScript(() => {
      (globalThis as Record<string, unknown>).__LOOK_WB_READY__ = true;
      (globalThis as Record<string, unknown>).__LOOK_EX_READY__ = true;
    });
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').click();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(async (stages) => {
      await window.__game?.seedProgress({ bridgeComplete: true, completedLevels: [...stages] });
      await window.__game?.seedStageProgress(
        'look',
        Array.from({ length: 13 }, () => 2),
      );
    }, STAGES);
    expect(await page.evaluate((id) => window.__game?.enterLevel(id), stage)).toBe('entered');
    await expect(page.locator(partSelectors(stage)[4] as string)).toBeVisible();

    const cdp = await page.context().newCDPSession(page);
    for (const { width, height } of FRAMES) {
      await page.setViewportSize({ width, height });
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: 0, right: 0, bottom: 0 },
      });
      await expect
        .poll(() => problems(page, stage, 0), { message: `${stage} ${width}x${height} plain` })
        .toEqual([]);
      const plainScroll = await panelScroll(page, stage);
      for (const side of SIDES) {
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { left: side, right: side, bottom: 21 },
        });
        await expect
          .poll(() => problems(page, stage, side), {
            message: `${stage} ${width}x${height} notch ${side}`,
            timeout: 5000,
          })
          .toEqual([]);
        expect(
          await panelScroll(page, stage),
          `${stage} ${width}x${height} notch ${side} scroll`,
        ).toBeLessThanOrEqual(plainScroll);
      }
    }
    await cdp.detach();
  });
