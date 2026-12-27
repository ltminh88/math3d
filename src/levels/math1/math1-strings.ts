// What grade-1 maths says in its own words: short enough for a child of six, and speaking of
// questions, not of the stones of the castle it is played in. Everything else is the castle's.
import { defineBlockWords } from '../../grade1/grade1-block-words';
import type { defineStrings } from '../../i18n/i18n';
import { type NumberfortStrings, numberfortStrings } from '../numberfort/numberfort-strings';

const own = defineBlockWords('math1', {
  vi: {
    round: 'Câu {n}/{total}',
    next: 'Câu tiếp theo',
    nextLast: 'Xong chặng',
    correct: 'Đúng rồi! Giỏi quá!',
    revealed: 'Mình cùng xem đáp án nhé. Câu sau mình làm tiếp nào!',
    doneTitle: 'Bạn đã làm xong cả chặng!',
    stageLine: 'Chặng {n} · {stars} sao',
    backToGate: 'Về các chặng',
  },
  en: {
    round: 'Question {n}/{total}',
    next: 'Next question',
    nextLast: 'Finish the stage',
    correct: 'Right! Well done!',
    revealed: 'Let us look at the answer together. On to the next one!',
    doneTitle: 'You finished the whole stage!',
    stageLine: 'Stage {n} · {stars} stars',
    backToGate: 'Back to the stages',
  },
});

export function math1Strings(defineFn: typeof defineStrings): NumberfortStrings {
  const castle = numberfortStrings(defineFn);
  return (key, params) => (own.has(key) ? own.text(key, params) : castle(key, params));
}
