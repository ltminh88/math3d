// The English questions of the daily practice, put one after the other into the open practice box
// the way the game draws them, so that a spec can look at every one of them within a minute.
import type { Page } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { WORKBOOK_ONLY_SKILL_PREFIX } from '../../src/learning/workbook-only-keys';
import { startPlaying } from './island-run-play-helpers';
import { expect, waitDialogSettled } from './legacy-live-save-fixtures';

const ENGLISH_SKILLS = SKILL_CATALOG.filter(
  ({ id, family }) => family === 'english' && !id.startsWith(WORKBOOK_ONLY_SKILL_PREFIX),
).map((skill) => skill.id);

/** Opens the practice box once the game's own way: it fetches the code and the styles. */
export async function openPracticeWithEnglish(page: Page): Promise<void> {
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'sk:en-pattern-this-is': { box: 5 } } as never),
  );
  await page.evaluate(() => document.getElementById('open-daily')?.click());
  await expect(page.locator('#dialog .english-widget')).toBeVisible();
  await waitDialogSettled(page);
}

/** Puts one question into the open box and leaves it there, not answered yet. */
export async function openEnglishQuestion(
  page: Page,
  question: { skillId: string; box: number; seed: number },
): Promise<void> {
  await page.evaluate(
    async ({ skillId, box, seed, randomSource }) => {
      const seeded = new Function(`return (${randomSource})`)() as typeof mulberry32;
      const loaded = performance
        .getEntriesByType('resource')
        .find((entry) => /english-daily-item-[^/]*\.js$/.test(entry.name));
      const daily = await import((loaded as PerformanceEntry).name);
      const content = document.getElementById('dialog-content') as HTMLElement;
      content.innerHTML = `<h2 id="dialog-title">Luyện tập hôm nay</h2>${daily.englishItemHtml(0, 15, null)}`;
      daily.mountEnglishDailyItem({
        skillId,
        box,
        isLast: false,
        rng: seeded(seed),
        seen: [],
        signal: new AbortController().signal,
        cb: { onAnswered() {}, onNext() {}, onLeave() {} },
      });
    },
    { ...question, randomSource: mulberry32.toString() },
  );
}

/** What was measured, and of which question: `kind (skill box seed) state`. */
type Named<T> = T & { name: string };

/** Runs in the page. Every question as asked, with its hints, and told or solved. */
async function askInPage<T extends object>(task: {
  skills: string[];
  randomSource: string;
  measureSource: string;
}): Promise<Named<T>[]> {
  const measure = new Function(`return (${task.measureSource})`)() as () => T;
  const seeded = new Function(`return (${task.randomSource})`)() as typeof mulberry32;
  const loaded = performance
    .getEntriesByType('resource')
    .find((entry) => /english-daily-item-[^/]*\.js$/.test(entry.name));
  if (!loaded) throw new Error('the English questions are not loaded');
  const daily = await import(loaded.name);
  const content = document.getElementById('dialog-content') as HTMLElement;
  const found: Named<T>[] = [];
  // A seed of its own for every question: the first number drawn decides the form.
  let seed = 0;
  for (const skillId of task.skills)
    for (const box of [1, 3, 5])
      for (let turn = 0; turn < 3; turn += 1) {
        seed += 1;
        const stop = new AbortController();
        content.innerHTML = `<h2 id="dialog-title">Luyện tập hôm nay · Câu 12/15</h2>${daily.englishItemHtml(11, 15, null)}`;
        const question = daily.mountEnglishDailyItem({
          skillId,
          box,
          isLast: false,
          rng: seeded(seed),
          seen: [],
          signal: stop.signal,
          cb: { onAnswered() {}, onNext() {}, onLeave() {} },
        });
        const kind = content.querySelector<HTMLElement>('.english-widget')?.dataset.kind;
        const note = (state: string) =>
          found.push({ ...measure(), name: `${kind} (${skillId} ${box} ${seed}) ${state}` });
        const hint = content.querySelector('.daily-hint') as HTMLButtonElement;
        const next = content.querySelector('.daily-next') as HTMLButtonElement;
        note('asked');
        for (let rung = 1; rung <= 3 && !hint.disabled && next.hidden; rung += 1) hint.click();
        if (next.hidden) note('with its hints');
        for (let tries = 0; tries < 4 && next.hidden; tries += 1)
          for (const answer of content.querySelectorAll<HTMLButtonElement>(
            '.english-choice-grid button, .kit-choices button',
          ))
            if (next.hidden) answer.click();
        if (!next.hidden) note('answered');
        question.destroy();
        stop.abort();
      }
  return found;
}

/**
 * Asks every English question and measures each state with a function of the spec, given as source:
 * it runs in the page. At least nine forms are seen, or the walk itself is broken.
 */
export async function walkEnglishQuestions<T extends object>(
  page: Page,
  measureSource: string,
): Promise<Named<T>[]> {
  const looks = (await page.evaluate(askInPage, {
    skills: ENGLISH_SKILLS,
    randomSource: mulberry32.toString(),
    measureSource,
  })) as Named<T>[];
  expect(looks.length, 'states looked at').toBeGreaterThan(1000);
  const kinds = [...new Set(looks.map((look) => look.name.split(' ')[0]))];
  expect(kinds.length, kinds.join(', ')).toBeGreaterThan(8);
  return looks;
}
