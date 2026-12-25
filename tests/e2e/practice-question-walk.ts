// Walks every question of the practice dialog through the fullest states a child can reach and
// measures each one with a function the caller sends along. practice-question-states looks at a
// fixed set of things at the same moments; this one is for a spec that looks at something else.
import type { Page } from '@playwright/test';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';

const MATH_SKILLS = SKILL_CATALOG.filter((skill) => skill.family !== 'english').map((s) => s.id);

/**
 * `measureSource` is the source of a function without arguments that stands alone in the page. It
 * may wait, for instance until the page has laid itself out again.
 */
export async function walkPracticeQuestions<T>(
  page: Page,
  asks: 'with a picture' | 'in words',
  measureSource: string,
): Promise<(T & { name: string })[]> {
  const task = { skillIds: MATH_SKILLS, withPicture: asks === 'with a picture', measureSource };
  const states = await page.evaluate(async ({ skillIds, withPicture, measureSource: source }) => {
    await document.fonts.ready;
    type Step = NonNullable<ReturnType<NonNullable<Window['__game']>['openPracticeItem']>>;
    const measure = new Function(`return (${source})`)() as () => unknown;
    const found: { name: string }[] = [];
    const note = async (name: string): Promise<void> => {
      found.push({ ...((await measure()) as object), name });
    };
    const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
      ...root.querySelectorAll<HTMLElement>(selector),
    ];
    const part = (selector: string): HTMLElement => {
      const el = document.querySelector<HTMLElement>(`#dialog-content ${selector}`);
      if (!el) throw new Error(`${selector} missing`);
      return el;
    };

    /** Answers the row; a wrong answer takes one tap too few, too many or in the wrong order. */
    const answer = (row: HTMLElement, step: Step['steps'][number], right: boolean): void => {
      const press = (text: string) =>
        all('button', row)
          .find((button) => button.textContent?.trim() === text)
          ?.click();
      if (step.kind === 'number') {
        for (const digit of String(step.answer + (right ? 0 : 1))) press(digit);
        all('.kit-pad__key--ok', row)[0]?.click();
      } else if (step.kind === 'verdict') {
        all(`[data-verdict="${step.answer === right}"]`, row)[0]?.click();
      } else if (step.kind === 'choice') {
        all('.kit-choices button', row)
          .find((button) => (button.textContent?.trim() === step.label.trim()) === right)
          ?.click();
      } else if (step.kind === 'multi') {
        const picks = all('[data-choice]', row).filter(
          (button) => step.ids.includes(button.dataset.choice ?? '') === right,
        );
        for (const pick of right ? picks : picks.slice(0, 1)) pick.click();
        all('.kit-multi__done', row)[0]?.click();
        if (!right) picks[0]?.click();
      } else if (step.kind === 'match') {
        // A tap on a tile tied by the last try unties it.
        for (const tied of all('.kit-match__left.paired', row)) tied.click();
        const partners = all('.kit-match__right', row);
        for (const [i, tile] of all('.kit-match__left', row).entries()) {
          tile.click();
          partners[step.pairs[right ? i : (i + 1) % step.pairs.length] as number]?.click();
        }
        all('.kit-match__done', row)[0]?.click();
      } else if (step.kind === 'set-clock') {
        // The hands start at twelve, which is never the time asked for.
        const turn = (hand: string) => all(`[data-clock="${hand}-plus"]`, row)[0]?.click();
        const shown = () => all('.kit-clock-setter__readout', row)[0]?.textContent ?? '';
        const minutes = `:${String(step.m).padStart(2, '0')}`;
        for (let i = 0; right && i < step.h % 12; i += 1) turn('hour');
        for (let i = 0; right && i < 60 && !shown().includes(minutes); i += 1) turn('minute');
        all('.kit-clock-setter__done', row)[0]?.click();
      } else {
        for (const tile of all('.kit-order__bank .kit-order__tile', row).reverse()) tile.click();
        all('.kit-order__done', row)[0]?.click();
      }
    };

    for (const id of skillIds)
      for (const tier of [1, 2, 3] as const) {
        const opened = window.__game?.openPracticeItem(id, 1, tier);
        if (!opened || (opened.picture !== null) !== withPicture) continue;
        const rows = () => all('#dialog-content .kit-step');
        const done = (i: number) => rows()[i]?.classList.contains('kit-step--done') === true;
        const hint = part('.daily-hint') as HTMLButtonElement;
        for (const [i, step] of opened.steps.entries()) {
          // The last wrong try of a step can finish the whole question.
          if (done(i) || !part('.daily-next').hidden) continue;
          const row = rows()[i] as HTMLElement;
          const name = `${id} ${tier}: step ${i + 1}`;
          // Wrong first, then every hint under the feedback, then wrong again.
          await note(`${name} asked`);
          answer(row, step, false);
          if (!done(i)) await note(`${name} wrong`);
          for (let rung = 1; !hint.disabled && !done(i); rung += 1) {
            hint.click();
            await note(`${name} wrong, hint ${rung}`);
          }
          if (!done(i)) answer(row, step, false);
          if (!done(i)) await note(`${name} wrong twice`);
          if (!done(i)) answer(row, step, true);
          for (let tries = 0; tries < 6 && !done(i); tries += 1) answer(row, step, false);
          if (!done(i)) throw new Error(`${name}: no answer moved it on`);
        }
        await note(`${id} ${tier}: finished`);
      }
    return found;
  }, task);
  return states as (T & { name: string })[];
}
