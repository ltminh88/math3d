// Words of the two-signs and greatest-least questions: the question, the
// choices and the hints. A question has at most 45 characters; hints are
// read aloud and never hold the answer.
import { defineBlockWords } from '../grade1-block-words';

export const twoSignsAndGreatestWords = defineBlockWords('grade1TwoSignsAndGreatest', {
  vi: {
    twoSigns: '{a} {first} {b} {second} {c} = ?',
    twoSignsMissing: '{a} {first} {b} {second} ? = {d}',
    twoSignsCompare: '{a} {first} {b} {second} {c} … {d}',
    lookFirstTwo: 'Tính {a} {first} {b} trước nhé.',
    planLeftToRight: 'Rồi tính tiếp với {c} nhé.',
    planMissingAdd: 'Rồi hỏi: cộng thêm mấy thì được {d}?',
    planMissingTake: 'Rồi hỏi: bớt đi mấy thì còn {d}?',
    planCompareLeft: 'Rồi tính tiếp với {c}, rồi so với {d} nhé.',
    whichGreatest: 'Số nào lớn nhất?',
    whichLeast: 'Số nào bé nhất?',
    whichSumGreatest: 'Phép tính nào có kết quả lớn nhất?',
    whichSumLeast: 'Phép tính nào có kết quả bé nhất?',
    lookEachNumber: 'Nhìn từng số một nhé.',
    planCountToTen: 'Đếm từ bé đến lớn: số gặp sau cùng là số lớn nhất.',
    planCountFromZero: 'Đếm từ bé đến lớn: số gặp đầu tiên là số bé nhất.',
    lookEachSum: 'Tính kết quả từng phép tính trước nhé.',
    planCompareResults: 'Tính từng kết quả, rồi so sánh các kết quả với nhau.',
    sumChoice: '{a} {sign} {b}',
    numberChoice: '{n}',
  },
  en: {
    twoSigns: '{a} {first} {b} {second} {c} = ?',
    twoSignsMissing: '{a} {first} {b} {second} ? = {d}',
    twoSignsCompare: '{a} {first} {b} {second} {c} … {d}',
    lookFirstTwo: 'Work out {a} {first} {b} first.',
    planLeftToRight: 'Then go on with {c}.',
    planMissingAdd: 'Then ask: add how many to get {d}?',
    planMissingTake: 'Then ask: take away how many to leave {d}?',
    planCompareLeft: 'Then go on with {c}, and compare with {d}.',
    whichGreatest: 'Which number is biggest?',
    whichLeast: 'Which number is smallest?',
    whichSumGreatest: 'Which sum has the biggest answer?',
    whichSumLeast: 'Which sum has the smallest answer?',
    lookEachNumber: 'Look at each number in turn.',
    planCountToTen: 'Count up from the smallest: the last number you meet is biggest.',
    planCountFromZero: 'Count up from the smallest: the first number you meet is smallest.',
    lookEachSum: 'Work out each sum first.',
    planCompareResults: 'Work out each answer, then compare the answers.',
    sumChoice: '{a} {sign} {b}',
    numberChoice: '{n}',
  },
});
