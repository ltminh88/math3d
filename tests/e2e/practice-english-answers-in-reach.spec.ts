// The daily practice box on the lowest phones held sideways and the smallest upright ones: every
// English question it can deal, as asked, answered wrong, with its hints and answered right. A day
// deals three of them at most, and one question per form had missed what a longer word or sentence
// does: the last row of answers lay under the hint, and nothing could be scrolled to bring it out.
import { type Page, test } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { WORKBOOK_ONLY_SKILL_PREFIX } from '../../src/learning/workbook-only-keys';
import { startPlaying } from './island-run-play-helpers';
import { type Reach, reachInPage } from './keys-a-finger-can-reach';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const FRAMES = [
  { width: 667, height: 331, notch: 0 },
  { width: 812, height: 325, notch: 50 },
  { width: 844, height: 340, notch: 47 },
  { width: 740, height: 359, notch: 0 },
  { width: 640, height: 330, notch: 0 },
  { width: 693, height: 320, notch: 49 },
  { width: 360, height: 640, notch: 0 },
] as const;

// The letter to trace keeps its size and is scrolled to: practice-dialog-trace-letter-landscape.
const ENGLISH_SKILLS = SKILL_CATALOG.filter(
  ({ id, family }) =>
    family === 'english' && !id.startsWith(WORKBOOK_ONLY_SKILL_PREFIX) && !id.includes('trace'),
).map((skill) => skill.id);
/** Enough random numbers for one question, from the game's own generator. */
const DRAWS = [1, 2, 3, 4, 5].map((seed) => {
  const next = mulberry32(seed * 7919);
  return Array.from({ length: 400 }, next);
});

interface Look extends Reach {
  kind: string;
  asks: string;
  state: string;
}

async function openPracticeWithEnglish(page: Page, lang: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'sk:en-pattern-this-is': { box: 5 } } as never),
  );
  // Once the game's own way: it fetches the code and the styles of the English questions.
  await page.evaluate(() => document.getElementById('open-daily')?.click());
  await expect(page.locator('#dialog .english-widget')).toBeVisible();
  await waitDialogSettled(page);
}

/** Mounts every question in the open dialog and looks at each state a child can reach. */
function askInPage({ skills, draws }: { skills: string[]; draws: number[][] }): Promise<Look[]> {
  return askAll();
  async function askAll(): Promise<Look[]> {
    await document.fonts.ready;
    // The module as the page loaded it, whatever name the build gave it.
    const loaded = performance
      .getEntriesByType('resource')
      .find((entry) => /english-daily-item-[^/]*\.js$/.test(entry.name));
    if (!loaded) throw new Error('the English questions are not loaded');
    const daily = await import(loaded.name);
    const reach = (window as unknown as { reach: () => Reach }).reach;
    const content = document.getElementById('dialog-content') as HTMLElement;
    // The longest heading the box can show.
    const title =
      document.documentElement.lang === 'en'
        ? 'Daily practice · Question 12 of 15'
        : 'Luyện tập hôm nay · Câu 12/15';
    const all = (selector: string, root: ParentNode = content) => [
      ...root.querySelectorAll<HTMLButtonElement>(selector),
    ];
    const named = (word: string) => (button: HTMLElement) =>
      button.getAttribute('aria-label') === word || button.textContent?.trim() === word;
    const check = () => all('.english-check')[0]?.click();
    const choose = (index: number) =>
      all(`.english-choice-grid [data-choice-index="${index}"]`)[0]?.click();
    const pair = (word: string, picture: string) => {
      const [words, pictures] = all('.english-pair-column');
      if (!words || !pictures) return;
      all('button', words).find(named(word))?.click();
      all('button', pictures).find(named(picture))?.click();
    };
    const order = (words: readonly string[]) => {
      for (const placed of all('.english-slots .english-tile')) placed.click();
      for (const word of words)
        all('.english-bank .english-tile')
          .find((tile) => !tile.disabled && named(word)(tile))
          ?.click();
      check();
    };
    const tick = (words: readonly string[]) => {
      for (const picture of all('.english-choice-grid [data-choice-index]'))
        if (
          picture.classList.contains('selected') !==
          words.includes(picture.getAttribute('aria-label') ?? '')
        )
          picture.click();
      check();
    };

    const looks: Look[] = [];
    const known = new Set<string>();
    for (const skill of skills)
      for (const box of [1, 5])
        for (const numbers of draws) {
          let at = 0;
          const stop = new AbortController();
          content.innerHTML = `<h2 id="dialog-title">${title}</h2>${daily.englishItemHtml(11, 15, null)}`;
          const mounted: { destroy(): void } = daily.mountEnglishDailyItem({
            skillId: skill,
            box,
            isLast: false,
            rng: () => numbers[at++ % numbers.length],
            seen: [],
            signal: stop.signal,
            cb: { onAnswered() {}, onNext() {}, onLeave() {} },
          });
          // biome-ignore lint/suspicious/noExplicitAny: the answer key has another shape per form
          const key = window.__game?.island.currentAnswer() as any;
          const asks = all('.english-question, .english-prompt, .english-sound-letter')
            .map((el) => el.textContent?.trim())
            .join(' | ');
          const answers = all('.english-widget button').map(
            (button) => button.getAttribute('aria-label') ?? button.textContent,
          );
          const same = `${key.kind} ${asks} ${answers.sort().join('/')}`;
          if (!known.has(same)) {
            known.add(same);
            const look = (state: string) => looks.push({ kind: key.kind, asks, state, ...reach() });
            const next = all('.daily-next')[0] as HTMLButtonElement;
            const hint = all('.daily-hint')[0] as HTMLButtonElement;
            look('asked');
            if (typeof key.index === 'number') choose(key.index === 0 ? 1 : 0);
            else if (key.kind === 'match-pairs') pair(key.pairs[0].word, key.pairs[1].word);
            else if (key.kind === 'order-words') order([...key.words].reverse());
            else if (key.kind === 'same-initial-sound')
              tick(answers.filter((word) => word && !key.words.includes(word)).slice(0, 1) as []);
            if (next.hidden) look('answered wrong');
            for (let rung = 0; rung < 2 && !hint.disabled && next.hidden; rung += 1) hint.click();
            if (next.hidden) look('with its hints');
            if (typeof key.index === 'number') choose(key.index);
            else if (key.kind === 'match-pairs') for (const { word } of key.pairs) pair(word, word);
            else if (key.kind === 'order-words') order(key.words);
            else if (key.kind === 'same-initial-sound') tick(key.words);
            for (let turn = 0; turn < 6 && next.hidden; turn += 1)
              await new Promise((done) => setTimeout(done, 5));
            if (!next.hidden) look('answered right');
          }
          mounted.destroy();
          stop.abort();
        }
    return looks;
  }
}

for (const lang of ['vi', 'en'])
  for (const { width, height, notch } of FRAMES)
    test(`every English answer is in reach at ${width}x${height}${notch ? ' beside a notch' : ''} (${lang})`, async ({
      page,
    }) => {
      await openPracticeWithEnglish(page, lang);
      await page.setViewportSize({ width, height });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: notch, right: notch, bottom: notch ? 21 : 0 },
      });
      await page.waitForTimeout(300);
      await page.evaluate(`window.reach = ${reachInPage.toString()}`);
      const looks = await page.evaluate(askInPage, { skills: ENGLISH_SKILLS, draws: DRAWS });
      expect(looks.length, 'states looked at').toBeGreaterThan(1500);
      const states = new Set(looks.map((look) => `${look.kind} ${look.state}`));
      expect(states.size, [...states].join(', ')).toBeGreaterThan(28);
      const faults = looks.flatMap(({ kind, asks, state, covered, hiddenWords, scrolls }) =>
        [
          ...covered.map((key) => `${key} cannot be touched`),
          ...hiddenWords,
          ...(scrolls > 1 ? [`scrolls ${scrolls} px`] : []),
        ].map((fault) => `${kind} "${asks}" ${state}: ${fault}`),
      );
      expect(faults.slice(0, 20), `${faults.length} faults`).toEqual([]);
    });
