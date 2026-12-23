// Plays every maths question in the real practice dialog and measures each state a child can
// reach: a step asked, a wrong answer, its hints open, the finish. The clicks run inside the
// page, so thousands of states take a few seconds and a spec can look at all of them on many
// frames, instead of at one pinned question.
import type { Page } from '@playwright/test';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';

export interface QuestionState {
  /** Skill, tier and state, e.g. "sub-5digit 1: step 7 wrong". */
  name: string;
  asking: boolean;
  /** How far the whole dialog scrolls, px. */
  dialog: number;
  /** How much taller the dialog may still grow before it has to scroll, px. */
  spare: number;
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
  /** How far below its tick the answer of a finished step starts, px. */
  answerUnderTick: number;
  /** Smallest number or word in the picture, px; 99 when it has none. */
  smallestLabel: number;
  smallButtons: number;
  smallText: number;
  overlaps: number;
  sample: string;
}

const MATH_SKILLS = SKILL_CATALOG.filter((skill) => skill.family !== 'english').map((s) => s.id);

/** The states of the questions that show a picture, or of those that ask in words alone. */
export async function questionStates(
  page: Page,
  asks: 'with a picture' | 'in words',
): Promise<QuestionState[]> {
  const task = { skillIds: MATH_SKILLS, withPicture: asks === 'with a picture' };
  return page.evaluate(async ({ skillIds, withPicture }) => {
    await document.fonts.ready;
    type Step = NonNullable<ReturnType<NonNullable<Window['__game']>['openPracticeItem']>>;
    const found: QuestionState[] = [];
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

    const answerUnderTick = (): number => {
      let under = 0;
      for (const answer of all('#dialog-content .kit-step__answer')) {
        const texts = document.createTreeWalker(answer, NodeFilter.SHOW_TEXT);
        // The first letter is the tick, the next one that is no space starts the answer.
        const middles: number[] = [];
        while (middles.length < 2 && texts.nextNode()) {
          const text = texts.currentNode as Text;
          for (let i = 0; i < text.length && middles.length < 2; i += 1) {
            if (!text.data[i]?.trim()) continue;
            const letter = document.createRange();
            letter.setStart(text, i);
            letter.setEnd(text, i + 1);
            const { top, bottom } = letter.getBoundingClientRect();
            middles.push((top + bottom) / 2);
          }
        }
        under = Math.max(under, Math.round((middles[1] ?? 0) - (middles[0] ?? 0)));
      }
      return under;
    };

    const measure = (name: string, asking: boolean): void => {
      const dialog = document.getElementById('dialog') as HTMLElement;
      const content = document.getElementById('dialog-content') as HTMLElement;
      const steps = part('.daily-steps');
      const scene = part('.daily-scene');
      if (withPicture !== (scene.querySelector('svg') !== null))
        throw new Error(`${name}: picture ${withPicture ? 'missing' : 'not expected'}`);
      const labels = [...scene.querySelectorAll('text')].filter((t) => t.textContent?.trim());
      const sizes = labels.map((label) => {
        const m = label.getScreenCTM();
        return (
          Number.parseFloat(getComputedStyle(label).fontSize) * Math.hypot(m?.a ?? 0, m?.b ?? 0)
        );
      });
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
      const room = getComputedStyle(steps).overflowY === 'auto' ? steps : content;
      const step = all('.kit-step:not(.kit-step--done)', steps)[0];
      found.push({
        name,
        asking,
        dialog: overflow(content),
        spare: Number.parseFloat(getComputedStyle(dialog).maxHeight) - dialog.offsetHeight,
        question: getComputedStyle(scene).display === 'contents' ? 0 : overflow(scene),
        steps: overflow(steps),
        stepTooTall: step ? Math.max(0, Math.round(step.offsetHeight - room.clientHeight)) : 0,
        underClose: underClose(),
        nextOverStop: nextOverStop(),
        answerUnderTick: answerUnderTick(),
        smallestLabel: Math.min(99, ...sizes),
        smallButtons,
        smallText,
        overlaps,
        sample: samples.join(' '),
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
  }, task);
}
