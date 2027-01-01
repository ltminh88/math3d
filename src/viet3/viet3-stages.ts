// The stages of grade-3 Vietnamese, in blocks that follow the school year. A stage's number is
// its place in the child's saved stars: it never changes.
import { defineBlockWords } from '../grade1/grade1-block-words';

export interface Viet3Stage {
  readonly stage: number;
  readonly skills: readonly string[];
}

/** A block begins with a text to read; words, sentences and spelling follow. */
export const VIET3_BLOCKS = [
  { block: 1, from: 1, to: 4 },
  { block: 2, from: 5, to: 8 },
  { block: 3, from: 9, to: 12 },
  { block: 4, from: 13, to: 16 },
  { block: 5, from: 17, to: 18 },
] as const;

export const viet3SkillId = (stage: number): string => `viet3-stage${stage}`;

const STAGES = 18;
export const VIET3_STAGES: readonly Viet3Stage[] = Array.from({ length: STAGES }, (_, i) => ({
  stage: i + 1,
  skills: [viet3SkillId(i + 1)],
}));

const words = defineBlockWords('viet3Stages', {
  vi: {
    block1: 'Truyện, từ và câu',
    stage1: 'Truyện ngắn',
    guide1: 'Đọc hết truyện rồi mới trả lời nhé.',
    stage2: 'Từ quanh em',
    guide2: 'Từ ấy chỉ vật, việc hay đặc điểm nhỉ?',
    stage3: 'Ba kiểu câu đầu',
    guide3: 'Đọc cả câu, xem câu nói điều gì nhé.',
    stage4: 'Chữ dễ lẫn 1',
    guide4: 'Nhìn kĩ chữ đầu của mỗi tiếng nhé.',
    block2: 'Miêu tả và so sánh',
    stage5: 'Bài miêu tả',
    guide5: 'Đọc kĩ xem bài tả những gì nhé.',
    stage6: 'Trái ngược nhau',
    guide6: 'Nghĩ xem từ nào có nghĩa trái ngược nhé.',
    stage7: 'So sánh',
    guide7: 'Hai thứ ấy giống nhau ở điểm nào nhỉ?',
    stage8: 'Hỏi, khiến, cảm',
    guide8: 'Đọc câu như đang nói thật nhé.',
    block3: 'Thông tin và câu hỏi',
    stage9: 'Bài thông tin',
    guide9: 'Để ý số, giờ và ngày trong bài nhé.',
    stage10: 'Nghĩa giống nhau',
    guide10: 'Thay từ vào câu rồi đọc lại nhé.',
    stage11: 'Hỏi cho rõ',
    guide11: 'Xem câu hỏi về điều gì nhé.',
    stage12: 'Lời nói trong bài',
    guide12: 'Tìm xem ai đang nói nhé.',
    block4: 'Thơ và quê hương',
    stage13: 'Thơ ngắn',
    guide13: 'Đọc chậm từng dòng thơ nhé.',
    stage14: 'Quê hương, Trái Đất',
    guide14: 'Nghĩ xem từ ấy nói về gì nhé.',
    stage15: 'Chữ dễ lẫn 2',
    guide15: 'Nhìn kĩ chữ cái và dấu thanh nhé.',
    stage16: 'Xếp thành đoạn',
    guide16: 'Đọc hết các câu rồi mới xếp nhé.',
    block5: 'Truyện dài và ôn tập',
    stage17: 'Truyện dài',
    guide17: 'Truyện dài hơn một chút, cứ đọc chậm nhé.',
    stage18: 'Ôn cả năm',
    guide18: 'Mỗi câu một kiểu, cứ đọc kĩ nhé.',
  },
  en: {
    block1: 'Stories, words and sentences',
    stage1: 'Short stories',
    guide1: 'Read the whole story, then answer.',
    stage2: 'Words around me',
    guide2: 'Is it a thing, an action or a quality?',
    stage3: 'Three kinds of sentences',
    guide3: 'Read the whole sentence: what does it tell you?',
    stage4: 'Tricky letters 1',
    guide4: 'Look closely at how each word begins.',
    block2: 'Describing and comparing',
    stage5: 'Describing things',
    guide5: 'Read closely: what does the text describe?',
    stage6: 'Opposite meanings',
    guide6: 'Think which word means the opposite.',
    stage7: 'Comparisons',
    guide7: 'In what way are the two things alike?',
    stage8: 'Asking, telling, feeling',
    guide8: 'Read it as if you were saying it.',
    block3: 'Facts and questions',
    stage9: 'Information texts',
    guide9: 'Look out for numbers, times and dates.',
    stage10: 'Same meanings',
    guide10: 'Put the word into the sentence and read it again.',
    stage11: 'Asking clearly',
    guide11: 'Look at what the question is about.',
    stage12: 'Words people say',
    guide12: 'Find out who is speaking.',
    block4: 'Poems and home',
    stage13: 'Short poems',
    guide13: 'Read the poem slowly, line by line.',
    stage14: 'Home and Earth',
    guide14: 'Think what the word is about.',
    stage15: 'Tricky letters 2',
    guide15: 'Look closely at the letters and the tone marks.',
    stage16: 'Building a paragraph',
    guide16: 'Read all the sentences before you order them.',
    block5: 'Long stories and review',
    stage17: 'Long stories',
    guide17: 'This story is a little longer: take your time.',
    stage18: 'Whole-year review',
    guide18: 'A new kind of question each time: read closely.',
  },
});

export const viet3StageName = (stage: number): string => words.text(`stage${stage}`);
export const viet3StageGuide = (stage: number): string => words.text(`guide${stage}`);
export const viet3BlockName = (block: number): string => words.text(`block${block}`);
