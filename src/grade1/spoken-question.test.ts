// A voice says a question the way a teacher does: signs and blanks are words, numbers stay digits,
// and a sentence without signs stays as it is written.
import { afterEach, describe, expect, it } from 'vitest';
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { Grade1Item } from './grade1-item';
import { grade1ItemForSkill } from './grade1-item-for-skill';
import { GRADE1_ENTRIES } from './grade1-skill-entries';
import { renderGrade1Prompt } from './grade1-words';
import { spokenQuestion } from './spoken-question';

/** A question of each kind of stage, as it stands on the card, and what is said for it. */
const QUESTIONS: readonly (readonly [shown: string, vi: string])[] = [
  // Numbers to 10
  ['Có mấy quả táo?', 'Có mấy quả táo?'],
  ['Khung có mấy chấm tròn?', 'Khung có mấy chấm tròn?'],
  ['Chọn hình có đúng 8 con cá.', 'Chọn hình có đúng 8 con cá.'],
  ['Hàng nào nhiều hơn?', 'Hàng nào nhiều hơn?'],
  ['7 … 5', 'So sánh 7 với 5: dấu nào đúng?'],
  ['7 gồm 3 và mấy?', '7 gồm 3 và mấy?'],
  ['3, 4, ?, 6: số nào còn thiếu?', '3, 4, mấy, 6: số nào còn thiếu?'],
  ['9, 8, 7, ?', '9, 8, 7, mấy?'],
  // Adding and taking away within 10
  ['Gộp 3 con cá và 2 con cá: có mấy con?', 'Gộp 3 con cá và 2 con cá: có mấy con?'],
  ['4 + 3 = ?', '4 cộng 3 bằng mấy?'],
  ['3 + ? = 7', '3 cộng mấy bằng 7?'],
  ['Có 7 quả bóng, bay mất 2 quả. Còn mấy quả?', 'Có 7 quả bóng, bay mất 2 quả. Còn mấy quả?'],
  ['8 − 3 = ?', '8 trừ 3 bằng mấy?'],
  ['8 − ? = 5', '8 trừ mấy bằng 5?'],
  ['4 + 3 … 8', 'So sánh 4 cộng 3 với 8: dấu nào đúng?'],
  ['4 + 3 … 9 − 2', 'So sánh 4 cộng 3 với 9 trừ 2: dấu nào đúng?'],
  [
    'Trên cây có 5 con chim, thêm 3 con bay tới. Có tất cả mấy con?',
    'Trên cây có 5 con chim, thêm 3 con bay tới. Có tất cả mấy con?',
  ],
  // Numbers to 100
  ['Có mấy que tính?', 'Có mấy que tính?'],
  ['34 gồm mấy chục và mấy đơn vị?', '34 gồm mấy chục và mấy đơn vị?'],
  ['Số nào đọc là "bốn mươi lăm"?', 'Số nào đọc là "bốn mươi lăm"?'],
  ['47 … 52', 'So sánh 47 với 52: dấu nào đúng?'],
  ['Xếp từ bé đến lớn: 47, 52, 39', 'Xếp từ bé đến lớn: 47, 52, 39'],
  ['Ô còn trống là số nào?', 'Ô còn trống là số nào?'],
  // Adding and taking away within 100
  ['30 + 40 = ?', '30 cộng 40 bằng bao nhiêu?'],
  ['42 + 5 = ?', '42 cộng 5 bằng bao nhiêu?'],
  ['35 + 24', '35 cộng 24'],
  ['Đặt tính 35 + 24 rồi tính.', 'Đặt tính 35 cộng 24 rồi tính.'],
  [
    'Lớp em có 24 bạn nữ và 15 bạn nam. Có tất cả bao nhiêu bạn?',
    'Lớp em có 24 bạn nữ và 15 bạn nam. Có tất cả bao nhiêu bạn?',
  ],
  // Shapes and places
  ['Hình nào là hình tam giác?', 'Hình nào là hình tam giác?'],
  ['Có mấy hình vuông?', 'Có mấy hình vuông?'],
  ['Vật nào có dạng khối hộp chữ nhật?', 'Vật nào có dạng khối hộp chữ nhật?'],
  ['Con mèo ở bên trái hay bên phải cái ghế?', 'Con mèo ở bên trái hay bên phải cái ghế?'],
  // Length and time
  ['Bút nào dài hơn?', 'Bút nào dài hơn?'],
  ['Bút chì dài mấy xăng-ti-mét?', 'Bút chì dài mấy xăng-ti-mét?'],
  ['Đồng hồ chỉ mấy giờ?', 'Đồng hồ chỉ mấy giờ?'],
  ['Hôm nay là thứ ba. Ngày mai là thứ mấy?', 'Hôm nay là thứ ba. Ngày mai là thứ mấy?'],
];

describe('a question said in Vietnamese', () => {
  it.each(QUESTIONS)('%s', (shown, said) => {
    expect(spokenQuestion(shown, 'vi')).toBe(said);
  });

  it.each([
    ['8 cm', '8 xăng-ti-mét'],
    ['Bút chì dài 8 cm, thước dài 15 cm.', 'Bút chì dài 8 xăng-ti-mét, thước dài 15 xăng-ti-mét.'],
    ['5 cm + 3 cm = ?', '5 xăng-ti-mét cộng 3 xăng-ti-mét bằng mấy?'],
    ['Bút chì dài mấy cm?', 'Bút chì dài mấy xăng-ti-mét?'],
    ['Đồng hồ nào chỉ 3:00?', 'Đồng hồ nào chỉ 3 giờ?'],
    ['Lúc 7:30 bạn đi học.', 'Lúc 7 giờ 30 phút bạn đi học.'],
  ])('a length or a time: %s', (shown, said) => {
    expect(spokenQuestion(shown, 'vi')).toBe(said);
  });

  it.each([
    ['? + 3 = 7', 'mấy cộng 3 bằng 7?'],
    ['7 = 3 + ?', '7 bằng 3 cộng mấy?'],
    ['40 + ? = 70', '40 cộng bao nhiêu bằng 70?'],
    ['7 … 5: dấu nào đúng?', 'So sánh 7 với 5: dấu nào đúng?'],
    ['Điền dấu >, < hay =?', 'Điền dấu lớn hơn, bé hơn hay bằng?'],
    ['7 > 5, 5 < 7, 5 = 5', '7 lớn hơn 5, 5 bé hơn 7, 5 bằng 5'],
    ['Điền số vừa tìm vào dấu ? để thử nhé.', 'Điền số vừa tìm vào dấu chấm hỏi để thử nhé.'],
  ])('a blank or a sign anywhere: %s', (shown, said) => {
    expect(spokenQuestion(shown, 'vi')).toBe(said);
  });

  it('takes a hyphen between numbers for a minus, and leaves the one inside a word alone', () => {
    expect(spokenQuestion('8 - 3 = ?', 'vi')).toBe('8 trừ 3 bằng mấy?');
    expect(spokenQuestion('8-3 = ?', 'vi')).toBe('8 trừ 3 bằng mấy?');
    expect(spokenQuestion('8 - ? = 5', 'vi')).toBe('8 trừ mấy bằng 5?');
    expect(spokenQuestion('Dài 9 cm - 4 cm', 'vi')).toBe('Dài 9 xăng-ti-mét trừ 4 xăng-ti-mét');
    expect(spokenQuestion('Đo bằng xăng-ti-mét - dễ lắm!', 'vi')).toBe(
      'Đo bằng xăng-ti-mét - dễ lắm!',
    );
  });

  it('leaves the dots after counting alone', () => {
    const hint = 'Đếm lần lượt 1, 2, 3… Số đếm cuối cùng là số cần tìm.';
    expect(spokenQuestion(hint, 'vi')).toBe(hint);
  });
});

describe('a question said in English', () => {
  it.each([
    ['How many apples are there?', 'How many apples are there?'],
    ['4 + 3 = ?', 'What is 4 plus 3?'],
    ['8 − 3 = ?', 'What is 8 minus 3?'],
    ['8 - 3 = ?', 'What is 8 minus 3?'],
    ['30 + 40 = ?', 'What is 30 plus 40?'],
    ['3 + ? = 7', '3 plus what equals 7?'],
    ['8 − ? = 5', '8 minus what equals 5?'],
    ['7 = 3 + ?', '7 equals 3 plus what?'],
    ['35 + 24', '35 plus 24'],
    ['7 … 5', 'Compare 7 with 5: which sign is right?'],
    ['4 + 3 … 8', 'Compare 4 plus 3 with 8: which sign is right?'],
    ['3, 4, ?, 6: which number is missing?', '3, 4, blank, 6: which number is missing?'],
    ['?, 4, 5, 6: which number is missing?', 'blank, 4, 5, 6: which number is missing?'],
    ['9, 8, 7, ?', '9, 8, 7, blank?'],
    ['Which sign fits: >, < or =?', 'Which sign fits: greater than, less than or equals?'],
    ['7 > 5 and 5 < 7', '7 is greater than 5 and 5 is less than 7'],
    [
      'Put your number in place of ? to check.',
      'Put your number in place of the question mark to check.',
    ],
    ['Look at the ? first.', 'Look at the question mark first.'],
    ['The pencil is 8 cm long.', 'The pencil is 8 centimetres long.'],
    ['1 cm', '1 centimetre'],
    ['How many cm long is the pencil?', 'How many centimetres long is the pencil?'],
    ['Which clock shows 3:00?', "Which clock shows 3 o'clock?"],
    ['School starts at 7:30.', 'School starts at 7:30.'],
    [
      'Count 1, 2, 3… The last number you say is the answer.',
      'Count 1, 2, 3… The last number you say is the answer.',
    ],
  ])('%s', (shown, said) => {
    expect(spokenQuestion(shown, 'en')).toBe(said);
  });
});

describe('whatever was said once', () => {
  it.each(['vi', 'en'] as const)('stays the same when it is said again (%s)', (language) => {
    for (const [shown] of QUESTIONS) {
      const said = spokenQuestion(shown, language);
      expect(spokenQuestion(said, language), shown).toBe(said);
    }
  });
});

describe('every question of grade-1 maths', () => {
  afterEach(() => setLanguage('vi'));

  /** Signs, a blank, a unit or a clock a voice would skip or spell out. */
  const UNSAID = /[+−=<>]|(?<!\S)\?|\d\s*…\s*\d|\bcm\b|\d:00/;

  const textsOf = (item: Grade1Item): readonly string[] =>
    [item.story, ...item.steps.map((step) => step.prompt), ...item.hints.flat()]
      .map(renderGrade1Prompt)
      .filter(Boolean);

  it.each(
    GRADE1_ENTRIES.flatMap(({ id }) => (['vi', 'en'] as const).map((lang) => [id, lang] as const)),
  )('%s has words for all of it (%s)', (id, language: Language) => {
    setLanguage(language);
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 200; seed++)
        for (const text of textsOf(grade1ItemForSkill(id, mulberry32(seed), tier))) {
          const said = spokenQuestion(text, language);
          expect(said, text).not.toMatch(UNSAID);
          expect(said, text).toMatch(/\p{L}/u);
        }
  });

  it('counting to five is said word for word', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 200; seed++)
          for (const text of textsOf(grade1ItemForSkill('g1-count-to-5', mulberry32(seed), tier)))
            expect(spokenQuestion(text, language)).toBe(text);
    }
  });
});
