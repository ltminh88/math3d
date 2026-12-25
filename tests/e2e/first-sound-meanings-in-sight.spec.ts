// "Tap every picture that starts with this sound": after the third miss the board shows the right
// pictures and what each of its words means. On a low phone held sideways the remark beside the
// buttons took four lines then, and the last line of the meanings lay below the edge.
import { type Page, test } from '@playwright/test';
import { enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'phone frames, once');
});

/** Phones held sideways; the last two with the strips beside a notch, as they report them. */
const FRAMES = [
  { width: 640, height: 360, side: 0, below: 0 },
  { width: 667, height: 331, side: 0, below: 0 },
  { width: 667, height: 375, side: 0, below: 0 },
  { width: 740, height: 360, side: 0, below: 0 },
  { width: 693, height: 320, side: 49, below: 17 },
  { width: 812, height: 325, side: 50, below: 21 },
] as const;

/** Every workbook stage that asks for a first sound. */
const STAGES = Array.from({ length: 14 }, (_, i) => i + 5);

/** Misses one board three times; what is not in sight as asked, after a miss and at the end. */
async function faultsOf(page: Page, stage: number): Promise<string[]> {
  return page.evaluate(async (at) => {
    const faults: string[] = [];
    const until = async (what: string, done: () => boolean) => {
      for (let i = 0; i < 400; i++) {
        if (done()) return;
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
      throw new Error(`stage ${at}: ${what} never came`);
    };
    for (const last of document.querySelectorAll('#english-test-run')) last.remove();
    window.__game?.island.startWorkbookScript(
      [{ skillId: 'en-initial-sound-match', kind: 'same-initial-sound' }],
      3,
      at,
    );
    await until(
      'the board',
      () => document.querySelector('#english-test-run .english-initial-sound-grid') !== null,
    );
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const layer = document.querySelector('.level-layer') as HTMLElement;
    for (const other of layer.querySelectorAll('.look-panel')) if (other !== panel) other.remove();
    panel.className = 'look-panel glass english-panel--asking';
    panel.style.cssText = 'z-index: 10000';
    layer.appendChild(panel);
    await document.fonts.ready;

    const item = panel.querySelector('.english-run__item') as HTMLElement;
    const next = panel.querySelector('.english-next') as HTMLElement;
    const remark = panel.querySelector('.english-feedback') as HTMLElement;
    const pictures = [
      ...panel.querySelectorAll<HTMLButtonElement>('.english-initial-sound-grid button'),
    ];
    const look = (state: string) => {
      const box = item.getBoundingClientRect();
      const lowest = Math.max(
        ...[...item.querySelectorAll('button, .english-gloss__line')].map(
          (part) => part.getBoundingClientRect().bottom,
        ),
      );
      const over = Math.max(item.scrollHeight - item.clientHeight, lowest - box.bottom);
      if (over > 1) faults.push(`stage ${at}, ${state}: ${Math.round(over)}px out of sight`);
      const said = remark.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom;
      if (said > 0) faults.push(`stage ${at}, ${state}: the remark leaves the panel`);
    };

    const right = window.__game?.island.currentAnswer();
    if (right?.kind !== 'same-initial-sound')
      throw new Error(`stage ${at}: another kind was asked`);
    const wrong = pictures.filter((p) => !right.words.includes(p.getAttribute('aria-label') ?? ''));
    look('as asked');
    for (let miss = 0; next.hidden && miss < 3; miss++) {
      for (const chosen of pictures)
        if (chosen.getAttribute('aria-pressed') === 'true') chosen.click();
      wrong[miss % wrong.length]?.click();
      panel.querySelector<HTMLButtonElement>('.english-check')?.click();
      await until('the remark', () => remark.textContent !== '');
      if (next.hidden) look('after a miss');
    }
    await until('the next button', () => !next.hidden);
    if (panel.querySelectorAll('.english-gloss__line').length !== pictures.length)
      faults.push(`stage ${at}: a word without its meaning`);
    look('with the answer shown');
    return faults;
  }, stage);
}

for (const lang of ['vi', 'en'])
  test(`the meanings under a first-sound board are in sight on low phones: ${lang}`, async ({
    page,
  }, info) => {
    await page.addInitScript((chosen) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen }));
    }, lang);
    await pinDraws(page);
    await enterLookLevel(page, presser(info), 16);
    const cdp = await page.context().newCDPSession(page);
    const faults: string[] = [];
    for (const { width, height, side, below } of FRAMES) {
      await page.setViewportSize({ width, height });
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: side, right: side, bottom: below },
      });
      for (const stage of STAGES)
        for (const fault of await faultsOf(page, stage))
          faults.push(`${width}x${height}: ${fault}`);
    }
    expect(faults).toEqual([]);
  });
