// Reads a run of grade-1 maths to a child who cannot read yet: each question as it comes up, then
// its hints and what was wrong with an answer. Praise is not read, the chime says it.
import { questionAloud } from '../../grade1/question-aloud';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { mountQuestionSpeaker, type QuestionSpeaker } from '../../ui/kit/question-speaker';

export interface RunVoice {
  /** A new question is on the card. */
  ask(card: HTMLElement, item: ReasoningItem, currentStep: () => number): void;
  /** A hint, or what was wrong; it takes the place of what is being read. */
  remark(text: string): void;
  /** The question is over: its last words, if there are any, and nothing after them. */
  over(lastWords: string): void;
}

export function createRunVoice(signal: AbortSignal): RunVoice {
  let speaker: QuestionSpeaker | null = null;
  return {
    ask(card, item, currentStep) {
      speaker = mountQuestionSpeaker(card, {
        question: () => questionAloud(item, currentStep()),
        signal,
      });
    },
    remark: (text) => speaker?.say(text),
    over(lastWords) {
      if (lastWords) speaker?.say(lastWords);
      else speaker?.stop();
      speaker = null;
    },
  };
}
