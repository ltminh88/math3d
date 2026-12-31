// No line of words in the practice dialog may lie on another part of the card: not on a
// line of another part, a button that is not its own, the hint frame, an order slot, a
// finished step's tick line, the speaker or the close button. Each line is shrunk by a
// fifth of its height at the top and the bottom first, so lines that merely stand close
// (a tall line box over the next) do not count; what is left must not overlap by over
// 1 px either way; a corner touch under 2 px (the close button is round) is let go.
// Words inside a picture (svg) are not lines of the card.
// Only what a child can see counts: in a low window the steps scroll inside the dialog, and a
// row scrolled out of that area is cut at its edge, not lying on the hint frame below it.
// The clicks run inside the page, as in practice-question-states.ts, so every state of
// hundreds of questions is measured in seconds.
import type { Page } from '@playwright/test';
import {
  arithmeticItemForSkill,
  isArithmeticSkill,
} from '../../src/arithmetic/arithmetic-item-for-skill';
import { promptRenderer as arithmeticWords } from '../../src/arithmetic/arithmetic-prompt-renderer';
import { dataItemForSkill, isDataSkill } from '../../src/data/data-item-for-skill';
import { promptRenderer as dataWords } from '../../src/data/data-prompt-renderer';
import { fractionItemForSkill, isFractionSkill } from '../../src/fractions/fraction-item-for-skill';
import { promptRenderer as fractionWords } from '../../src/fractions/fraction-prompt-renderer';
import { geometryItemForSkill, isGeometrySkill } from '../../src/geometry/geometry-item-for-skill';
import { promptRenderer as geometryWords } from '../../src/geometry/geometry-prompt-renderer';
import { grade1ItemForSkill, isGrade1Skill } from '../../src/grade1/grade1-item-for-skill';
import { renderGrade1Prompt } from '../../src/grade1/grade1-words';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { skillEntry } from '../../src/learning/skill-catalog';
import { isLengthSkill, lengthItemForSkill } from '../../src/measurement/length-item-for-skill';
import {
  isMeasurementSkill,
  measurementItemForSkill,
} from '../../src/measurement/measurement-item-for-skill';
import { promptRenderer as measurementWords } from '../../src/measurement/measurement-prompt-renderer';
import { isMoneySkill, moneyItemForSkill } from '../../src/money/money-item-for-skill';
import { promptRenderer as moneyWords } from '../../src/money/money-prompt-renderer';
import { isNumberSkill, numberItemForSkill } from '../../src/numbers/number-item-for-skill';
import { promptRenderer as numberWords } from '../../src/numbers/number-prompt-renderer';
import {
  isReasoningSkill,
  reasoningItemForSkill,
} from '../../src/reasoning/reasoning-item-for-skill';
import { renderPrompt as reasoningWords } from '../../src/reasoning/reasoning-strings';
import type { PromptRef } from '../../src/reasoning/reasoning-types';
import { isTimeSkill, timeItemForSkill } from '../../src/time/time-item-for-skill';
import { promptRenderer as timeWords } from '../../src/time/time-prompt-renderer';
import { vietItemForStage } from '../../src/viet1/viet-generators';
import { isVietSkill } from '../../src/viet1/viet-skill-entries';
import { renderVietPrompt } from '../../src/viet1/viet-strings';

export interface CoveredQuestion {
  skill: string;
  seed: number;
  tier: 1 | 2 | 3;
}

export interface CoveredFault {
  /** Skill, tier, seed and state, e.g. "sub-5digit:2:17 step 1 hint 2". */
  where: string;
  /** What lies on what, e.g. '"..." on the hint frame'. */
  what: string;
  /** How deep the overlap is, px (the smaller of across and down). */
  px: number;
}

export async function textCoveredFaults(
  page: Page,
  questions: CoveredQuestion[],
): Promise<CoveredFault[]> {
  return page.evaluate(async (asked) => {
    await document.fonts.ready;
    type Step = NonNullable<ReturnType<NonNullable<Window['__game']>['openPracticeItem']>>;
    const faults: CoveredFault[] = [];
    const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
      ...root.querySelectorAll<HTMLElement>(selector),
    ];
    // One measure reads the same ancestors hundreds of times; their style and edge
    // stand still while it runs, so each is read once per measure.
    const styleCache = new Map<HTMLElement, CSSStyleDeclaration>();
    const styleOf = (el: HTMLElement): CSSStyleDeclaration => {
      let style = styleCache.get(el);
      if (!style) {
        style = getComputedStyle(el);
        styleCache.set(el, style);
      }
      return style;
    };
    const edgeCache = new Map<HTMLElement, DOMRect>();
    const shown = (el: HTMLElement): boolean => {
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && styleOf(el).visibility !== 'hidden';
    };

    interface Line {
      text: string;
      part: string;
      el: HTMLElement;
      left: number;
      right: number;
      top: number;
      bottom: number;
    }
    interface Obstacle {
      name: string;
      el: HTMLElement;
      left: number;
      right: number;
      top: number;
      bottom: number;
    }

    /** The part of a box in sight: every scrolling or clipping parent cuts it. */
    const inSight = <T extends { left: number; right: number; top: number; bottom: number }>(
      el: HTMLElement,
      box: T,
    ): T | null => {
      const seenPart = { ...box };
      for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
        const { overflowX, overflowY } = styleOf(up);
        if (overflowX === 'visible' && overflowY === 'visible') continue;
        let edge = edgeCache.get(up);
        if (!edge) {
          edge = up.getBoundingClientRect();
          edgeCache.set(up, edge);
        }
        seenPart.left = Math.max(seenPart.left, edge.left);
        seenPart.right = Math.min(seenPart.right, edge.right);
        seenPart.top = Math.max(seenPart.top, edge.top);
        seenPart.bottom = Math.min(seenPart.bottom, edge.bottom);
      }
      return seenPart.right > seenPart.left && seenPart.bottom > seenPart.top ? seenPart : null;
    };
    /** The dialog brings the open step back into sight one frame after a hint takes room. */
    const settled = async (): Promise<void> => {
      const steps = document.querySelector('.daily-steps');
      if (!steps || steps.scrollHeight <= steps.clientHeight + 1) return;
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
    };

    const partOf = (el: HTMLElement, steps: HTMLElement[]): string => {
      const step = el.closest('.kit-step');
      if (step) return `step ${steps.indexOf(step as HTMLElement) + 1}`;
      if (el.closest('.daily-hint-area')) return 'the hint';
      if (el.closest('.feedback')) return 'the feedback';
      if (el.closest('.daily-footer')) return 'the footer';
      if (el.closest('.daily-next')) return 'the way onward';
      if (el.closest('.kit-step-card__story')) return 'the story';
      if (el.closest('.daily-scene')) return 'the picture words';
      return 'the heading';
    };

    const measure = async (where: string): Promise<void> => {
      await settled();
      styleCache.clear();
      edgeCache.clear();
      const dialog = document.getElementById('dialog') as HTMLElement;
      const steps = all('#dialog-content .kit-step');
      const lines: Line[] = [];
      const walker = document.createTreeWalker(dialog, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        const parent = (node as Text).parentElement;
        if (!/[\p{L}\p{N}✓]/u.test(text) || !parent) continue;
        if (parent.closest('svg, .kit-sr-only')) continue;
        if (!shown(parent)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.width <= 0 || rect.height <= 0) continue;
          const shrink = rect.height / 5;
          const line = inSight(parent, {
            text: text.trim().replace(/\s+/g, ' ').slice(0, 40),
            part: partOf(parent, steps),
            el: parent,
            left: rect.left,
            right: rect.right,
            top: rect.top + shrink,
            bottom: rect.bottom - shrink,
          });
          if (line) lines.push(line);
        }
      }
      const obstacles: Obstacle[] = [];
      const add = (name: string, el: HTMLElement | null): void => {
        if (!el || !shown(el)) return;
        const { left, right, top, bottom } = el.getBoundingClientRect();
        const obstacle = inSight(el, { name, el, left, right, top, bottom });
        if (obstacle) obstacles.push(obstacle);
      };
      for (const button of all('button', dialog)) {
        const name = button.classList.contains('kit-question-speaker')
          ? 'the speaker'
          : button.classList.contains('dialog-close')
            ? 'the close button'
            : `the button "${button.textContent?.trim().replace(/\s+/g, ' ').slice(0, 24)}"`;
        add(name, button);
      }
      add('the hint frame', dialog.querySelector('.daily-hint-area'));
      for (const slot of all('.kit-order__slot', dialog)) add('an order slot', slot);
      for (const done of all('.kit-step__answer', dialog)) add('a finished step tick line', done);

      const overlap = (
        a: { left: number; right: number; top: number; bottom: number },
        b: { left: number; right: number; top: number; bottom: number },
      ): number => {
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        const depth = Math.min(across, down);
        return across > 1 && down > 1 && depth >= 2 ? Math.round(depth) : 0;
      };
      const seen = new Set<string>();
      const report = (what: string, px: number): void => {
        const key = `${where}|${what}`;
        if (seen.has(key)) return;
        seen.add(key);
        faults.push({ where, what, px });
      };
      const sorted = [...lines].sort((a, b) => a.top - b.top);
      for (let i = 0; i < sorted.length; i += 1) {
        const line = sorted[i] as Line;
        for (let j = i + 1; j < sorted.length; j += 1) {
          const other = sorted[j] as Line;
          if (other.top >= line.bottom - 1) break;
          if (line.part === other.part) continue;
          const px = overlap(line, other);
          if (px) report(`"${line.text}" (${line.part}) on "${other.text}" (${other.part})`, px);
        }
        for (const obstacle of obstacles) {
          // A line inside a button, the hint frame, a slot or a tick line is its own words.
          if (obstacle.el.contains(line.el)) continue;
          const px = overlap(line, obstacle);
          if (px) report(`"${line.text}" (${line.part}) on ${obstacle.name}`, px);
        }
      }
    };

    const choiceAt = new Map<HTMLElement, number>();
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
        const buttons = all('.kit-choices button', row);
        const named = buttons.findIndex(
          (button) =>
            button.textContent?.trim() === step.label.trim() ||
            button.getAttribute('aria-label')?.trim() === step.label.trim(),
        );
        const at = named >= 0 ? named : (choiceAt.get(row) ?? 0);
        buttons[right ? at : (at + 1) % buttons.length]?.click();
      } else if (step.kind === 'multi') {
        const picks = all('[data-choice]', row).filter(
          (button) => step.ids.includes(button.dataset.choice ?? '') === right,
        );
        for (const pick of right ? picks : picks.slice(0, 1)) pick.click();
        all('.kit-multi__done', row)[0]?.click();
        if (!right) picks[0]?.click();
      } else if (step.kind === 'match') {
        for (const tied of all('.kit-match__left.paired', row)) tied.click();
        const partners = all('.kit-match__right', row);
        for (const [i, tile] of all('.kit-match__left', row).entries()) {
          tile.click();
          partners[step.pairs[right ? i : (i + 1) % step.pairs.length] as number]?.click();
        }
        all('.kit-match__done', row)[0]?.click();
      } else if (step.kind === 'set-clock') {
        const turn = (hand: string) => all(`[data-clock="${hand}-plus"]`, row)[0]?.click();
        const shownTime = () => all('.kit-clock-setter__readout', row)[0]?.textContent ?? '';
        const minutes = `:${String(step.m).padStart(2, '0')}`;
        for (let i = 0; right && i < step.h % 12; i += 1) turn('hour');
        for (let i = 0; right && i < 60 && !shownTime().includes(minutes); i += 1) turn('minute');
        all('.kit-clock-setter__done', row)[0]?.click();
      } else {
        const tiles = all('.kit-order__bank .kit-order__tile', row);
        const spare = tiles.findIndex((_, at) => !step.answer.includes(at));
        const order = right
          ? step.answer
          : spare >= 0
            ? [spare, ...step.answer.slice(1)]
            : [...step.answer.slice(1), step.answer[0] as number];
        for (const at of order) tiles[at]?.click();
        all('.kit-order__done', row)[0]?.click();
      }
    };

    for (const { skill, seed, tier } of asked) {
      const at = `${skill}:${tier}:${seed}`;
      const rows = () => all('#dialog-content .kit-step');
      const done = (i: number) => rows()[i]?.classList.contains('kit-step--done') === true;
      // The hint ladder carries over from step to step, so each step is reached on a
      // fresh opening: the steps before it answered right, no hint spent on them.
      const first = window.__game?.openPracticeItem(skill, seed, tier);
      if (!first) throw new Error(`${at} did not open`);
      for (const [i, step] of first.steps.entries()) {
        const opened = window.__game?.openPracticeItem(skill, seed, tier);
        if (!opened) throw new Error(`${at} did not reopen`);
        let hintButton = document.querySelector('.daily-hint') as HTMLButtonElement;
        let hintArea = document.querySelector('.daily-hint-area') as HTMLElement;
        let next = document.querySelector('.daily-next') as HTMLElement;
        for (let before = 0; before < i; before += 1) {
          answer(
            rows()[before] as HTMLElement,
            opened.steps[before] as Step['steps'][number],
            true,
          );
          for (let tries = 0; tries < 6 && !done(before); tries += 1)
            answer(
              rows()[before] as HTMLElement,
              opened.steps[before] as Step['steps'][number],
              false,
            );
          if (!done(before)) throw new Error(`${at} step ${before + 1}: not done on the way`);
        }
        const name = `${at} step ${i + 1}`;
        if (step.kind === 'choice') {
          const buttons = all('.kit-choices button', rows()[i] as HTMLElement);
          const named = buttons.some(
            (button) =>
              button.textContent?.trim() === step.label.trim() ||
              button.getAttribute('aria-label')?.trim() === step.label.trim(),
          );
          if (!named) {
            // A picture button carries no words to match: learn the right one by
            // trying each on a fresh opening, then open the question again.
            let found = -1;
            for (let atButton = 0; atButton < buttons.length && found < 0; atButton += 1) {
              window.__game?.openPracticeItem(skill, seed, tier);
              for (let before = 0; before < i; before += 1)
                answer(
                  rows()[before] as HTMLElement,
                  opened.steps[before] as Step['steps'][number],
                  true,
                );
              all('.kit-choices button', rows()[i] as HTMLElement)[atButton]?.click();
              if (done(i)) found = atButton;
            }
            if (found < 0) throw new Error(`${name}: no choice finished the step`);
            window.__game?.openPracticeItem(skill, seed, tier);
            for (let before = 0; before < i; before += 1)
              answer(
                rows()[before] as HTMLElement,
                opened.steps[before] as Step['steps'][number],
                true,
              );
            choiceAt.set(rows()[i] as HTMLElement, found);
            hintButton = document.querySelector('.daily-hint') as HTMLButtonElement;
            hintArea = document.querySelector('.daily-hint-area') as HTMLElement;
            next = document.querySelector('.daily-next') as HTMLElement;
          }
        }
        if (done(i) || !next.hidden || rows().length !== i + 1)
          throw new Error(`${name}: asked state not reached`);
        await measure(`${name} asked`);
        for (let rung = 1; rung <= 3; rung += 1) {
          if (hintButton.disabled) throw new Error(`${name}: hint ${rung} not offered`);
          hintButton.click();
          if (hintArea.hidden || !hintArea.textContent?.trim())
            throw new Error(`${name}: hint ${rung} did not open`);
          if (rung === 3 && !hintButton.disabled)
            throw new Error(`${name}: hint 3 did not spend the ladder`);
          await measure(`${name} hint ${rung}`);
        }
        answer(rows()[i] as HTMLElement, step, false);
        if (done(i)) throw new Error(`${name}: a wrong answer finished the step`);
        if (hintArea.hidden) throw new Error(`${name}: wrong answer closed the hint`);
        await measure(`${name} wrong with the hint open`);
        answer(rows()[i] as HTMLElement, step, true);
        for (let tries = 0; tries < 6 && !done(i); tries += 1)
          answer(rows()[i] as HTMLElement, step, false);
        if (!done(i)) throw new Error(`${name}: no answer moved it on`);
        await measure(`${name} done`);
        if (i === opened.steps.length - 1) {
          if (next.hidden) throw new Error(`${at}: finished state not reached`);
          await measure(`${at} finished`);
        }
      }
    }
    return faults;
  }, questions);
}

const FAMILY_WORDS: Record<string, (prompt: PromptRef) => string> = Object.fromEntries(
  [
    arithmeticWords,
    dataWords,
    fractionWords,
    geometryWords,
    measurementWords,
    moneyWords,
    numberWords,
    timeWords,
  ].flatMap((renderer) => renderer.families.map((family) => [family, renderer.renderPrompt])),
);

/**
 * The longest real question of each answer kind of each skill, by the words on the
 * card, over seeds 1–200 at all three tiers. The generators are called family by
 * family, as itemForSkill does, because that dispatcher also pulls in the picture
 * sheets, which a spec running in Node cannot load.
 */
export function longestCoveredQuestions(
  skills: string[],
  language: 'vi' | 'en',
): CoveredQuestion[] {
  setLanguage(language);
  const longest = new Map<string, { letters: number; question: CoveredQuestion }>();
  for (const skill of skills) {
    const render = isGrade1Skill(skill)
      ? renderGrade1Prompt
      : isVietSkill(skill)
        ? renderVietPrompt
        : (FAMILY_WORDS[skillEntry(skill)?.family ?? ''] ?? reasoningWords);
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 200; seed += 1) {
        const rng = mulberry32(seed);
        const item = isGrade1Skill(skill)
          ? grade1ItemForSkill(skill, rng, tier)
          : isVietSkill(skill)
            ? vietItemForStage(Number(skill.replace('viet1-stage', '')), rng, tier, { voice: true })
            : isReasoningSkill(skill)
              ? reasoningItemForSkill(skill, rng, tier)
              : isGeometrySkill(skill)
                ? geometryItemForSkill(skill, rng, tier)
                : isLengthSkill(skill)
                  ? lengthItemForSkill(skill, rng, tier)
                  : isMeasurementSkill(skill)
                    ? measurementItemForSkill(skill, rng, tier)
                    : isNumberSkill(skill)
                      ? numberItemForSkill(skill, rng, tier)
                      : isArithmeticSkill(skill)
                        ? arithmeticItemForSkill(skill, rng, tier)
                        : isFractionSkill(skill)
                          ? fractionItemForSkill(skill, rng, tier)
                          : isTimeSkill(skill)
                            ? timeItemForSkill(skill, rng, tier)
                            : isMoneySkill(skill)
                              ? moneyItemForSkill(skill, rng, tier)
                              : isDataSkill(skill)
                                ? dataItemForSkill(skill, rng, tier)
                                : (() => {
                                    throw new Error(`no generator for ${skill}`);
                                  })();
        const words = [render(item.story)];
        for (const step of item.steps) {
          words.push(render(step.prompt));
          if (step.kind === 'choice' || step.kind === 'multi')
            words.push(...step.options.map((option) => render(option.label)));
          else if (step.kind === 'verdict') words.push(render(step.statement));
          else if (step.kind === 'order') words.push(...step.tiles.map(render));
          else if (step.kind === 'match')
            words.push(...step.left.map(render), ...step.right.map((one) => render(one.label)));
        }
        const letters = words.join('').length;
        const kind = item.steps.map((step) => step.kind).join('+');
        const key = `${skill}|${kind}`;
        if (letters > (longest.get(key)?.letters ?? 0))
          longest.set(key, { letters, question: { skill, seed, tier } });
      }
  }
  setLanguage('vi');
  return [...longest.values()].map((one) => one.question);
}
