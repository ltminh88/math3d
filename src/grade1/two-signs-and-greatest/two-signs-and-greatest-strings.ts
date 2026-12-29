// Words of the two-signs and greatest-least questions: the question, the
// choices and the hints. A question has at most 45 characters; hints are
// read aloud and never hold the answer.
import { defineBlockWords } from '../grade1-block-words';

export const twoSignsAndGreatestWords = defineBlockWords('grade1TwoSignsAndGreatest', {
  vi: {
    twoSigns: '{a} {first} {b} {second} {c} = ?',
    twoSignsMissing: '{a} {first} {b} {second} ? = {d}',
    twoSignsCompare: '{a} {first} {b} {second} {c} … {d}',
    lookFirstTwo: 'Tính hai số đầu tiên trước nhé.',
    planLeftToRight: 'Tính từ trái sang phải: hai số đầu trước, rồi tính tiếp với số cuối.',
    lookCompareLeft: 'Tính vế trái trước nhé.',
    planCompareLeft: 'Tính vế trái từ trái sang phải, rồi so với số bên phải.',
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
    lookFirstTwo: 'Work out the first two numbers first.',
    planLeftToRight: 'Go left to right: the first two numbers, then the last one.',
    lookCompareLeft: 'Work out the left side first.',
    planCompareLeft: 'Work out the left side left to right, then compare it with the right.',
    whichGreatest: 'Which number is the greatest?',
    whichLeast: 'Which number is the least?',
    whichSumGreatest: 'Which sum has the greatest answer?',
    whichSumLeast: 'Which sum has the least answer?',
    lookEachNumber: 'Look at each number in turn.',
    planCountToTen: 'Count up from the smallest: the last number you meet is the greatest.',
    planCountFromZero: 'Count up from the smallest: the first number you meet is the least.',
    lookEachSum: 'Work out each sum first.',
    planCompareResults: 'Work out each answer, then compare the answers.',
    sumChoice: '{a} {sign} {b}',
    numberChoice: '{n}',
  },
});
