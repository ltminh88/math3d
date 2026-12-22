// Plays every picture question in the real practice dialog and measures each state a child can
// reach: a step asked, a wrong answer, its hints open, the finish. The clicks run inside the
// page, so some 1300 states take a few seconds and a spec can look at all of them on many
// frames, instead of at one pinned question.
import type { Page } from '@playwright/test';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';

export interface PictureState {
  /** Skill, tier and state, e.g. "sub-5digit 1: step 7 wrong". */
  name: string;
  asking: boolean;
  /** How far the whole dialog scrolls, px. */
  dialog: number;
  /** How far the picture and the words scroll beside the steps, px. */
  question: number;
  /** How far the steps scroll beside the picture, px. */
  steps: number;
  /** How much taller the step in hand is than the room it scrolls in, px. */
  stepTooTall: number;
  /** Question words covered by the close button, px of line height. */
  underClose: number;
  /** Px by which the way onward covers the words "stop for now". */
  nextOverStop: number;
  pictureWidth: number;
  /** Smallest number or word in the picture, px. */
  smallestLabel: number;
}

const MATH_SKILLS = SKILL_CATALOG.filter((skill) => skill.family !== 'english').map((s) => s.id);

export async function pictureStates(
  page: Page,
  skills: readonly string[] = MATH_SKILLS,
): Promise<PictureState[]> {
  return page.evaluate(async (skillIds) => {
    await document.fonts.ready;
    type Step = NonNullable<ReturnType<NonNullable<Window['__game']>['openPracticeItem']>>;
    const found: PictureState[] = [];
    const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
      ...root.querySelectorAll<HTMLElement>(selector),
    ];
    const part = (selector: string): HTMLElement => {
      const el = document.querySelector<HTMLElement>(`#dialog-content ${selector}`);
      if (!el) throw new Error(`${selector} missing`);
      return el;
    };
    const overflow = (el: HTMLElement) => Math.max(0, el.scrollHeight - el.clientHeight);

    const underClose = (): number => {
      const close = document.querySelector('#dialog > .dialog-close')?.getBoundingClientRect();
      const area = part('.daily-steps').getBoundingClientRect();
      let covered = 0;
      for (const el of all('#dialog-content :is(.kit-step-card__story, .kit-step__prompt)')) {
        const words = document.createRange();
        words.selectNodeContents(el);
        for (const line of close ? words.getClientRects() : []) {
          if (!close || line.bottom < area.top) continue;
          const across = Math.min(line.right, close.right) - Math.max(line.left, close.left);
          const down = Math.min(line.bottom, close.bottom) - Math.max(line.top, close.top);
          if (across > 1) covered = Math.max(covered, Math.round(down));
        }
      }
      return covered;
    };

    const nextOverStop = (): number => {
      const next = part('.daily-next').getBoundingClientRect();
      const stop = part('.daily-leave').getBoundingClientRect();
      const across = Math.min(next.right, stop.right) - Math.max(next.left, stop.left);
      const down = Math.min(next.bottom, stop.bottom) - Math.max(next.top, stop.top);
      return next.width > 0 && down > 0 ? Math.max(0, Math.round(across)) : 0;
    };

    const measure = (name: string, asking: boolean): void => {
      const content = document.getElementById('dialog-content') as HTMLElement;
      const steps = part('.daily-steps');
      const scene = part('.daily-scene');
      const picture = part('.daily-scene svg') as unknown as SVGSVGElement;
      const labels = [...picture.querySelectorAll('text')].filter((t) => t.textContent?.trim());
      const sizes = labels.map((label) => {
        const m = label.getScreenCTM();
        return (
          Number.parseFloat(getComputedStyle(label).fontSize) * Math.hypot(m?.a ?? 0, m?.b ?? 0)
        );
      });
      const room = getComputedStyle(steps).overflowY === 'auto' ? steps : content;
      const step = all('.kit-step:not(.kit-step--done)', steps)[0];
      found.push({
        name,
        asking,
        dialog: overflow(content),
        question: getComputedStyle(scene).display === 'contents' ? 0 : overflow(scene),
        steps: overflow(steps),
        stepTooTall: step ? Math.max(0, Math.round(step.offsetHeight - room.clientHeight)) : 0,
        underClose: underClose(),
        nextOverStop: nextOverStop(),
        pictureWidth: Math.round(picture.getBoundingClientRect().width),
        smallestLabel: Math.min(99, ...sizes),
      });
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
      } else {
        for (const tile of all('.kit-order__bank .kit-order__tile', row).reverse()) tile.click();
        all('.kit-order__done', row)[0]?.click();
      }
    };

    for (const id of skillIds)
      for (const tier of [1, 2, 3] as const) {
        const opened = window.__game?.openPracticeItem(id, 1, tier);
        if (!opened?.picture) continue;
        const rows = () => all('#dialog-content .kit-step');
        const done = (i: number) => rows()[i]?.classList.contains('kit-step--done') === true;
        const hint = part('.daily-hint') as HTMLButtonElement;
        for (const [i, step] of opened.steps.entries()) {
          // The last wrong try of a step can finish the whole question.
          if (done(i) || !part('.daily-next').hidden) continue;
          const row = rows()[i] as HTMLElement;
          const name = `${id} ${tier}: step ${i + 1}`;
          // The fullest order a child can take: wrong first, then every hint under the feedback,
          // then wrong again.
          measure(`${name} asked`, true);
          answer(row, step, false);
          if (!done(i)) measure(`${name} wrong`, false);
          for (let rung = 1; !hint.disabled && !done(i); rung += 1) {
            hint.click();
            measure(`${name} wrong, hint ${rung}`, false);
          }
          if (!done(i)) answer(row, step, false);
          if (!done(i)) measure(`${name} wrong twice`, false);
          if (!done(i)) answer(row, step, true);
          for (let tries = 0; tries < 6 && !done(i); tries += 1) answer(row, step, false);
          if (!done(i)) throw new Error(`${name}: no answer moved it on`);
        }
        measure(`${id} ${tier}: finished`, false);
      }
    return found;
  }, skills);
}
