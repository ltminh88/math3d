// The LOOK reading texts are self-written and the LOOK book and workbook both serve them, so a
// known-unnatural phrasing must never come back: not in a line, a question, a choice, or a yes/no
// question the reader derives from them.
import { describe, expect, it } from 'vitest';
import { yesNoQuestion } from '../../engine/items/read-answer-item';
import { LOOK_READING_TEXTS } from './look-reading-texts';

/** Phrasings an English speaker would not say to a child, with what to say instead. */
const KNOWN_BAD: readonly (readonly [RegExp, string])[] = [
  [/\bWhat are big\b/, '"What is big?" (one thing) or "Which are big?"'],
  [/\bthe bread\b/i, '"bread" (no article for a food you like in general)'],
  [/\blike the (fish|eggs|apples|milk|juice|rice)\b/i, 'a food you like takes no "the"'],
];

/** Every text a reading round shows or speaks, including each derived yes/no question. */
function readingTexts(): string[] {
  return LOOK_READING_TEXTS.flatMap((text) => [
    ...text.lines,
    ...text.questions.flatMap((q) => [
      q.prompt,
      ...q.choices,
      ...q.choices.map((choice) => yesNoQuestion(q.prompt, choice)),
    ]),
  ]);
}

describe('LOOK reading texts: natural English', () => {
  it('use none of the known-unnatural phrasings', () => {
    const found = readingTexts().flatMap((text) =>
      KNOWN_BAD.filter(([pattern]) => pattern.test(text)).map(([, fix]) => `${text} → ${fix}`),
    );
    expect(found).toEqual([]);
  });
});
