// Passage cards of stages 17, 19, 21, 22 and 23, every tier, in both
// languages: asked, hinted, answered wrong and done, the card must not scroll
// (568x320 may scroll 40 px, the exception window) and no line of words may
// lie under another part of the card. The seeds are 800–819 plus the ten
// beyond them that scrolled most on the CSS before the passage-card fixes
// (830, 838, 846, 858, 864, 873, 875, 877, 880, 896): re-running the whole
// 800–899 deal on that CSS, every distinct fault it showed is still shown by
// one of these thirty seeds.
// VIET1_WIDE_LETTERS=1 runs the same sweep with letters drawn a little wider,
// as another machine's font may draw them; that round is a measurement only.
// Two more cases fake an iPhone's home bar (safe-area insets over CDP): the
// card's bottom edge must stay at least the inset clear of the window's foot.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';
import { giveTheDeviceAVoice } from './spoken-questions';
import { textCoveredOnCard } from './text-covered-on-card';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const STAGES = [17, 19, 21, 22, 23] as const;
const FRAMES = [
  [640, 360],
  [360, 640],
  [568, 320],
] as const;
const SEEDS = [
  ...Array.from({ length: 20 }, (_, at) => 800 + at),
  830,
  838,
  846,
  858,
  864,
  873,
  875,
  877,
  880,
  896,
];

/** The panel measure, with the covered-words measure folded into it. */
const MEASURE_SOURCE = `(level) => {
  const found = (${measurePanelInPage})(level);
  const covered = (${textCoveredOnCard})();
  const pixels = Object.values(covered).reduce((sum, one) => sum + one, 0);
  const words = Object.entries(covered).map(([what, px]) => what + ' ' + px + 'px');
  const panel = document.querySelector('.math1-panel');
  const bottomGap = panel
    ? Math.round((window.innerHeight - panel.getBoundingClientRect().bottom) * 10) / 10
    : -1;
  return { ...found, bottomGap, covered: found.covered + pixels,
    sample: [found.sample, ...words].filter(Boolean).join(' ') };
}`;

type RecordWithGap = SweepRecord & { bottomGap: number };

async function open(page: Page, language: 'vi' | 'en'): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await giveTheDeviceAVoice(page);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await openAs(page, GRADE1_NAME);
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
  await page.evaluate(() => {
    // The sweep driver looks for the hint and next buttons by the level's name;
    // this panel keeps the castle's own class names beside them.
    document.querySelector('.numberfort-hint-button')?.classList.add('math1-hint-button');
    document.querySelector('.numberfort-next')?.classList.add('math1-next');
    for (const canvas of document.querySelectorAll('canvas'))
      (canvas as HTMLElement).style.visibility = 'hidden';
  });
}

for (const language of ['vi', 'en'] as const)
  for (const [width, height] of FRAMES)
    for (const stage of STAGES)
      test(`passage cards do not scroll, ${language}, ${width}x${height}, stage ${stage}`, async ({
        page,
      }) => {
        await open(page, language);
        if (process.env.VIET1_WIDE_LETTERS)
          await page.evaluate(() => {
            const style = document.createElement('style');
            style.textContent =
              '.math1-panel, .math1-panel * { letter-spacing: 0.012em !important; }' +
              '.math1-panel .kit-choices button, .kit-verdict button, .kit-order__tile,' +
              ' .kit-match button { letter-spacing: -0.006em !important; }';
            document.head.append(style);
          });
        await page.setViewportSize({ width, height });
        const records = await page.evaluate(sweepSkillLevelInPage, {
          level: 'math1',
          tiers: [1, 2, 3],
          seeds: SEEDS,
          measureSource: MEASURE_SOURCE,
          skills: [`viet1-stage${stage}`],
        });
        const scrollLimit = width === 568 && height === 320 ? 40 : 1;
        const faults = records
          .filter(
            (one) =>
              one.scrollY > scrollLimit ||
              one.scrollX > 1 ||
              one.covered > 0 ||
              one.state.startsWith('present-error'),
          )
          .map((one) => {
            const at = one.label.replace('viet1-stage', '').replace(' t', ':').replace(' s', ':');
            return `${at} ${one.state} scroll ${one.scrollY}/${one.scrollX}px covered ${one.covered} ${one.sample}`;
          });
        expect(faults, `${records.length} states`).toEqual([]);
      });

const HOME_BAR_CASES = [
  {
    width: 812,
    height: 375,
    insets: { left: 50, right: 50, bottom: 21 },
    stage: 23,
    tier: 2,
    seed: 803,
  },
  // Upright only the events card is moved down, so the question must be one of those.
  { width: 375, height: 812, insets: { bottom: 34 }, stage: 23, tier: 2, seed: 803 },
] as const;

for (const homeBar of HOME_BAR_CASES)
  test(`passage card keeps clear of the home bar, ${homeBar.width}x${homeBar.height}, stage ${homeBar.stage}`, async ({
    page,
  }) => {
    await open(page, 'vi');
    await page.setViewportSize({ width: homeBar.width, height: homeBar.height });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: homeBar.insets });
    const records = (await page.evaluate(sweepSkillLevelInPage, {
      level: 'math1',
      tiers: [homeBar.tier],
      seeds: [homeBar.seed],
      measureSource: MEASURE_SOURCE,
      skills: [`viet1-stage${homeBar.stage}`],
    })) as RecordWithGap[];
    expect(
      records.some((one) => one.state.startsWith('hint3')),
      'the third hint opened',
    ).toBe(true);
    const faults = records
      .filter(
        (one) =>
          one.scrollY > 1 ||
          one.scrollX > 1 ||
          one.covered > 0 ||
          one.bottomGap < homeBar.insets.bottom - 1 ||
          one.state.startsWith('present-error'),
      )
      .map(
        (one) =>
          `${one.label} ${one.state} scroll ${one.scrollY}/${one.scrollX}px ` +
          `covered ${one.covered} bottom gap ${one.bottomGap}px ${one.sample}`,
      );
    expect(faults, `${records.length} states`).toEqual([]);
  });
