// The build card on its own, for the stage screen: the shared build-a-syllable widget of the
// step kit, with the answer judged here. Syllables without a first sound never come to it.
import { isStepAnswerCorrect } from '../../reasoning/reasoning-step-answers';
import type { Tone } from '../../viet1/syllable';
import { createBuildSyllableStep } from '../kit/build-syllable-step';

export interface BuildCards {
  readonly initial: string;
  readonly rhyme: string;
  readonly tone: Tone;
  readonly initials: readonly string[];
  readonly rhymes: readonly string[];
  readonly tones: readonly Tone[];
}

export function renderBuildCard(
  host: HTMLElement,
  build: BuildCards,
  onAnswer: (correct: boolean) => void,
): void {
  const step = { kind: 'build-syllable' as const, prompt: { key: '' }, ...build };
  const widget = createBuildSyllableStep(
    step,
    (answer) => {
      const correct = isStepAnswerCorrect(step, answer);
      if (!correct) widget.markWrong();
      onAnswer(correct);
    },
    document,
  );
  host.replaceChildren(widget.element);
}
