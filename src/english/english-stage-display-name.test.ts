// Every one of the 49 English stages, named in the language of the screen:
// no Vietnamese word stands in the English interface, and the Vietnamese
// interface never says the spare word in "Chữ Ôn tập".
import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from './english-books';
import { englishStageDisplayName } from './english-stage-display-name';

const names = ENGLISH_BOOKS.cec.stageNames;

describe('the name of an English stage on screen', () => {
  it('covers all 49 stages', () => {
    expect(names).toHaveLength(49);
  });

  it('leaves no Vietnamese letter in the English interface', () => {
    for (const name of names)
      expect(englishStageDisplayName(name, 'en'), name).not.toMatch(
        /[àáâãèéêìíòóôõùúýăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i,
      );
  });

  it('never says "Chữ Ôn tập" in the Vietnamese interface', () => {
    for (const name of names)
      expect(englishStageDisplayName(name, 'vi'), name).not.toContain('Chữ Ôn tập');
  });

  it('keeps the names the playthrough pins, and shortens the rest', () => {
    expect(englishStageDisplayName('A–D nhận biết', 'vi')).toBe('Chữ A–D nhận biết');
    expect(englishStageDisplayName('A–Z · Xếp chữ 2', 'vi')).toBe('Chữ A–Z · Xếp chữ 2');
    expect(englishStageDisplayName('Ôn tập 1', 'vi')).toBe('Ôn tập 1');
    expect(englishStageDisplayName('Ôn tập 1', 'en')).toBe('Review 1');
    expect(englishStageDisplayName('A–Z · Xếp chữ 1', 'en')).toBe(
      'Letters A\u2060–\u2060Z · Spelling 1',
    );
    expect(englishStageDisplayName('A–D', 'vi')).toBe('Chữ A–D');
    expect(englishStageDisplayName('A–D', 'en')).toBe('Letters A\u2060–\u2060D');
  });

  it('shows a name it does not know as it always has', () => {
    expect(englishStageDisplayName('Something new', 'vi')).toBe('Chữ Something new');
    expect(englishStageDisplayName('Something new', 'en')).toBe('Letters Something new');
  });
});
