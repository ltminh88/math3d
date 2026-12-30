// Texts of the table-question "groups" form (R188): a short grouped story with a
// fixed everyday object (own contexts, never copied from the textbook), vi source
// + en mirror. Mul: b groups of a (a taken b times); div: c things shared into b groups.
import { defineStrings } from '../i18n/i18n';
import type { Question } from '../quiz/question-types';
import { tableTriple } from '../quiz/table-question-forms';

const tw = defineStrings('tableForm', {
  vi: {
    eyebrow: 'ĐẾM THEO NHÓM',
    thing0: '🍎 quả táo',
    thing1: '🧁 cái bánh',
    thing2: '✏️ cây bút chì',
    thing3: '🔵 viên bi',
    thing0Many: '🍎 quả táo',
    thing1Many: '🧁 cái bánh',
    thing2Many: '✏️ cây bút chì',
    thing3Many: '🔵 viên bi',
    mulStory: 'Có {b} nhóm, mỗi nhóm {a} {thing}.',
    mulAsk: 'Có tất cả bao nhiêu?',
    divStory: 'Có {c} {thing}, chia đều vào {b} nhóm.',
    divAsk: 'Mỗi nhóm có bao nhiêu?',
    whichFactEyebrow: 'CHỌN PHÉP TÍNH',
    whichFactMulAsk: 'Phép tính nào có kết quả bằng {target}?',
    whichFactDivAsk: 'Phép chia nào có kết quả bằng {target}?',
    compareSignEyebrow: 'ĐIỀN DẤU',
    compareSignMulAsk: 'Điền dấu thích hợp: {a} × {b} ☐ {compareTo}',
    compareSignDivAsk: 'Điền dấu thích hợp: {a} : {b} ☐ {compareTo}',
  },
  en: {
    eyebrow: 'COUNT IN GROUPS',
    thing0: '🍎 apple',
    thing1: '🧁 cupcake',
    thing2: '✏️ pencil',
    thing3: '🔵 marble',
    thing0Many: '🍎 apples',
    thing1Many: '🧁 cupcakes',
    thing2Many: '✏️ pencils',
    thing3Many: '🔵 marbles',
    mulStory: 'There are {b} groups with {a} {thing} each.',
    mulAsk: 'How many are there in total?',
    divStory: 'There are {c} {thing}, shared equally into {b} groups.',
    divAsk: 'How many are in each group?',
    whichFactEyebrow: 'PICK THE EXPRESSION',
    whichFactMulAsk: 'Which one equals {target}?',
    whichFactDivAsk: 'Which division equals {target}?',
    compareSignEyebrow: 'PICK THE SIGN',
    compareSignMulAsk: 'Pick the sign: {a} × {b} ☐ {compareTo}',
    compareSignDivAsk: 'Pick the sign: {a} : {b} ☐ {compareTo}',
  },
});

export function tableFormThing(nounIndex: number): string {
  return tw(`thing${nounIndex}` as 'thing0');
}

// The noun follows its number in the story, so English picks singular/plural
// here: the picture between number and noun hides it from the general pass.
function thingFor(nounIndex: number, count: number): string {
  return count === 1 ? tableFormThing(nounIndex) : tw(`thing${nounIndex}Many` as 'thing0Many');
}

/** Eyebrow + story + ask for the groups form of a table question. */
export function groupsTexts(q: Question) {
  const { x, y, z } = tableTriple(q);
  const div = q.factKey.startsWith('div:');
  const thing = thingFor(q.nounIndex ?? 0, div ? z : x);
  return {
    eyebrow: tw('eyebrow'),
    story: div ? tw('divStory', { c: z, b: y, thing }) : tw('mulStory', { b: y, a: x, thing }),
    ask: div ? tw('divAsk') : tw('mulAsk'),
  };
}

/** Eyebrow + ask for the which-fact form: pick the expression that equals the target. */
export function whichFactTexts(q: Question) {
  const div = q.factKey.startsWith('div:');
  return {
    eyebrow: tw('whichFactEyebrow'),
    ask: div
      ? tw('whichFactDivAsk', { target: q.answer })
      : tw('whichFactMulAsk', { target: q.answer }),
  };
}

/** Eyebrow + ask for the compare-sign form: pick the sign for the fact vs compareTo. */
export function compareSignTexts(q: Question) {
  const div = q.factKey.startsWith('div:');
  const params = { a: q.a, b: q.b, compareTo: q.compareTo ?? 0 };
  return {
    eyebrow: tw('compareSignEyebrow'),
    ask: div ? tw('compareSignDivAsk', params) : tw('compareSignMulAsk', params),
  };
}
