// Extra measurements only the tall-phone practice spec needs, kept out of the shared
// practice-question-states helper. The shared sweep cannot be hooked mid-state, so this
// replays the same seeded questions in the same order, measures the extras at the same
// moments, and merges them onto the shared states after checking the names line up.
import type { Page } from '@playwright/test';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { type QuestionState, questionStates } from './practice-question-states';

export interface QuestionStateExtras {
  /** Visible buttons under 44 px in either direction. */
  smallButtons: number;
  /** Visible words set under 12.5 px. */
  smallText: number;
  /** Dialog parts lying over one another. */
  overlaps: number;
  /** First few offenders, for the failure message. */
  sample: string;
}

const MATH_SKILLS = SKILL_CATALOG.filter((skill) => skill.family !== 'english').map((s) => s.id);

type NamedExtras = QuestionStateExtras & { name: string };

async function questionStateExtras(
  page: Page,
  asks: 'with a picture' | 'in words',
): Promise<NamedExtras[]> {
  const task = { skillIds: MATH_SKILLS, withPicture: asks === 'with a picture' };
  return page.evaluate(async ({ skillIds, withPicture }) => {
    await document.fonts.ready;
    type Step = NonNullable<ReturnType<NonNullable<Window['__game']>['openPracticeItem']>>;
    const found: NamedExtras[] = [];
    const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
      ...root.querySelectorAll<HTMLElement>(selector),
    ];
    const part = (selector: string): HTMLElement => {
      const el = document.querySelector<HTMLElement>(`#dialog-content ${selector}`);
      if (!el) throw new Error(`${selector} missing`);
      return el;
    };

    const measure = (name: string): void => {
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return r.width > 0 &&
          r.height > 0 &&
          style.display !== 'none' &&
          style.visibility !== 'hidden'
          ? r
          : null;
      };
      let smallButtons = 0;
      let smallText = 0;
      const samples: string[] = [];
      for (const button of all('#dialog button')) {
        const r = visible(button);
        if (r && (r.width < 43.5 || r.height < 43.5)) {
          smallButtons += 1;
          if (samples.length < 3)
            samples.push(`btn ${button.className} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      }
      for (const el of all('#dialog-content *')) {
        if (el.closest('svg')) continue;
        const own = [...el.childNodes].some(
          (n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0,
        );
        if (!own || !visible(el)) continue;
        const size = Number.parseFloat(getComputedStyle(el).fontSize);
        if (size > 0 && size < 12.5) {
          smallText += 1;
          if (samples.length < 3) samples.push(`text ${el.className} ${size}px`);
        }
      }
      const parts = all(
        '#dialog-content :is(.kit-step-card__story, .daily-scene svg, .daily-steps, .hint-area, .feedback, .daily-footer), #dialog > .dialog-close',
      ).flatMap((el) => {
        const r = visible(el);
        return r ? [{ el, r }] : [];
      });
      let overlaps = 0;
      parts.forEach((a, i) => {
        for (const b of parts.slice(i + 1)) {
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (w > 2 && h > 3) {
            overlaps += 1;
            if (samples.length < 3)
              samples.push(
                `over ${a.el.className}|${b.el.className} ${Math.round(w)}x${Math.round(h)}`,
              );
          }
        }
      });
      found.push({ name, smallButtons, smallText, overlaps, sample: samples.join(' ') });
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
          // The fullest order a child can take: wrong first, then every hint under the feedback,
          // then wrong again.
          measure(`${name} asked`);
          answer(row, step, false);
          if (!done(i)) measure(`${name} wrong`);
          for (let rung = 1; !hint.disabled && !done(i); rung += 1) {
            hint.click();
            measure(`${name} wrong, hint ${rung}`);
          }
          if (!done(i)) answer(row, step, false);
          if (!done(i)) measure(`${name} wrong twice`);
          if (!done(i)) answer(row, step, true);
          for (let tries = 0; tries < 6 && !done(i); tries += 1) answer(row, step, false);
          if (!done(i)) throw new Error(`${name}: no answer moved it on`);
        }
        measure(`${id} ${tier}: finished`);
      }
    return found;
  }, task);
}

/** The shared question states with the tall-phone extras measured on a replay of them. */
export async function questionStatesWithExtras(
  page: Page,
  asks: 'with a picture' | 'in words',
): Promise<(QuestionState & QuestionStateExtras)[]> {
  const states = await questionStates(page, asks);
  const extras = await questionStateExtras(page, asks);
  const apart = states.findIndex((state, i) => extras[i]?.name !== state.name);
  if (apart !== -1 || extras.length !== states.length)
    throw new Error(
      `extras replay diverged at ${apart}: ${states[apart]?.name} vs ${extras[apart]?.name} ` +
        `(${states.length} states, ${extras.length} extras)`,
    );
  return states.map((state, i) => ({ ...state, ...(extras[i] as NamedExtras) }));
}
