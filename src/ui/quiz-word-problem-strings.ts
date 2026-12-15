// Texts of the quiz word problems (vi source, en mirror; at most two short sentences so the story
// fits the phone dialog) and their hint ladder: 1 re-read / what to find first, 2 the "sơ đồ đoạn
// thẳng" picture, 3 the operations with "?" (never the answer: the worked answer is only in the
// feedback after a right answer). The multiplication hint ladder (hint-text.ts) is untouched.
import { defineStrings } from '../i18n/i18n';
import type { Question } from '../quiz/question-types';

const tw = defineStrings('quizWord', {
  vi: {
    eyebrow: 'BÀI TOÁN CÓ LỜI VĂN',
    badge: 'Thử thách suy luận',
    addStory: 'Đội Mai chở được {a} viên đá. Đội Nam chở được nhiều gấp {n} lần đội Mai.',
    addAsk: 'Hỏi cả hai đội chở được bao nhiêu viên đá?',
    cmpStory: 'Bờ bên này có {big} viên đá. Bờ bên kia có {small} viên đá.',
    cmpAsk: 'Số đá ở bờ bên này gấp mấy lần bờ bên kia?',
    addHint1:
      'Đọc lại đề nhé. Trước hết, đội Nam chở được bao nhiêu viên? Sau đó mới tính cả hai đội.',
    addHint2: 'Vẽ sơ đồ đoạn thẳng: đội Mai là 1 đoạn {a} viên. Đội Nam có {n} đoạn như thế.',
    addHint3: 'Đội Nam chở: {a} × {n} = ? Cả hai đội: lấy số vừa tìm cộng thêm {a}.',
    cmpHint1: 'Hỏi “gấp mấy lần” thì mình làm phép chia, không làm phép trừ nhé!',
    cmpHint2: 'Vẽ sơ đồ đoạn thẳng: nối mấy đoạn {small} viên thì dài bằng đoạn {big} viên?',
    cmpHint3: 'Lấy số lớn chia cho số bé: {big} : {small} = ?',
    addSolved: '{a} × {n} + {a} = {answer}',
    cmpSolved: '{big} : {small} = {n}',
    correct: '✓ Chính xác! {solved}. +{xp} XP · +{coins} xu',
    correctXpOnly: '✓ Chính xác! {solved}. +{xp} XP',
    correctNoReward: '✓ Chính xác! {solved}. Lần sau mình thử đúng ngay từ lần đầu nhé!',
    wrong: '↻ Chưa đúng rồi. Mình cùng đọc lại đề nhé!',
  },
  en: {
    eyebrow: 'WORD PROBLEM',
    badge: 'Thinking challenge',
    addStory: 'Team Mai carried {a} stones. Team Nam carried {n} times as many as Team Mai.',
    addAsk: 'How many stones did the two teams carry altogether?',
    cmpStory: 'This bank has {big} stones, the other bank has {small} stones.',
    cmpAsk: 'How many times as many stones does this bank have?',
    addHint1: 'Read it again: find Team Nam’s stones first, then both teams together.',
    addHint2: 'Bar model: Team Mai is 1 bar of {a}, Team Nam is {n} bars like that.',
    addHint3: 'Team Nam: {a} × {n} = ? Both teams: add {a} to that.',
    cmpHint1: '“How many times as many” means dividing, not taking away!',
    cmpHint2: 'Bar model: how many bars of {small} laid end to end make the bar of {big}?',
    cmpHint3: 'Divide the big number by the small one: {big} : {small} = ?',
    addSolved: '{a} × {n} + {a} = {answer}',
    cmpSolved: '{big} : {small} = {n}',
    correct: '✓ Correct! {solved}. +{xp} XP · +{coins} coins',
    correctXpOnly: '✓ Correct! {solved}. +{xp} XP',
    correctNoReward: "✓ Correct! {solved}. Next time, let's try to get it right the first time!",
    wrong: '↻ Not quite. Let’s read it again!',
  },
});

const isAdd = (q: Question): boolean => q.word?.skillId === 'wp-times-then-add';

function params(q: Question): Record<string, number> {
  const p = q.word?.params ?? {};
  return isAdd(q)
    ? { a: q.a, n: q.b, answer: q.answer }
    : { big: p.big ?? 0, small: p.small ?? 0, n: q.answer };
}

export function wordProblemTexts(q: Question) {
  const p = params(q);
  return {
    eyebrow: tw('eyebrow'),
    badge: tw('badge'),
    story: tw(isAdd(q) ? 'addStory' : 'cmpStory', p),
    ask: tw(isAdd(q) ? 'addAsk' : 'cmpAsk', p),
  };
}

/** Hint rung 1-2, anything else (0, 3+) rung 3: the operations with "?", never the answer. */
export function wordProblemHint(q: Question, level: number): string {
  const rung = level === 1 || level === 2 ? level : 3;
  return tw(`${isAdd(q) ? 'add' : 'cmp'}Hint${rung}` as 'addHint1', params(q));
}

/** Feedback after the right answer, with the combo tail of the original line.
 * R285/R286: the line shows the tiered reward actually paid — at the zero
 * tier no amount is shown, only the gentle praise. */
export function wordProblemCorrect(
  q: Question,
  comboTail: string,
  reward: { xp: number; coins: number },
): string {
  const solved = tw(isAdd(q) ? 'addSolved' : 'cmpSolved', params(q));
  if (reward.xp === 0 && reward.coins === 0)
    return `${tw('correctNoReward', { solved })}${comboTail}`;
  // Praise follows how the child answered, never the coins: a coinless
  // reward (the practice cell after its daily coin) keeps the correct line
  // and simply shows no coin amount, never "+0".
  if (reward.coins === 0) return `${tw('correctXpOnly', { solved, xp: reward.xp })}${comboTail}`;
  return `${tw('correct', { solved, xp: reward.xp, coins: reward.coins })}${comboTail}`;
}

export const wordProblemWrong = (): string => tw('wrong');
