// Asks every question of a level that asks on a step card (garden, number fort, market, workshop,
// cave) and tells what in its panel moves, shrinks or gets lost: with each hint, after a wrong answer
// and at each next step. Used in Chrome's engine and in Safari's.
import type { Page } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect } from './legacy-live-save-fixtures';

export const STEP_CARD_PANELS = ['garden', 'numberfort', 'market', 'workshop', 'cave'];

/** A third of a key: a finger over the middle of one still lies on it. Only a long remark comes near
    it, everything else stands still. */
const HARDLY_MOVED = 15;

export interface Asked {
  asked: number;
  faults: string[];
}

export async function openStepCardLevel(page: Page, lang: string, level: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', 'valley', ...STEP_CARD_PANELS],
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

/** The faults of every question of `level` on a screen of this size. */
export async function askEveryQuestion(
  page: Page,
  level: string,
  [width, height]: readonly [number, number],
): Promise<Asked> {
  await page.setViewportSize({ width, height });
  // Safari's engine lays a panel out anew some 150 ms after the size changed.
  await page.waitForTimeout(300);
  return page.evaluate(askInPage, { level, far: HARDLY_MOVED });
}

function askInPage({ level, far }: { level: string; far: number }): Asked {
  const hook = window.__levelSweep;
  const panel = document.querySelector<HTMLElement>(`.${level}-panel`);
  if (!hook || !panel) throw new Error(`the ${level} cannot be asked`);
  const all = (selector: string) => [...panel.querySelectorAll<HTMLElement>(selector)];
  const inStep = (selector: string) => all(`.kit-step:last-child ${selector}`);
  const answers = () => inStep('button').filter((button) => button.offsetHeight > 0);
  const foot = () => Math.max(...answers().map((key) => key.getBoundingClientRect().bottom));
  const picture = () =>
    Math.max(
      0,
      ...all('svg, [data-keeps-answers], .workshop-tiles').map(
        (el) => el.getBoundingClientRect().height,
      ),
    );
  const press = (button: HTMLElement | undefined) => button?.click();
  type Step = ReturnType<typeof hook.present>[number];
  /** Answers a step; false for the kinds that a hint moves like any other but that take many taps. */
  const answer = (step: Step, right: boolean): boolean => {
    if (step.kind === 'number') {
      for (const digit of String(right ? step.answer : step.answer + 1))
        press(answers().find((key) => key.textContent === digit));
      press(inStep('.kit-pad__key--ok')[0]);
    } else if (step.kind === 'multi') {
      const wrong = step.all.length > step.ids.length ? step.all : step.all.slice(1);
      for (const id of right ? step.ids : wrong) press(inStep(`[data-choice="${id}"]`)[0]);
      press(inStep('.kit-multi__done')[0]);
    } else if (step.kind === 'verdict')
      press(inStep(`[data-verdict="${right ? step.answer : !step.answer}"]`)[0]);
    else if (step.kind === 'choice')
      press(inStep('.kit-choices button')[right ? step.index : step.index === 0 ? 1 : 0]);
    else return false;
    return true;
  };
  /** Takes back what a wrong try of a choose-several step left chosen. */
  const clear = () => {
    for (const chosen of inStep('[data-choice][aria-pressed="true"]')) press(chosen);
  };

  const faults: string[] = [];
  let asked = 0;
  /** Remembers where the answers of the step in hand stand; the function it returns compares. */
  const watch = (question: string) => {
    const key = answers()[0] as HTMLElement;
    const place = key.getBoundingClientRect();
    const height = picture();
    return (when: string, says: string) => {
      const now = key.getBoundingClientRect();
      const by = Math.max(Math.abs(now.left - place.left), Math.abs(now.top - place.top));
      const name = `${question}, ${when}`;
      if (!key.isConnected) faults.push(`${name}: the answers are gone`);
      else if (by > far) faults.push(`${name}: the answers moved by ${Math.round(by)} px`);
      // Where the panel is as high as the screen allows, the picture makes room for the hint.
      const shrunk = height - picture();
      if (shrunk > height / 4)
        faults.push(`${name}: the picture lost ${Math.round(shrunk)} of ${Math.round(height)} px`);
      const hidden = panel.scrollHeight - panel.clientHeight;
      if (hidden > 1) faults.push(`${name}: the panel scrolls ${hidden} px`);
      const words = all(says)[0];
      if (!words?.textContent || !words.offsetHeight) faults.push(`${name}: no words in sight`);
    };
  };
  for (const skill of hook.skills)
    for (const tier of [1, 2, 3] as const) {
      const [step] = hook.present(skill, 1, tier);
      if (!step || !answers()[0]) continue;
      asked += 1;
      const look = watch(`${skill} t${tier}`);
      const hint = document.querySelector<HTMLButtonElement>(`.${level}-hint-button`);
      for (let rung = 1; hint && !hint.disabled && rung <= 3; rung++) {
        hint.click();
        look(`hint ${rung}`, '.hint-area');
      }
      if (answer(step, false)) look('answered wrong', '.feedback');

      const steps = hook.present(skill, 1, tier);
      let floor = foot();
      for (const [i, one] of steps.entries()) {
        if (i > 0) {
          const lookAgain = watch(`${skill} t${tier}, step ${i + 1}`);
          if (answer(one, false)) lookAgain('answered wrong', '.feedback');
          clear();
        }
        if (!answer(one, true) || !answers().length) break;
        const moved = Math.abs(foot() - floor);
        if (moved > far)
          faults.push(
            `${skill} t${tier}, step ${i + 2}: the answers moved by ${Math.round(moved)} px`,
          );
        floor = foot();
      }
    }
  return { asked, faults };
}
