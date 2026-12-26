// "Your first sounds are wrong" is not true for a child who has found two of three pictures: the
// remark on the first-sound board follows from what was chosen.
import { describe, expect, it } from 'vitest';
import { tei } from '../../ui/english/english-strings';
import type { SameInitialSoundItem } from '../english-types';
import { englishWrongFeedback } from './english-wrong-feedback';

const item: SameInitialSoundItem = {
  kind: 'same-initial-sound',
  skillId: 'en-initial-sound-match',
  source: 'own',
  sound: 'c',
  choices: [
    { word: 'cat', picture: '🐱' },
    { word: 'dog', picture: '🐶' },
    { word: 'car', picture: '🚗' },
  ],
  answers: ['cat', 'car'],
};
const remark = (...words: string[]) =>
  englishWrongFeedback(item, { kind: 'same-initial-sound', words });

describe('the remark on a wrong set of pictures', () => {
  it('says that a picture is missing when every chosen one is right', () => {
    expect(remark('cat')).toBe('moreInitialSound');
    expect(tei('moreInitialSound')).toContain('còn thiếu hình');
  });

  it('speaks of the sound when a chosen picture does not belong', () => {
    expect(remark('dog')).toBe('wrongInitialSound');
    expect(remark('cat', 'dog')).toBe('wrongInitialSound');
    expect(remark('cat', 'car', 'dog')).toBe('wrongInitialSound');
  });
});
