// The garden and the valley on a phone held sideways, with Safari's bars and a
// notch, and on the smallest sideways phone: every question in every state (asked, hints 1-3,
// wrong with a hint open, done) stands in the panel without scrolling, and the
// picture, the words and the buttons keep their sizes. The smallest phone, and
// a notched one whose display is enlarged, may still scroll a little rather
// than shrink the picture away.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
});

interface Frame {
  width: number;
  height: number;
  /** How far the panel may still scroll, in px. */
  scroll: number;
  /** The least height a question picture may have, in px. */
  picture: number;
  /** What a notch takes on either side, and the home indicator below. */
  side?: number;
  below?: number;
  /** In English VLM's words take a third line there, and the valley's panel covers it. */
  thirdLineCovered?: boolean;
}

const FRAMES: readonly Frame[] = [
  { width: 667, height: 331, scroll: 1, picture: 90 },
  { width: 693, height: 320, scroll: 1, picture: 90 },
  { width: 640, height: 360, scroll: 1, picture: 90 },
  { width: 693, height: 320, side: 49, below: 17, scroll: 64, picture: 90 },
  { width: 812, height: 325, side: 50, below: 21, scroll: 1, picture: 90 },
  { width: 874, height: 352, side: 62, below: 21, scroll: 1, picture: 90 },
  { width: 568, height: 320, scroll: 24, picture: 64 },
];

/** Without Safari's bars the valley's panel is cut in two other columns, from 740 px on again. */
const VALLEY_FRAMES: readonly Frame[] = [
  ...FRAMES.map((frame) => ({ ...frame, thirdLineCovered: frame.width === 693 && !!frame.side })),
  { width: 720, height: 360, scroll: 1, picture: 90 },
  { width: 740, height: 360, scroll: 1, picture: 90 },
  { width: 812, height: 375, side: 53, below: 21, scroll: 1, picture: 90 },
  { width: 844, height: 390, side: 47, below: 21, scroll: 1, picture: 90 },
];

function faultsOf(state: SweepRecord, frame: Frame): string[] {
  if (state.state.startsWith('present-error')) return ['the question could not be shown'];
  const found: string[] = [];
  if (state.scrollY > frame.scroll || state.scrollX > 1)
    found.push(`${state.scrollY}/${state.scrollX} px out of sight`);
  const thirdLine = state.overlaps === 1 && /valley-panel.*:valley-guide/.test(state.sample);
  if (state.overlaps && !(frame.thirdLineCovered && thirdLine))
    found.push(`parts on top of each other (${state.sample})`);
  if (state.clipped || state.covered) found.push(`cut or covered (${state.sample})`);
  if (state.escapedPictureParts)
    found.push(`picture contents outside their frame (${state.sample})`);
  if (state.smallButtons) found.push(`button under 44 px (${state.sample})`);
  if (state.smallText) found.push(`text under 13 px (${state.sample})`);
  if (state.flatPictures) found.push(`picture squeezed flat (${state.sample})`);
  if (state.pic && state.pic < frame.picture) found.push(`picture ${state.pic} px high`);
  if (state.pic && state.brokenAnswers)
    found.push(`${state.brokenAnswers} long answers broken in two`);
  return found;
}

for (const level of ['garden', 'valley'] as const)
  for (const lang of ['vi', 'en'] as const)
    test(`${level} questions fit a low sideways phone in ${lang}`, async ({ page }) => {
      await openLevel(page, level, lang);
      const cdp = await page.context().newCDPSession(page);
      const wrong: string[] = [];
      for (const frame of level === 'valley' ? VALLEY_FRAMES : FRAMES) {
        const { width, height, side = 0, below = 0 } = frame;
        await page.setViewportSize({ width, height });
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { left: side, right: side, bottom: below },
        });
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: measurePanelInPage.toString(),
        });
        expect(states.length, 'states looked at').toBeGreaterThan(100);
        for (const state of states)
          for (const fault of faultsOf(state, frame))
            wrong.push(
              `${width}x${height}${side ? ' notch' : ''} ${state.label} ${state.state}: ${fault}`,
            );
      }
      expect(wrong).toEqual([]);
    });
