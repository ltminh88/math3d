// The groups story names its object after a number: English takes the plural
// when that number is more than one ("42 marbles", "6 apples each") and the
// singular for one ("1 apple"). The picture between number and noun hides it
// from the general singular/plural pass, so the story picks the word itself.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { Question } from '../quiz/question-types';
import { groupsTexts } from './table-form-strings';

const THINGS = [
  ['🍎 apple', '🍎 apples'],
  ['🧁 cupcake', '🧁 cupcakes'],
  ['✏️ pencil', '✏️ pencils'],
  ['🔵 marble', '🔵 marbles'],
] as const;

const question = (div: boolean, nounIndex: number, a: number, b: number): Question => ({
  id: 'x',
  factKey: div ? `div:${a * b}/${b}` : `mul:${a}x${b}`,
  a: div ? a * b : a,
  b,
  answer: div ? a : a * b,
  c: a * b,
  options: [],
  review: false,
  form: 'groups',
  nounIndex,
});

afterEach(() => setLanguage('vi'));

describe('groups story object noun', () => {
  it('is plural after a number over one, singular after one, mul and div', () => {
    setLanguage('en');
    THINGS.forEach(([one, many], nounIndex) => {
      expect(groupsTexts(question(false, nounIndex, 6, 5)).story).toContain(`6 ${many} each`);
      expect(groupsTexts(question(false, nounIndex, 1, 5)).story).toContain(`1 ${one} each`);
      expect(groupsTexts(question(true, nounIndex, 7, 6)).story).toContain(`42 ${many},`);
      expect(groupsTexts(question(true, nounIndex, 1, 6)).story).toContain(`6 ${many},`);
      expect(groupsTexts(question(true, nounIndex, 1, 1)).story).toContain(`1 ${one},`);
    });
  });
});
