// The stages of grade-1 Vietnamese written so far, in blocks of four. A stage's
// number is its place in the child's saved stars: it never changes.
import { defineBlockWords } from '../../grade1/grade1-block-words';

export interface VietStage {
  readonly stage: number;
  readonly skills: readonly string[];
}

export const VIET1_BLOCKS = [
  { block: 1, from: 1, to: 4 },
  { block: 2, from: 5, to: 8 },
] as const;

export const VIET1_STAGES: readonly VietStage[] = [
  { stage: 1, skills: ['viet1-stage1'] },
  { stage: 2, skills: ['viet1-stage2'] },
  { stage: 3, skills: ['viet1-stage3'] },
  { stage: 4, skills: ['viet1-stage4'] },
  { stage: 5, skills: ['viet1-stage5'] },
  { stage: 6, skills: ['viet1-stage6'] },
  { stage: 7, skills: ['viet1-stage7'] },
  { stage: 8, skills: ['viet1-stage8'] },
];

const words = defineBlockWords('viet1Stages', {
  vi: {
    block1: 'Âm và dấu',
    stage1: 'A, B, C',
    guide1: 'Đọc chậm từng tiếng nhé.',
    stage2: 'M, N, G',
    guide2: 'Đọc to âm đầu của mỗi tiếng nhé.',
    stage3: 'R, S, T',
    guide3: 'Nhìn kĩ chữ đầu mỗi tiếng nhé.',
    stage4: 'Lá khô',
    guide4: 'Đọc cả cụm từ thật chậm nhé.',
    block2: 'Vần',
    stage5: 'Vần n và m',
    guide5: 'Nhìn kĩ chữ cuối của vần nhé.',
    stage6: 'Vần i, y, o, u',
    guide6: 'Đọc to cả vần rồi hãy chọn nhé.',
    stage7: 'Vần c, t, p',
    guide7: 'Nhìn kĩ chữ cuối: c, t hay p nhé.',
    stage8: 'Vần nh, ch, ng',
    guide8: 'Nhìn kĩ hai chữ cuối của vần nhé.',
  },
  en: {
    block1: 'Sounds and tones',
    stage1: 'A, B, C',
    guide1: 'Read each word slowly.',
    stage2: 'M, N, G',
    guide2: 'Say the first sound of each word.',
    stage3: 'R, S, T',
    guide3: 'Look at the first letter of each word.',
    stage4: 'Lá khô',
    guide4: 'Read the whole phrase slowly.',
    block2: 'Rhymes',
    stage5: 'Rhymes in n and m',
    guide5: 'Look at the last letter of the rhyme.',
    stage6: 'Rhymes in i, y, o, u',
    guide6: 'Say the whole rhyme, then choose.',
    stage7: 'Rhymes in c, t, p',
    guide7: 'Look at the last letter: c, t or p.',
    stage8: 'Rhymes in nh, ch, ng',
    guide8: 'Look at the last two letters of the rhyme.',
  },
});

export const vietStageName = (stage: number): string => words.text(`stage${stage}`);
export const vietStageGuide = (stage: number): string => words.text(`guide${stage}`);
export const vietBlockName = (block: number): string => words.text(`block${block}`);
