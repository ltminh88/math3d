// "3 nhóm, mỗi nhóm 2 viên đá: 2 ×" over "3 = 6." is no sum any more. In the bridge quiz and in the
// practice dialog the hint and the remark hold every sum in one piece, as the lines of a level do.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { FakeElement } from '../levels/shared/level-controller-test-harness';
import { itemForSkill } from '../practice/item-for-skill';
import type { Question } from '../quiz/question-types';
import { buildWordProblemQuestion } from '../quiz/quiz-word-problem-question';

const REMARK = 'Bạn đặt tính lại 42 + 47, tính từ phải sang trái nhé.';
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ bump: vi.fn(), showToast: vi.fn() }));
vi.mock('./daily-item-picture', () => ({
  mountItemPicture: () => ({ after: vi.fn(), caption: vi.fn() }),
}));
vi.mock('../levels/shared/wrong-answer-feedback', async (original) => ({
  ...(await original<object>()),
  wrongAnswerFeedback: () => REMARK,
}));

/** Holds the sentence of the markup it is given, and one element for each selector. */
class Line extends FakeElement {
  onclick: (() => void) | null = null;
  readonly parts = new Map<string, Line>();
  set innerHTML(html: string) {
    const sentence = /^<p>(.*?)<\/p>/.exec(html)?.[1];
    if (sentence === undefined) return;
    this.part('p').children.length = 0;
    this.part('p').textContent = sentence;
  }
  part(selector: string): Line {
    const known = this.parts.get(selector);
    if (known) return known;
    const line = new Line();
    this.parts.set(selector, line);
    return line;
  }
  override querySelector(selector = ''): Line {
    return this.part(selector);
  }
  insertAdjacentHTML(): void {}
}
const sums = (line: FakeElement) =>
  line.children.filter((c) => c.className === 'kit-expr').map((c) => c.textContent);

const table = { id: 'm', factKey: 'mul:2x3', a: 2, b: 3, answer: 6, options: [], review: false };
const question = table as unknown as Question;
let page: Line;
let answers: Line[];
let made: Line[];
const byId = (id: string) => page.part(`#${id}`);

beforeEach(() => {
  page = new Line();
  made = [];
  answers = [6, 7].map((value) => Object.assign(new Line(), { dataset: { value: String(value) } }));
  vi.stubGlobal('document', {
    body: new Line(),
    getElementById: byId,
    querySelectorAll: () => answers,
    addEventListener: vi.fn(),
    createElement: () => {
      made.push(new Line());
      return made.at(-1);
    },
  });
  vi.stubGlobal('requestAnimationFrame', () => 0);
});
afterEach(() => vi.unstubAllGlobals());

describe('the bridge quiz', () => {
  it('holds a sum of its hint in one piece', async () => {
    const { gameState } = await import('./game-state');
    const { renderHint } = await import('./quiz-answer');
    gameState.question = question;
    gameState.hintLevel = 2;
    renderHint();
    expect(sums(byId('hint-area').part('p'))).toEqual(['2 + 2 + 2 = ?']);
    gameState.hintLevel = 3;
    renderHint();
    expect(sums(byId('hint-area').part('p'))).toEqual(['2 × 3 = 6.']);
  });

  it('holds a sum of the hint to a word problem in one piece', async () => {
    const { gameState } = await import('./game-state');
    const { renderHint } = await import('./quiz-answer');
    gameState.question = buildWordProblemQuestion('wp-times-compare', 3, {}, mulberry32(1));
    gameState.hintLevel = 3;
    renderHint();
    expect(sums(byId('hint-area').children[0] as FakeElement)).toHaveLength(1);
  });

  it('holds the sum of its praise in one piece', async () => {
    const { gameState } = await import('./game-state');
    const { answerQuestion } = await import('./quiz-answer');
    gameState.world = {
      setBridge: vi.fn(),
      burst: vi.fn(),
      player: { position: { clone: () => ({ add: () => ({}) }) } },
    } as never;
    for (const sound of ['unlock', 'correct', 'celebrate'] as const)
      vi.spyOn(gameState.audio, sound).mockImplementation(() => {});
    Object.assign(gameState, { quizMode: 'bridge', question, answered: false, wrongAnswers: [] });
    answerQuestion(6, answers[0] as never);
    expect(sums(byId('feedback'))).toEqual(['2 × 3 = 6.']);
  });
});

describe('the practice dialog', () => {
  it('holds the sums of a table question in one piece, in the hint and in the praise', async () => {
    const { gameState } = await import('./game-state');
    for (const sound of ['unlock', 'correct', 'hint'] as const)
      vi.spyOn(gameState.audio, sound).mockImplementation(() => {});
    const { mountQuizItem } = await import('./daily-quiz-item');
    mountQuizItem(question, false, { onAnswered: vi.fn(), onNext: vi.fn(), onLeave: vi.fn() });
    for (let rung = 1; rung <= 3; rung += 1) byId('hint').onclick?.();
    expect(sums(byId('hint-area').part('p'))).toEqual(['2 × 3 = 6.']);
    answers[0]?.onclick?.();
    expect(sums(byId('feedback'))).toHaveLength(1);
  });

  it('holds a sum in the remark on a wrong answer in one piece', async () => {
    const { gameState } = await import('./game-state');
    vi.spyOn(gameState.audio, 'hint').mockImplementation(() => {});
    const { mountSkillItem } = await import('./daily-skill-item');
    const item = itemForSkill('div-rem-floor', mulberry32(7), 1);
    const plan = { skillId: 'div-rem-floor', tier: 1, factKey: 'sk:div-rem-floor', item };
    const callbacks = { onAnswered: vi.fn(), onNext: vi.fn(), onLeave: vi.fn() };
    mountSkillItem(plan as never, false, new AbortController().signal, callbacks);
    const key = (text: string) => made.find((e) => e.textContent === text)?.click();
    const { answer } = item.steps[0] as { answer: number };
    for (const digit of `${answer + 1}✓`) key(digit);
    expect(sums(byId('dialog-content').part('.feedback'))).toEqual(['42 + 47,']);
  });
});
