import { afterEach, describe, expect, it } from 'vitest';
import { applyEnglishSingularPlural } from './english-singular-plural';
import { defineStrings, setLanguage } from './i18n';

const probe = defineStrings('singular-plural-probe', {
  vi: {
    eats: 'ăn {n} quả cam',
    rows: 'có {n} hàng',
    coloured: 'có {n} viên bi đỏ',
    more: 'nhiều hơn {n} cái bánh',
    angles: 'có {n} góc vuông',
    hours: '{n} giờ = … phút',
    place: 'số có {n} đơn vị',
    verb: '{n} hàng ở đó',
    have: '{n} hộp có kẹo',
    expression: '70 + {n} ghế',
    unit: 'dài {n} cm',
    already: 'có {n} quả cam',
    many: 'có {n} viên kẹo',
    labels: 'có {n} nhãn vở',
  },
  en: {
    eats: 'eats {n} oranges',
    rows: 'there are {n} rows',
    coloured: 'has {n} red marbles',
    more: 'makes {n} more cakes',
    angles: 'has {n} right angles',
    hours: '{n} hour(s) = … minutes',
    place: 'the number has {n} ones',
    verb: '{n} rows are there',
    have: '{n} boxes have sweets',
    expression: '70 + {n} seats',
    unit: 'is {n} cm long',
    already: 'has {n} orange',
    many: 'has {n} equal sweet',
    labels: 'has {n} notebook labels',
  },
});

afterEach(() => setLanguage('vi'));

describe('english singular and plural in rendered text', () => {
  it('uses the singular with 1', () => {
    setLanguage('en');
    expect(probe('eats', { n: 1 })).toBe('eats 1 orange');
    expect(probe('rows', { n: 1 })).toBe('there is 1 row');
    expect(probe('coloured', { n: 1 })).toBe('has 1 red marble');
    expect(probe('more', { n: 1 })).toBe('makes 1 more cake');
    expect(probe('angles', { n: 1 })).toBe('has 1 right angle');
    expect(probe('hours', { n: 1 })).toBe('1 hour = … minutes');
    expect(probe('place', { n: 1 })).toBe('the number has 1 one');
    expect(probe('verb', { n: 1 })).toBe('1 row is there');
    expect(probe('have', { n: 1 })).toBe('1 box has sweets');
  });

  it('keeps the plural with other numbers and leaves units and expressions alone', () => {
    setLanguage('en');
    expect(probe('eats', { n: 2 })).toBe('eats 2 oranges');
    expect(probe('rows', { n: 3 })).toBe('there are 3 rows');
    expect(probe('hours', { n: 2 })).toBe('2 hours = … minutes');
    expect(probe('expression', { n: 1 })).toBe('70 + 1 seats');
    expect(probe('unit', { n: 1 })).toBe('is 1 cm long');
    expect(probe('already', { n: 1 })).toBe('has 1 orange');
    // No reverse rule: a noun a family writes in the singular stays as
    // written until that family is fixed at the source.
    expect(probe('many', { n: 2 })).toBe('has 2 equal sweet');
    expect(probe('many', { n: 1 })).toBe('has 1 equal sweet');
    expect(probe('labels', { n: 12 })).toBe('has 12 notebook labels');
  });

  it('leaves counts that are not a plain count of one untouched', () => {
    const untouched = [
      '1 000 apples',
      '1,000 apples',
      '21 sweets',
      '0.1 sweets',
      '1.5 hours',
      '1/2 apples',
      '400 + 20 + 1 books',
      '70 + 1 apples',
      '3 × 1 apples',
      '= 1 apples',
      'Each mark is 100 ÷ 1 millilitres.',
      'Each mark is 100 : 1 millilitres.',
      '1 t boxes',
      '1 e coins',
      '1 t coins',
      'the 0 mark of the ruler',
      'There are 1 000',
      'There are 1,000 rows',
      'There are 1.5 litres',
      'are there 1 000 rows?',
      'Q1 apples',
    ];
    for (const text of untouched) expect(applyEnglishSingularPlural(text)).toBe(text);
    expect(applyEnglishSingularPlural('has 1 apples')).toBe('has 1 apple');
    expect(applyEnglishSingularPlural('there are 1 rows')).toBe('there is 1 row');
  });

  it('does not change Vietnamese', () => {
    expect(probe('eats', { n: 1 })).toBe('ăn 1 quả cam');
  });

  it('uses the singular after "such" and in interface counts', () => {
    const fixed: Array<[string, string]> = [
      ['There are 1 such boxes.', 'There is 1 such box.'],
      ['how many marbles are in 1 such boxes?', 'how many marbles are in 1 such box?'],
      ['1 such boxes are full', '1 such box is full'],
      ['+1 English coins', '+1 English coin'],
      ['+1 coins', '+1 coin'],
      ['1 E coins', '1 E coin'],
      ['1 T coins', '1 T coin'],
      [
        'The building has 1 floors with 1 windows each.',
        'The building has 1 floor with 1 window each.',
      ],
      ['1 windows', '1 window'],
      ['Work out the total of 1 items first.', 'Work out the total of 1 item first.'],
      ['Mum gives the child 1 spoonfuls', 'Mum gives the child 1 spoonful'],
      ['Each small mark is 1 degrees.', 'Each small mark is 1 degree.'],
      ['1 millilitres', '1 millilitre'],
      ['Wrong PIN. 1 tries left.', 'Wrong PIN. 1 try left.'],
      ['1 E coins are yours', '1 E coin is yours'],
    ];
    for (const [text, want] of fixed) expect(applyEnglishSingularPlural(text)).toBe(want);
    const untouched = ['+2 English coins', '3 E coins', '70 + 1 English coins', '2 such boxes'];
    for (const text of untouched) expect(applyEnglishSingularPlural(text)).toBe(text);
  });

  it('blocks ÷ and : only as division, not as sentence punctuation', () => {
    const untouched = [
      '100 ÷ 1 millilitres',
      '100 : 1 millilitres',
      '0 : 1 is like…',
      'Each mark is 100 ÷ 1 millilitres.',
      'Each mark is 100 : 1 millilitres.',
    ];
    for (const text of untouched) expect(applyEnglishSingularPlural(text)).toBe(text);
    const fixed: Array<[string, string]> = [
      ['Plot turned: 1 rows of 5', 'Plot turned: 1 row of 5'],
      [
        'Work out the total: 1 items times the price of each one.',
        'Work out the total: 1 item times the price of each one.',
      ],
      ['Answer: 1 apples', 'Answer: 1 apple'],
      ['Compare: 1 boxes ? 2 boxes', 'Compare: 1 box ? 2 boxes'],
      // A numbered label puts its number right against the colon; only a
      // colon with a space in front of it is division.
      ['Step 2: 1 apples', 'Step 2: 1 apple'],
      ['Question 3: 1 rows', 'Question 3: 1 row'],
      ['Step 2: 1 rows are done', 'Step 2: 1 row is done'],
    ];
    for (const [text, want] of fixed) expect(applyEnglishSingularPlural(text)).toBe(want);
  });

  it('knows bars and seats, which no template reaches yet', () => {
    expect(applyEnglishSingularPlural('1 bars')).toBe('1 bar');
    expect(applyEnglishSingularPlural('2 bars')).toBe('2 bars');
    expect(applyEnglishSingularPlural('1 seats')).toBe('1 seat');
    expect(applyEnglishSingularPlural('2 seats')).toBe('2 seats');
    expect(applyEnglishSingularPlural('70 + 1 seats')).toBe('70 + 1 seats');
  });
});
