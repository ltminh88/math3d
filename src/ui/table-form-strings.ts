// Texts of the table-question "groups" form (R188): a short grouped story with a
// fixed everyday object (own contexts, never copied from the textbook), vi source
// + en mirror. Mul: a groups of b; div: c things shared into b groups.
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
    mulStory: 'Có {b} nhóm, mỗi nhóm {a} {thing}.',
    mulAsk: 'Có tất cả bao nhiêu?',
    divStory: 'Có {c} {thing}, chia đều vào {b} nhóm.',
    divAsk: 'Mỗi nhóm có bao nhiêu?',
  },
  en: {
    eyebrow: 'COUNT IN GROUPS',
    thing0: '🍎 apple',
    thing1: '🧁 cupcake',
    thing2: '✏️ pencil',
    thing3: '🔵 marble',
    mulStory: 'There are {b} groups with {a} {thing} each.',
    mulAsk: 'How many are there in total?',
    divStory: 'There are {c} {thing}, shared equally into {b} groups.',
    divAsk: 'How many are in each group?',
  },
});

export function tableFormThing(nounIndex: number): string {
  return tw(`thing${nounIndex}` as 'thing0');
}

/** Eyebrow + story + ask for the groups form of a table question. */
export function groupsTexts(q: Question) {
  const { x, y, z } = tableTriple(q);
  const thing = tableFormThing(q.nounIndex ?? 0);
  const div = q.factKey.startsWith('div:');
  return {
    eyebrow: tw('eyebrow'),
    story: div ? tw('divStory', { c: z, b: y, thing }) : tw('mulStory', { b: y, a: x, thing }),
    ask: div ? tw('divAsk') : tw('mulAsk'),
  };
}
