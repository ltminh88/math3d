import { describe, expect, it } from 'vitest';
import { BUILDER_SENTENCES } from './look-wb-builder-sentences';
import { MATCH_SENTENCES } from './look-wb-match-sentences';
import { PICTURE_STORIES } from './look-wb-picture-stories';
import {
  EVERYDAY_WORDS_LATER_STAGES,
  EVERYDAY_WORDS_STAGES_2_3,
  untaughtWordsIn,
  wordsOf,
} from './look-wb-sentence-words';

/** Every workbook-written line with the first stage that shows it. */
const LINES: readonly (readonly [number, string])[] = [
  ...MATCH_SENTENCES.map((m) => [m.minStage, m.sentence] as const),
  ...BUILDER_SENTENCES.map((b) => [b.minStage, b.cards.join(' ')] as const),
  ...PICTURE_STORIES.flatMap((s) => s.steps.map((step) => [s.minStage, step.line] as const)),
];

describe('workbook-written sentences use only words a child has met', () => {
  it('every word is taught by the stage or is an allow-listed everyday word', () => {
    const untaught = LINES.flatMap(([stage, line]) =>
      untaughtWordsIn(line, stage).map((word) => `stage ${stage} "${line}": ${word}`),
    );
    expect(untaught).toEqual([]);
  });

  it('an untaught noun is caught ("giraffe"), and the later list waits for stage 4', () => {
    expect(untaughtWordsIn("There's a giraffe at the zoo.", 11)).toContain('giraffe');
    expect(untaughtWordsIn('We go to the zoo.', 3)).toEqual(['go', 'to', 'zoo']);
  });

  it('each allow-listed word is used where its list says (the lists stay tight)', () => {
    const used = (stages: (stage: number) => boolean): Set<string> =>
      new Set(LINES.filter(([stage]) => stages(stage)).flatMap(([, line]) => wordsOf(line)));
    const early = used((stage) => stage <= 3);
    const later = used((stage) => stage >= 4);
    for (const word of EVERYDAY_WORDS_STAGES_2_3) expect(early, word).toContain(word);
    for (const word of EVERYDAY_WORDS_LATER_STAGES) expect(later, word).toContain(word);
  });
});
