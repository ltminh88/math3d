// No line of words in the practice dialog lies on another part of the card, in any
// state a child can reach. The questions are the longest real one of each answer kind
// for every skill — grade-3 maths without English, grade-1 maths, grade-1 Vietnamese —
// found over seeds 1–200 at all three tiers, in each language's own words.
import { test } from '@playwright/test';
import { GRADE1_ENTRIES } from '../../src/grade1/grade1-skill-entries';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { VIET1_WRITTEN_STAGES } from '../../src/viet1/viet1-readiness';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { longestCoveredQuestions, textCoveredFaults } from './text-covered-in-practice-box';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'every frame is set by hand');
});

const SKILLS = [
  ...SKILL_CATALOG.filter((skill) => skill.family !== 'english').map((skill) => skill.id),
  ...GRADE1_ENTRIES.map((skill) => skill.id),
  ...VIET1_WRITTEN_STAGES.map((stage) => `viet1-stage${stage}`),
];

const FRAMES = [
  [1194, 834],
  [834, 1194],
  [1180, 746],
  [1024, 694],
  [744, 1133],
  [795, 760],
  [748, 670],
  [704, 702],
  [844, 390],
  [740, 360],
  [667, 375],
  [640, 360],
  [412, 839],
  [360, 640],
  [568, 320],
  [320, 568],
] as const;

for (const language of ['vi', 'en'] as const) {
  const questions = longestCoveredQuestions(SKILLS, language);
  for (let group = 0; group < FRAMES.length / 2; group += 1) {
    const frames = FRAMES.slice(group * 2, group * 2 + 2);
    test(`no words covered in the practice box, ${language}, frames ${group + 1}`, async ({
      page,
    }) => {
      await page.addInitScript(
        (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
        language,
      );
      await giveTheDeviceAVoice(page);
      await page.addInitScript(() => {
        const voice = (lang: string) => ({ lang, name: lang, localService: true });
        const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
        device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
      });
      await openAs(page, GRADE3_NAME);
      await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
      await waitDialogSettled(page);
      const found: string[] = [];
      for (const [width, height] of frames) {
        await page.setViewportSize({ width, height });
        for (const fault of await textCoveredFaults(page, questions))
          found.push(`${fault.where} ${language} ${width}x${height} ${fault.what} ${fault.px}px`);
      }
      expect(found, `${questions.length} questions, ${frames.length} frames`).toEqual([]);
    });
  }
}
