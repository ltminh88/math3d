import { describe, expect, it } from 'vitest';
import type { ValueCheckItem } from '../english-types';
import { checkAnswer, expectedOf } from './answer-check';
import { englishItemFingerprint, englishItemSignature } from './english-item-fingerprint';
import { englishWrongFeedback } from './english-wrong-feedback';

// Placeholder text only: the real sentence, gloss and clip live in the pack.
const pack: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: 'look-wb.value.1',
  unit: 1,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: 'look-wb-value-u1',
  clip: 'data:audio/mpeg;base64,AAAA',
};
const item: ValueCheckItem = { ...pack, scenes: ['u1-b-2', 'u1-a-1', 'u1-b-5'], answer: 1 };

describe('value-check answer check', () => {
  it('is right only for the scene the draw put in the answer place', () => {
    expect(checkAnswer(item, { kind: 'value-check', index: 1 })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
    expect(checkAnswer(item, { kind: 'value-check', index: 2 })).toEqual({
      correct: false,
      wrongPickIndex: 2,
    });
  });

  it('refuses an item no draw has made playable yet', () => {
    expect(() => checkAnswer(pack, { kind: 'value-check', index: 0 })).toThrow();
    expect(() => expectedOf(pack)).toThrow();
  });

  it('exposes the scene a spec taps, and gentle wrong feedback', () => {
    expect(expectedOf(item)).toEqual({ kind: 'value-check', index: 1 });
    expect(englishWrongFeedback(item)).toBe('wrongValueCheck');
  });

  it('keeps one fingerprint whatever scenes a play drew, and a different one per unit', () => {
    const otherDraw: ValueCheckItem = {
      ...pack,
      scenes: ['u1-a-3', 'u1-b-1', 'u1-b-4'],
      answer: 0,
    };
    expect(englishItemFingerprint(item)).toBe(englishItemFingerprint(pack));
    expect(englishItemFingerprint(otherDraw)).toBe(englishItemFingerprint(pack));
    const unit2: ValueCheckItem = {
      ...pack,
      key: 'look-wb.value.2',
      unit: 2,
      clipId: 'look-wb-value-u2',
    };
    expect(englishItemFingerprint(unit2)).not.toBe(englishItemFingerprint(pack));
    // The clip data never rides in an identity string.
    expect(englishItemSignature(item)).not.toContain('base64');
  });
});
