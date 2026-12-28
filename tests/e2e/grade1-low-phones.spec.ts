// Grade-1 maths on low phones held sideways, from a tall 732x412 down to a zoomed 693x320:
// every skill the level can ask, every tier, four seeds so the answer forms of a skill all come
// up, in Vietnamese and English with a loudspeaker beside the question. In every state (asking
// each step, hints 1-3, wrong under the last hint, done) nothing lies over anything else, every
// button is at least 44 px, the loudspeaker is there and that big too, and the first answer
// control moves less than 3 px when hints and the wrong-answer remark arrive. The card does not
// scroll either, except at 693x320, where up to 14 px of scroll is allowed rather than a
// keypad lying over the hint button.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { LOW_PHONE_MEASURE_SOURCE, type LowPhoneRecord } from './grade1-low-phones-measure';
import { sweepSkillLevelInPage } from './level-states-sweep-drive';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const PHONES = [
  [740, 360],
  [720, 360],
  [667, 375],
  [852, 393],
  [852, 343],
  [732, 412],
  [693, 320],
] as const;

async function openStage(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await giveTheDeviceAVoice(page); // Its loudspeaker takes room beside the question.
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
  await page.evaluate(() => {
    for (const part of ['guide', 'progress', 'hint-button', 'next'])
      document.querySelector(`.numberfort-${part}`)?.classList.add(`math1-${part}`);
  });
}

const faultsOf = (state: LowPhoneRecord, height: number): string[] =>
  [
    state.state.startsWith('present-error') && 'no question',
    state.scrollY > (height <= 320 ? 14 : 1) && `scrolls ${state.scrollY} px`,
    state.scrollX > 1 && `scrolls ${state.scrollX} px sideways`,
    state.smallButtons > 0 && 'a button under 44 px',
    (state.speaker ?? 0) < 44 && `loudspeaker ${state.speaker} px`,
    state.clipped > 0 && 'something cut off',
    state.covered > 0 && 'a button under something',
    state.overlaps > 0 && 'two things over each other',
    state.flatPictures > 0 && 'a picture squeezed flat',
    state.escapedPictureParts > 0 && 'a picture out of its frame',
    state.hintInSight === false && 'the hint button out of sight',
  ].filter((fault): fault is string => Boolean(fault));

/** The first answer control of a step stays put while hints and the remark come. */
function movedFaults(states: LowPhoneRecord[]): string[] {
  const asking = new Map<string, number>();
  const wrong: string[] = [];
  for (const state of states) {
    const step = /-step(\d+)$/.exec(state.state)?.[1];
    if (!step || state.anchorTop === undefined || state.anchorTop < 0) continue;
    const key = `${state.label} step${step}`;
    if (state.state.startsWith('asking-')) asking.set(key, state.anchorTop);
    const top = asking.get(key);
    if (top !== undefined && Math.abs(state.anchorTop - top) >= 3)
      wrong.push(`${key} ${state.state}: answers move ${Math.abs(state.anchorTop - top)} px`);
  }
  return wrong;
}

for (const lang of ['vi', 'en'])
  for (const [width, height] of PHONES)
    test(`every grade-1 question fits ${width}x${height} (${lang})`, async ({ page }) => {
      await openStage(page, lang);
      const skills = await page.evaluate(() => window.__levelSweep?.skills.length ?? 0);
      expect(skills).toBeGreaterThan(20);
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150); // The camera and the card follow the new size.
      const states = (await page.evaluate(sweepSkillLevelInPage, {
        level: 'math1',
        tiers: [1, 2, 3],
        seeds: [1, 2, 3, 4],
        measureSource: LOW_PHONE_MEASURE_SOURCE,
      })) as LowPhoneRecord[];
      expect(new Set(states.map(({ label }) => label)).size).toBe(skills * 12);
      const forms = new Set(
        states.flatMap(({ forms }) => (forms ?? '').split(',').filter(Boolean)),
      );
      for (const form of ['number', 'choice', 'match', 'set-clock', 'order'])
        expect(forms.has(form), `form ${form} never came up`).toBe(true);
      const wrong: string[] = [];
      for (const state of states)
        for (const fault of faultsOf(state, height))
          wrong.push(`${state.label} ${state.state}: ${fault} ${state.sample}`);
      wrong.push(...movedFaults(states));
      const groups = new Map<string, number>();
      for (const w of wrong) {
        const key = w.replace(/ t\d s\d+ \S+:/, ':').replace(/ \d+(\.\d+)? px/, ' N px');
        groups.set(key, (groups.get(key) ?? 0) + 1);
      }
      const summary = [...groups].map(([key, n]) => `${n}x ${key}`);
      expect(summary.slice(0, 60), `${wrong.length} faults at ${width}x${height} ${lang}`).toEqual(
        [],
      );
    });

/** One question of each answer form, photographed at the lowest phone, both languages. */
const SHOTS = [
  ['choice', 'g1-count-to-10', 1, 1],
  ['number', 'g1-add-within-10', 1, 1],
  ['match', 'g1-match-sums', 1, 1],
  ['set-clock', 'g1-hours-on-the-clock', 1, 4],
  ['order', 'g1-compare-order-100', 2, 2],
  ['column', 'g1-column-sums', 1, 1],
  ['story', 'g1-picture-story', 3, 1],
] as const;

for (const lang of ['vi', 'en'])
  test(`the answer forms on a low sideways phone (${lang})`, async ({ page }, info) => {
    await openStage(page, lang);
    await page.setViewportSize({ width: 740, height: 360 });
    await page.waitForTimeout(150);
    for (const [form, skill, tier, seed] of SHOTS) {
      await page.evaluate(([s, n, t]) => window.__levelSweep?.present(s, n, t), [
        skill,
        seed,
        tier,
      ] as const);
      await expect(page.locator('.math1-panel .kit-question-speaker')).toBeVisible();
      if (!['column', 'story'].includes(form))
        expect(
          await page.evaluate(() => window.__math1?.state().steps.map((step) => step.kind)),
          `${form}: the photographed question is not that form`,
        ).toContain(form);
      const before = await page.evaluate(() =>
        Math.round(
          document.querySelector('.math1-panel .kit-step-card__steps')?.getBoundingClientRect()
            .top ?? -1,
        ),
      );
      // The loudspeaker speaking, then a hint: the answers keep their place.
      await page.locator('.math1-panel .kit-question-speaker').click();
      await page.locator('.numberfort-hint-button').click();
      const after = await page.evaluate(() =>
        Math.round(
          document.querySelector('.math1-panel .kit-step-card__steps')?.getBoundingClientRect()
            .top ?? -1,
        ),
      );
      expect(
        Math.abs(after - before),
        `${form}: answers move when the speaker and hint come`,
      ).toBeLessThan(3);
      await info.attach(`grade1-low-phone-${form}-${lang}`, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
      if (process.env.G1_SHOTS)
        await page.screenshot({ path: `${process.env.G1_SHOTS}/${form}-${lang}-740x360.png` });
    }
  });
