// The build card on its own, for the stage screen: the shared build-a-syllable widget of the
// step kit, with the answer judged here. Syllables without a first sound never come to it.
import { isStepAnswerCorrect } from '../../reasoning/reasoning-step-answers';
import { TONE_NAMES, type Tone } from '../../viet1/syllable';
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
  const rows = {
    initials: build.initials,
    rhymes: build.rhymes,
    tones: build.tones.map((tone) => TONE_NAMES[tone]),
  };
  const tiles = [...rows.initials, ...rows.rhymes, ...rows.tones];
  const step = {
    kind: 'order' as const,
    prompt: { key: '' },
    tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile } })),
    answer: [
      build.initials.indexOf(build.initial),
      3 + build.rhymes.indexOf(build.rhyme),
      6 + build.tones.indexOf(build.tone),
    ],
    rows,
  };
  const widget = createBuildSyllableStep(
    step,
    (sequence) => {
      const correct = isStepAnswerCorrect(step, sequence);
      if (!correct) widget.markWrong();
      onAnswer(correct);
    },
    document,
  );
  host.replaceChildren(widget.element);
}
