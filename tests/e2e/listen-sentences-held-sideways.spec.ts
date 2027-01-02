// "Listen, then choose the sentence" on a phone held sideways, 640-1000 px
// wide and 360-520 px high: the Listen button stands beside the instruction
// instead of on a row of its own, so nothing scrolls while asking, after a
// wrong try or once solved, the meanings stay inside the panel, and the
// sentence buttons keep one height (at least 44 px) from asking to solved.
import { type Page, test } from '@playwright/test';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

const FRAMES: Array<[number, number, [number, number, number]]> = [
  [640, 360, [0, 0, 0]],
  [667, 375, [0, 0, 0]],
  [700, 375, [0, 0, 0]],
  [736, 414, [0, 0, 0]],
  [740, 360, [0, 0, 0]],
  [780, 360, [0, 0, 0]],
  [800, 360, [0, 0, 0]],
  [844, 390, [47, 47, 21]],
  [932, 430, [59, 59, 21]],
  [1000, 520, [0, 0, 0]],
];
const CASES = [
  ...[4, 7, 11, 18].map((stage) => ({
    skillId: 'en-look-listen-sentence' as const,
    kind: 'listen-choose-sentence' as const,
    stage,
  })),
  ...[10, 13, 16, 18].map((stage) => ({
    skillId: 'en-listen-sentence' as const,
    kind: 'listen-choose-sentence' as const,
    stage,
  })),
];

type Reading = { problems: string[]; heights: number[] };

async function read(page: Page, label: string, solved: boolean): Promise<Reading> {
  return page.evaluate(
    ({ labelIn, solvedIn }) => {
      const problems: string[] = [];
      const panel = document.getElementById('english-test-run') as HTMLElement;
      const run = panel.querySelector('.english-run') as HTMLElement;
      const item = run.querySelector('.english-run__item') as HTMLElement;
      const widget = item.querySelector(
        '.english-widget[data-kind="listen-choose-sentence"]',
      ) as HTMLElement;
      if (!widget)
        return { problems: [`${labelIn} no listen-choose-sentence widget`], heights: [] };
      const over = Math.max(
        item.scrollHeight - item.clientHeight,
        run.scrollHeight - run.clientHeight,
        panel.scrollHeight - panel.clientHeight,
      );
      if (over > 1) problems.push(`${labelIn} scrolls ${over}px`);
      const cue = widget.querySelector('.english-cue')?.getBoundingClientRect();
      const listen = widget.querySelector('.english-listen')?.getBoundingClientRect();
      if (!cue || !listen || cue.height === 0 || listen.height === 0)
        problems.push(`${labelIn} instruction or Listen button missing`);
      else if (cue.bottom <= listen.top + 1 || listen.bottom <= cue.top + 1)
        problems.push(
          `${labelIn} instruction not beside Listen (cue ${Math.round(cue.top)}-${Math.round(cue.bottom)}, listen ${Math.round(listen.top)}-${Math.round(listen.bottom)})`,
        );
      const heights = [...widget.querySelectorAll('.english-choice')].map(
        (b) => b.getBoundingClientRect().height,
      );
      for (const h of heights)
        if (h < 43.5) problems.push(`${labelIn} sentence button ${Math.round(h)}px high`);
      if (solvedIn) {
        const gloss = widget.querySelector('.english-gloss');
        const box = gloss?.getBoundingClientRect();
        const frame = panel.getBoundingClientRect();
        if (!box || box.height === 0) problems.push(`${labelIn} meanings missing once solved`);
        else if (box.top < frame.top - 0.5 || box.bottom > frame.bottom + 0.5)
          problems.push(
            `${labelIn} meanings outside the panel (${Math.round(box.top)}-${Math.round(box.bottom)} against ${Math.round(frame.top)}-${Math.round(frame.bottom)})`,
          );
      }
      return { problems, heights };
    },
    { labelIn: label, solvedIn: solved },
  );
}

async function clickChoice(page: Page, wrong: boolean): Promise<void> {
  await page.evaluate((wrongIn) => {
    // biome-ignore lint/suspicious/noExplicitAny: test probe reads the answer key
    const exp = window.__game?.island.currentAnswer() as any;
    const choices = [
      ...document.querySelectorAll<HTMLButtonElement>('#english-test-run .english-choice'),
    ];
    const index = wrongIn ? choices.findIndex((_, i) => i !== exp.index) : exp.index;
    choices[index]?.click();
  }, wrong);
}

for (const lang of ['vi', 'en']) {
  test(`listen sentences fit sideways phones ${lang}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'sideways phone frames set here');
    test.setTimeout(SLOW_TEST_MS * 2);
    if (lang === 'en')
      await page.addInitScript(() =>
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
      );
    await pinDraws(page);
    await enterLookLevel(page, presser(info), 16);
    const problems: string[] = [];
    const cdp = await page.context().newCDPSession(page);
    for (const [w, h, [left, right, bottom]] of FRAMES) {
      await page.setViewportSize({ width: w, height: h });
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left, right, bottom } });
      for (const c of CASES) {
        const label = `${w}x${h} ${c.skillId} stage ${c.stage}`;
        await askInLevelPanel(page, [c], c.stage);
        await expect(page.locator('#english-test-run .english-choice').first()).toBeVisible();
        const asking = await read(page, `${label} asking`, false);
        problems.push(...asking.problems);
        await clickChoice(page, true);
        await page.waitForTimeout(60);
        problems.push(...(await read(page, `${label} wrong`, false)).problems);
        await askInLevelPanel(page, [c], c.stage);
        await expect(page.locator('#english-test-run .english-choice').first()).toBeVisible();
        await clickChoice(page, false);
        await expect(page.locator('#english-test-run .english-next')).toBeVisible();
        const solved = await read(page, `${label} solved`, true);
        problems.push(...solved.problems);
        asking.heights.forEach((height, i) => {
          const after = solved.heights[i] ?? 0;
          if (Math.abs(after - height) > 2)
            problems.push(
              `${label} sentence button ${i} height ${Math.round(height)} asking, ${Math.round(after)} solved`,
            );
        });
      }
    }
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: 0, right: 0, bottom: 0 },
    });
    const kinds = ['scrolls', 'not beside Listen', 'meanings outside', 'px high', 'height'];
    const summary = kinds
      .map((k) => `${k}: ${problems.filter((p) => p.includes(k)).length}`)
      .join(', ');
    expect(problems, `${summary}\n${problems.slice(0, 40).join('\n')}`).toEqual([]);
  });
}
