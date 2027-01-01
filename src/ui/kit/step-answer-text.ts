// The right answer of a step as words, for the tick line a settled step leaves behind.
import { formatNumber } from '../../numbers/numbers-format';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { digitalText } from '../../time/time-ranges';
import { renderTimePrompt } from '../../time/time-strings';
import { joinSyllable, TONE_NAMES, type Tone } from '../../viet1/syllable';
import { setExpressionText } from './expression-spans';
import { tk } from './ui-kit-strings';

export const answerText = (step: ReasoningStep, renderPrompt: (p: PromptRef) => string): string => {
  // A step that carries the whole word or sentence it taught settles on that.
  if ((step.kind === 'choice' || step.kind === 'order') && step.solved)
    return renderPrompt(step.solved);
  if (step.kind === 'number')
    return step.unit ? `${formatNumber(step.answer)} ${step.unit}` : formatNumber(step.answer);
  if (step.kind === 'verdict') return tk(step.answer ? 'yes' : 'no');
  // A full hour is said in words, as the stage that asks for full hours says it; a clock
  // with minutes keeps its digital time.
  if (step.kind === 'set-clock')
    return step.snapMinutes === 60
      ? renderTimePrompt({ key: 'hour', params: { h: step.h } })
      : digitalText(step.h, step.m);
  if (step.kind === 'order' && step.rows) {
    const [initial, rhyme, toneName] = step.answer.map((i) =>
      renderPrompt(step.tiles[i] as PromptRef),
    ) as [string, string, string];
    const tone = (Object.keys(TONE_NAMES) as Tone[]).find((one) => TONE_NAMES[one] === toneName);
    return tone ? joinSyllable(initial, rhyme, tone) : [initial, rhyme, toneName].join(' ');
  }
  if (step.kind === 'order')
    return step.answer.map((i) => renderPrompt(step.tiles[i] as PromptRef)).join(', ');
  // A word chosen in its sentence settles on the sentence itself, read whole.
  if ((step.kind === 'choice' || step.kind === 'multi') && step.inText)
    return step.inText
      .map((piece) =>
        typeof piece === 'number' ? renderPrompt(step.options[piece]?.label as PromptRef) : piece,
      )
      .join('');
  // Cards sorted into groups are read group by group, each with its cards.
  if (step.kind === 'match' && step.groups)
    return step.right
      .map((group, j) => {
        const cards = step.left
          .filter((_, i) => step.pairs[i] === j)
          .map((card) => renderPrompt(card))
          .join(', ');
        return `${renderPrompt(group.label)}: ${cards}`;
      })
      .join('; ');
  if (step.kind === 'match')
    return step.pairs
      .map(
        (r, i) =>
          `${renderPrompt(step.left[i] as PromptRef)} = ${renderPrompt(step.right[r]?.label as PromptRef)}`,
      )
      .join(', ');
  return step.options
    .filter((o) => o.correct)
    .map((o) => renderPrompt(o.label))
    .join(', ');
};

/** The answer as a screen reader hears it: a word chosen in its sentence is heard alone,
 * though the tick line shows the whole sentence with that word picked out. */
export const spokenAnswerText = (
  step: ReasoningStep,
  renderPrompt: (p: PromptRef) => string,
): string =>
  (step.kind === 'choice' || step.kind === 'multi') && step.inText
    ? step.options
        .filter((o) => o.correct)
        .map((o) => renderPrompt(o.label))
        .join(', ')
    : answerText(step, renderPrompt);

/** The tick line a settled step leaves behind. A word chosen in its sentence settles
 * on the whole sentence with the right word bold and underlined; beside it, for a
 * screen reader alone, that word by itself. */
export function drawAnswerLine(
  step: ReasoningStep,
  renderPrompt: (p: PromptRef) => string,
  doc: Document,
): HTMLElement {
  const done = doc.createElement('span');
  done.className = 'kit-step__answer';
  if ((step.kind === 'choice' || step.kind === 'multi') && step.inText) {
    const seen = doc.createElement('span');
    seen.setAttribute('aria-hidden', 'true');
    seen.appendChild(doc.createTextNode('✓\u00a0'));
    for (const piece of step.inText) {
      if (typeof piece !== 'number') {
        seen.appendChild(doc.createTextNode(piece));
        continue;
      }
      const option = step.options[piece];
      const text = renderPrompt(option?.label as PromptRef);
      if (option?.correct) {
        const word = doc.createElement('strong');
        word.className = 'kit-step__answer-word';
        word.textContent = text;
        seen.appendChild(word);
      } else seen.appendChild(doc.createTextNode(text));
    }
    const heard = doc.createElement('span');
    heard.className = 'kit-sr-only';
    heard.textContent = `✓ ${spokenAnswerText(step, renderPrompt)}`;
    done.append(seen, heard);
  } else setExpressionText(done, answerText(step, renderPrompt), doc, '✓\u00a0');
  return done;
}
