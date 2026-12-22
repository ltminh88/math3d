// The third hint of a measuring question told without its numbers (pure). The partial step names
// the story's own numbers, and when one of them is also the answer ("Tính 90 − 45" for an answer
// of 45) the child could copy it. The same step is then said in words, so asking for the third
// hint still says more than the second.
import type { PromptRef } from '../../reasoning/reasoning-types';

const vi = {
  wordsRuler: 'Bắt đầu đếm ở đầu trái của vật, đừng chỉ đọc số ở đầu phải.',
  wordsDiffMm: 'Đổi số xăng-ti-mét ra mi-li-mét, rồi trừ đi số mi-li-mét kia.',
  wordsDmToCm: 'Cái thước 20 cm dài đúng 2 dm. Vậy một nửa cái thước dài mấy xăng-ti-mét?',
  wordsWeights: 'Đọc số ghi trên từng quả cân, rồi cộng lại nhé.',
  wordsGramGap: 'Lấy số gam lớn hơn trừ đi số gam bé hơn nhé.',
  wordsSweetsLeft: 'Cộng hai gói trước, rồi trừ số gam kẹo mẹ đã lấy ra đĩa.',
  wordsGramExprLeft: 'Lấy tổng vừa tính, trừ tiếp số gam ghi trong câu hỏi.',
  wordsMlGap: 'Lấy số mi-li-lít ở bình nhiều nước trừ đi số ở bình ít nước.',
  wordsJugRead: 'Tính số mi-li-lít của một vạch trước, rồi nhân với số vạch có nước.',
  wordsMissingSide: 'Lấy chu vi trừ đi tổng độ dài các cạnh đã ghi số.',
  wordsSideFromPerim: 'Chia đều chu vi cho các cạnh bằng nhau của hình vuông.',
  wordsAreaFromPerim: 'Lấy độ dài cạnh vừa tìm được nhân với chính nó nhé.',
  wordsAreaRect: 'Xem mỗi hàng có mấy ô, có mấy hàng, rồi nhân hai số đó.',
  wordsDropGap: 'Mỗi bên: lấy nhiệt độ buổi trưa trừ buổi tối. Rồi lấy số lớn trừ số bé.',
};

const en: Record<keyof typeof vi, string> = {
  wordsRuler: 'Start counting at the left end; do not just read the number at the right.',
  wordsDiffMm: 'Change the centimetres to millimetres, then take the other length away.',
  wordsDmToCm: 'A 20 cm ruler is 2 dm long. How many centimetres is half of it?',
  wordsWeights: 'Read the number on each weight, then add them up.',
  wordsGramGap: 'Take the smaller number of grams away from the bigger one.',
  wordsSweetsLeft: 'Add the two bags first, then take away the sweets Mum put on the plate.',
  wordsGramExprLeft: 'Take the grams in the question away from the total you just found.',
  wordsMlGap: 'Take the millilitres in the emptier jug away from the fuller one.',
  wordsJugRead: 'Work out one mark in millilitres first, then multiply by the marks of water.',
  wordsMissingSide: 'Add the sides that have numbers, then take that away from the perimeter.',
  wordsSideFromPerim: 'Share the perimeter equally between the sides of the square.',
  wordsAreaFromPerim: 'Multiply the side you just found by itself.',
  wordsAreaRect: 'See how many squares are in a row and how many rows, then multiply.',
  wordsDropGap: 'For each one: noon minus evening. Then take the smaller from the bigger.',
};

export const WORKSHOP_STEP_WORDS = { vi, en };

const BY_QUESTION: Readonly<Record<string, keyof typeof vi>> = {
  askCmPart: 'wordsRuler',
  askLenCm: 'wordsRuler',
  askLenMm: 'wordsRuler',
  askLenChoose: 'wordsRuler',
  askDiffMm: 'wordsDiffMm',
  askDmToCm: 'wordsDmToCm',
  askItemG: 'wordsWeights',
  askWeightsTotal: 'wordsWeights',
  askHowMuchHeavier: 'wordsGramGap',
  askGramLeft: 'wordsSweetsLeft',
  askUnitExprLeft: 'wordsGramExprLeft',
  askMlDiff: 'wordsMlGap',
  askWaterMl: 'wordsJugRead',
  askMissing: 'wordsMissingSide',
  askSideFromPerim: 'wordsSideFromPerim',
  askAreaSquare: 'wordsAreaFromPerim',
  askAreaRect: 'wordsAreaRect',
  askRectArea: 'wordsAreaRect',
  askRedArea: 'wordsAreaRect',
  askRedPaperArea: 'wordsAreaRect',
  askPaperArea: 'wordsAreaRect',
  askDropDiff: 'wordsDropGap',
  askDropDiffDays: 'wordsDropGap',
};

/** The step of this question in words, or null when the rule of rung 2 has to do. */
export function stepInWords(question: string): PromptRef | null {
  const key = BY_QUESTION[question];
  return key ? { key } : null;
}
