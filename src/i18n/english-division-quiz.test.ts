// The big equation line of a table question puts the sign in its own tag
// (<span>:</span>); English must still show ÷ there, for every form of both
// tables, and a division review must be named in English.
import { afterEach, describe, expect, it } from 'vitest';
import type { Question } from '../quiz/question-types';
import type { TableQuestionForm } from '../quiz/table-question-forms';
import { quizBodyHtml } from '../ui/quiz-dialog-templates';
import { setLegacyLanguage, translateLongText } from './legacy-translator';

const BETWEEN_OPERANDS = /(?<=[\d□?)\]]) : (?=[\d□?([])/;
const STANDALONE_COLON = /(^|\s):(?=[\s.,]|$)/;

afterEach(() => setLegacyLanguage('vi'));

describe('the big equation line of a table question', () => {
  const forms: TableQuestionForm[] = [
    'direct',
    'find-factor-a',
    'find-factor-b',
    'div-link',
    'groups',
    'count-on',
    'which-fact',
    'compare-sign',
  ];
  const question = (div: boolean, form: TableQuestionForm): Question => ({
    id: div ? 'd12_3' : 'm3_4',
    factKey: div ? 'div:12/3' : 'mul:3x4',
    a: div ? 12 : 3,
    b: div ? 3 : 4,
    answer: div ? 4 : 12,
    c: 12,
    options: [
      { value: 3, label: '3' },
      { value: 4, label: '4' },
      { value: 12, label: '12' },
    ],
    review: true,
    form,
    compareTo: 10,
    nounIndex: 0,
  });
  const view = { bridgeMode: false, bridge: 0, segments: 6 };
  const stripTags = (html: string): string => html.replace(/<[^>]+>/g, '');

  it('writes ÷ in English for every form, and Vietnamese keeps :', () => {
    for (const div of [false, true])
      for (const form of forms) {
        const html = quizBodyHtml(question(div, form), view);
        setLegacyLanguage('en');
        const english = stripTags(translateLongText(html));
        expect(english, `${div ? 'div' : 'mul'} ${form}`).not.toMatch(BETWEEN_OPERANDS);
        expect(english, `${div ? 'div' : 'mul'} ${form}`).not.toMatch(STANDALONE_COLON);
        setLegacyLanguage('vi');
        if (div && (form === 'direct' || form === 'div-link' || form === 'compare-sign'))
          expect(stripTags(translateLongText(html))).toContain(':');
      }
  });

  it('names a division review in English', () => {
    setLegacyLanguage('en');
    const html = quizBodyHtml(question(true, 'direct'), view);
    expect(stripTags(translateLongText(html))).toContain('REVIEW DIVISION');
  });
});
