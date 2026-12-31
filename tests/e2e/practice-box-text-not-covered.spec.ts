// No line of words in the practice dialog lies on another part of the card, in any
// state a child can reach. The questions are the longest real one of each answer kind
// for every skill — grade-3 maths without English and grade-1 maths —
// found over seeds 1–200 at all three tiers, in each language's own words.
import { test } from '@playwright/test';
import { GRADE1_ENTRIES } from '../../src/grade1/grade1-skill-entries';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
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
];

const FRAMES = [
  [1194, 834],
  [834, 1194],
  [1024, 694],
  [704, 702],
  [844, 390],
  [740, 360],
  [667, 375],
  [640, 360],
  [568, 320],
  [360, 640],
] as const;

for (const language of ['vi', 'en'] as const) {
  const questions = longestCoveredQuestions(SKILLS, language);
  for (const [width, height] of FRAMES) {
    test(`no words covered in the practice box, ${language}, ${width}x${height}`, async ({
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
      // The 3D scene behind the dialog is not measured; hiding its canvas keeps
      // the software renderer from eating the time the sweep needs.
      await page.evaluate(() => {
        for (const canvas of document.querySelectorAll('canvas'))
          (canvas as HTMLElement).style.visibility = 'hidden';
      });
      await page.setViewportSize({ width, height });
      const found = (await textCoveredFaults(page, questions)).map(
        (fault) => `${fault.where} ${language} ${width}x${height} ${fault.what} ${fault.px}px`,
      );
      expect(found, `${questions.length} questions`).toEqual([]);
    });
  }
}
