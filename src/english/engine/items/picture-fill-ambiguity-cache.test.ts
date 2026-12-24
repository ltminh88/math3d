import { describe, expect, it } from 'vitest';
import { LOOK_PATTERN_SENTENCES } from '../../content/look/look-patterns';
import { LOOK_PATTERN_SENTENCES_MORE_U7_U12 } from '../../content/look/look-patterns-more-u7-u12';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../content/look/look-patterns-questions';
import { LOOK_READING_TEXTS } from '../../content/look/look-reading-texts';
import { listenUsableSentences } from './listen-sentence-item';
import {
  pictureFillSentences,
  pictureFillWrongWordOk,
  pictureFillWrongWords,
} from './picture-fill-item';

const sentence = (unit: number, text: string) =>
  (LOOK_PATTERN_SENTENCES[unit] ?? []).find((s) => s.words.join(' ') === text);

describe('picture fill has one true option', () => {
  it('never pairs ball with marble', () => {
    expect(pictureFillWrongWordOk('ball', 'marble')).toBe(false);
    expect(pictureFillWrongWordOk('marble', 'ball')).toBe(false);
  });

  it('never offers eye or mouth for a face picture', () => {
    expect(pictureFillWrongWordOk('face', 'eye')).toBe(false);
    expect(pictureFillWrongWordOk('face', 'mouth')).toBe(false);
  });

  it('never offers things in a house for a house picture, and does not ask house', () => {
    for (const word of ['bath', 'shower', 'cabinet']) {
      expect(pictureFillWrongWordOk('house', word), word).toBe(false);
      expect(pictureFillWrongWordOk(word, 'house'), word).toBe(false);
    }
    expect(pictureFillSentences(6).map((s) => s.words.join(' '))).not.toContain(
      "It's in the house",
    );
  });
});

describe('cached sentence lists', () => {
  it('returns the same picture-fill arrays on a second call', () => {
    expect(pictureFillSentences(6)).toBe(pictureFillSentences(6));
    const house = sentence(6, "It's in the house");
    if (!house) throw new Error('house sentence missing');
    expect(pictureFillWrongWords(house)).toBe(pictureFillWrongWords(house));
  });

  it('returns the same usable listen array for each bank', () => {
    const look = (LOOK_PATTERN_SENTENCES_MORE_U7_U12[10] ?? []).map((s) => s.words);
    expect(listenUsableSentences(look, 'frame', false)).toBe(
      listenUsableSentences(look, 'frame', false),
    );
    const questions = (LOOK_PATTERN_QUESTION_SENTENCES[10] ?? []).map((s) => s.words);
    expect(listenUsableSentences(questions, 'frame', true)).toBe(
      listenUsableSentences(questions, 'frame', true),
    );
  });
});

describe('reviewed Look sentences', () => {
  it('asks what is liked, and what can we do', () => {
    for (const s of LOOK_PATTERN_SENTENCES_MORE_U7_U12[10] ?? []) {
      if (s.words.join(' ').includes("don't")) expect(s.question).toBe("What don't you like?");
      else if (s.words[1] === 'like')
        expect(s.question, s.words.join(' ')).toBe('What do you like?');
    }
    for (const s of LOOK_PATTERN_SENTENCES_MORE_U7_U12[12] ?? []) {
      if (s.words[0] === "Let's") expect(s.question, s.words.join(' ')).toBe('What can we do?');
    }
  });

  it('has four new-animal U8 questions answered no', () => {
    const texts = (LOOK_PATTERN_QUESTION_SENTENCES[8] ?? []).map(
      (s) => `${s.words.join(' ')}|${s.question}`,
    );
    for (const text of [
      "Can a cow fly|No, it can't.",
      "Can a fish walk|No, it can't.",
      "Can a duck talk|No, it can't.",
      "Can a sheep climb|No, it can't.",
    ])
      expect(texts).toContain(text);
  });

  it('uses the reviewed U10 and U12 reading texts', () => {
    const u10 = LOOK_READING_TEXTS.filter((t) => t.unit === 10);
    expect(
      u10.some(
        (t) => t.lines.join(' ') === 'I have two bananas. The cake is pink. I like the cake.',
      ),
    ).toBe(true);
    const u12 = LOOK_READING_TEXTS.filter((t) => t.unit === 12);
    expect(
      u12.some(
        (t) => t.lines.join(' ') === 'I play basketball. My ball is orange. I like basketball.',
      ),
    ).toBe(true);
  });
});
