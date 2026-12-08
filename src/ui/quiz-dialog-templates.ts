// Quiz dialog body markup. The multiplication template is the recovered one, byte-identical (DOM
// parity; quiz-dialog-templates.test.ts snapshots it); the word-problem template (phase 04) shares
// its answer buttons and footer. The division template (phase 11, daily practice) mirrors the
// multiplication one with `:` and a "phép chia" eyebrow.
import { parseFactKey } from '../learning/fact-key';
import type { Question } from '../quiz/question-types';
import { tableTriple } from '../quiz/table-question-forms';
import { icon } from './icons';
import { wordProblemTexts } from './quiz-word-problem-strings';
import { compareSignTexts, groupsTexts, whichFactTexts } from './table-form-strings';

export interface QuizView {
  bridgeMode: boolean;
  /** Built bridge segments and their total (the bridge eyebrow). */
  bridge: number;
  segments: number;
}

const answersHtml = (question: Question): string =>
  `<div class="answers">${question.options.map((option, index) => `<button class="answer" data-value="${option.value}"><kbd>${index + 1}</kbd><span>${option.label}</span></button>`).join('')}</div>`;

const footerHtml = (): string =>
  `<div id="feedback" class="feedback" aria-live="polite"></div><div id="hint-area" class="hint-area" hidden></div><div class="quiz-footer"><button id="hint" class="text-button">${icon('help')} Gợi ý cho mình</button><span>Không giới hạn thời gian</span></div><button id="next-question" class="primary wide" hidden>Tiếp tục ${icon('arrow')}</button>`;

const bridgeEyebrow = (view: QuizView): string => `ĐOẠN CẦU ${view.bridge + 1} / ${view.segments}`;

function mulBodyHtml(question: Question, view: QuizView): string {
  const { bridgeMode } = view;
  return `<div class="dialog-eyebrow">${bridgeMode ? bridgeEyebrow(view) : question.review ? 'ÔN LẠI PHÉP NHÂN' : 'LUYỆN TẬP CÙNG VLM'}</div><p class="question-intro">${bridgeMode ? `Mình cần <strong>${question.answer} viên đá</strong>. Phép nhân nào đúng?` : 'Bạn tìm được kết quả không?'}</p><div class="equation">${bridgeMode ? `<span class="stone-symbol">◆</span> ${question.answer} <small>viên đá</small>` : equationHtml(question)}</div>${answersHtml(question)}${footerHtml()}`;
}

/** The equation line for a table question (R188): the form decides which number is "?". */
function equationHtml(question: Question): string {
  const { x, y, z } = tableTriple(question);
  const div = question.factKey.startsWith('div:');
  switch (question.form) {
    case 'find-factor-a':
      return `? <span>×</span> ${y} <span>=</span> ${z}`;
    case 'find-factor-b':
      return `${x} <span>×</span> ? <span>=</span> ${z}`;
    case 'div-link':
      return div
        ? `? <span>:</span> ${y} <span>=</span> ${x}`
        : `${z} <span>:</span> ${y} <span>=</span> ?`;
    case 'count-on': {
      const terms = Array.from({ length: y - 1 }, (_, i) => (i + 1) * x);
      return `${terms.join(', ')}, ?`;
    }
    default:
      // Direct (and questions built before forms): byte-identical to the old line.
      return div
        ? `${question.a} <span>:</span> ${question.b} <span>=</span> ?`
        : `${question.a} <span>×</span> ${question.b} <span>=</span> ?`;
  }
}

/** Story + question of a word problem (text only: numbers from the generator, no user input). */
function wordBodyHtml(question: Question, view: QuizView): string {
  const texts = wordProblemTexts(question);
  const eyebrow = view.bridgeMode ? bridgeEyebrow(view) : texts.eyebrow;
  return `<div class="dialog-eyebrow">${eyebrow}</div><p class="question-intro quiz-word-badge">${texts.badge}</p><p class="quiz-word-story">${texts.story}</p><p class="quiz-word-ask">${texts.ask}</p>${answersHtml(question)}${footerHtml()}`;
}

function divBodyHtml(question: Question, view: QuizView): string {
  const { bridgeMode } = view;
  return `<div class="dialog-eyebrow">${bridgeMode ? bridgeEyebrow(view) : question.review ? 'ÔN LẠI PHÉP CHIA' : 'LUYỆN TẬP CÙNG VLM'}</div><p class="question-intro">Bạn tìm được kết quả không?</p><div class="equation">${equationHtml(question)}</div>${answersHtml(question)}${footerHtml()}`;
}

/** Story + question of the groups form (R188): like a word problem, but the fact's own triple. */
function groupsBodyHtml(question: Question, view: QuizView): string {
  const texts = groupsTexts(question);
  const eyebrow = view.bridgeMode ? bridgeEyebrow(view) : texts.eyebrow;
  return `<div class="dialog-eyebrow">${eyebrow}</div><p class="quiz-word-story">${texts.story}</p><p class="quiz-word-ask">${texts.ask}</p>${answersHtml(question)}${footerHtml()}`;
}

/** Ask of the which-fact form (phase 04): no story, the ask names the target. */
function whichFactBodyHtml(question: Question, view: QuizView): string {
  const texts = whichFactTexts(question);
  const eyebrow = view.bridgeMode ? bridgeEyebrow(view) : texts.eyebrow;
  return `<div class="dialog-eyebrow">${eyebrow}</div><p class="quiz-word-ask">${texts.ask}</p>${answersHtml(question)}${footerHtml()}`;
}

/** Ask of the compare-sign form (phase 04): the fact vs its comparison number. */
function compareSignBodyHtml(question: Question, view: QuizView): string {
  const texts = compareSignTexts(question);
  const eyebrow = view.bridgeMode ? bridgeEyebrow(view) : texts.eyebrow;
  return `<div class="dialog-eyebrow">${eyebrow}</div><p class="quiz-word-ask">${texts.ask}</p>${answersHtml(question)}${footerHtml()}`;
}

export function quizBodyHtml(question: Question, view: QuizView): string {
  if (question.word) return wordBodyHtml(question, view);
  if (question.form === 'groups') return groupsBodyHtml(question, view);
  if (question.form === 'which-fact') return whichFactBodyHtml(question, view);
  if (question.form === 'compare-sign') return compareSignBodyHtml(question, view);
  return parseFactKey(question.factKey)?.op === 'div'
    ? divBodyHtml(question, view)
    : mulBodyHtml(question, view);
}
