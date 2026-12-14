// The practice cell's once-a-day coin, end to end through answerQuestion with
// a real store: wallet, XP, the floating pop and the feedback line must agree,
// the bridge must keep its frozen reward, and the stored mark must survive a
// reload under its own key. (The gate alone is covered in
// practice-coin-gate.test.ts; these tests pin the wiring into the quiz.)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dayNumber } from '../learning/daily-intervals';
import {
  DAILY_PLAY_KEY,
  lessonPlayKey,
  levelPlayKey,
  playsOn,
  replayTierForPlays,
} from '../learning/replay-pay';
import type { Question } from '../quiz/question-types';
import { openGameStore } from '../store/game-store';
import { createMemoryGameDb } from '../store/memory-database';

vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ bump: vi.fn(), showToast: vi.fn() }));

/** Minimal DOM stand-in: elements record text/children; ids are created on demand. */
class FakeElement {
  hidden = false;
  disabled = false;
  className = '';
  innerHTML = '';
  textContent = '';
  readonly children: FakeElement[] = [];
  readonly insertedHtml: string[] = [];
  private readonly classes = new Set<string>();
  readonly classList = {
    add: (name: string) => this.classes.add(name),
    remove: (name: string) => this.classes.delete(name),
    toggle: (name: string) => this.classes.has(name),
    contains: (name: string) => this.classes.has(name),
  };
  append(child: FakeElement): void {
    this.children.push(child);
  }
  replaceChildren(...children: FakeElement[]): void {
    this.children.length = 0;
    this.children.push(...children);
  }
  insertAdjacentHTML(_position: string, html: string): void {
    this.insertedHtml.push(html);
  }
  addEventListener(): void {}
  setAttribute(): void {}
  focus(): void {}
  querySelector(): FakeElement {
    return new FakeElement();
  }
}

const byIdRegistry = new Map<string, FakeElement>();
const answerButtons: FakeElement[] = [];
const fakeDocument = {
  getElementById: (id: string): FakeElement => {
    let element = byIdRegistry.get(id);
    if (!element) {
      element = new FakeElement();
      byIdRegistry.set(id, element);
    }
    return element;
  },
  querySelectorAll: (): FakeElement[] => answerButtons,
  createElement: (): FakeElement => new FakeElement(),
};
vi.stubGlobal('document', fakeDocument);

const question: Question = {
  id: 'm3_4',
  factKey: 'mul:3x4',
  a: 3,
  b: 4,
  answer: 12,
  options: [],
  review: false,
};

/** Fresh modules (a fresh sitting: no in-memory latch), one real store connected. */
async function loadQuiz(store: Awaited<ReturnType<typeof openGameStore>>) {
  vi.resetModules();
  byIdRegistry.clear();
  answerButtons.length = 0;
  const { gameState } = await import('./game-state');
  const { connectStore, flushProgress } = await import('./progress-sync');
  const { answerQuestion } = await import('./quiz-answer');
  connectStore(store);
  gameState.world = {
    setBridge: vi.fn(),
    burst: vi.fn(),
    player: { position: { clone: () => ({ add: () => ({}) }) } },
  } as never;
  for (const method of ['unlock', 'correct', 'hint', 'celebrate'] as const) {
    vi.spyOn(gameState.audio, method).mockImplementation(() => {});
  }
  const answer = (mode: 'practice' | 'bridge', value: number) => {
    gameState.quizMode = mode;
    gameState.question = question;
    gameState.answered = false;
    gameState.wrongAnswers = [];
    gameState.hintLevel = 0;
    gameState.questionShownAt = performance.now();
    const button = new FakeElement();
    answerButtons.push(button);
    const before = { xp: gameState.progress.xp, coins: gameState.progress.coins };
    answerQuestion(value, button as never);
    return {
      paid: {
        xp: gameState.progress.xp - before.xp,
        coins: gameState.progress.coins - before.coins,
      },
      pop: button.children[0]?.textContent,
      feedback: fakeDocument.getElementById('feedback').textContent,
    };
  };
  /** A wrong pick on the open question, then the correct one (half tier). */
  const wrongThenCorrect = (mode: 'practice' | 'bridge', wrongPicks: number) => {
    gameState.quizMode = mode;
    gameState.question = question;
    gameState.answered = false;
    gameState.wrongAnswers = [];
    gameState.hintLevel = 0;
    gameState.questionShownAt = performance.now();
    for (let i = 0; i < wrongPicks; i++) {
      const wrong = new FakeElement();
      answerButtons.push(wrong);
      answerQuestion(11 - i, wrong as never);
    }
    const button = new FakeElement();
    answerButtons.push(button);
    const before = { xp: gameState.progress.xp, coins: gameState.progress.coins };
    answerQuestion(question.answer, button as never);
    return {
      paid: {
        xp: gameState.progress.xp - before.xp,
        coins: gameState.progress.coins - before.coins,
      },
      pop: button.children[0]?.textContent,
      feedback: fakeDocument.getElementById('feedback').textContent,
    };
  };
  return { gameState, answer, wrongThenCorrect, flushProgress };
}

beforeEach(() => {
  byIdRegistry.clear();
  answerButtons.length = 0;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('practice cell coin through answerQuestion', () => {
  it('the first correct answer pays coins, the second pays XP and praise only', async () => {
    const store = await openGameStore({ db: createMemoryGameDb() });
    const { answer, flushProgress } = await loadQuiz(store);

    const first = answer('practice', question.answer);
    expect(first.paid).toEqual({ xp: 10, coins: 5 });
    expect(first.pop).toBe('+10 XP · +5');
    expect(first.feedback).toContain('✓ Chính xác!');
    expect(first.feedback).toContain('+10 XP · +5 xu');

    const second = answer('practice', question.answer);
    expect(second.paid).toEqual({ xp: 10, coins: 0 });
    expect(second.pop).toBe('+10 XP');
    expect(second.feedback).toContain('✓ Chính xác!');
    expect(second.feedback).toContain('+10 XP');
    expect(second.feedback).not.toContain('+0');
    expect(second.feedback).not.toContain('xu');
    await flushProgress();
    store.close();
  });

  it('the bridge keeps its frozen reward after the practice coin is used', async () => {
    const store = await openGameStore({ db: createMemoryGameDb() });
    const { answer, wrongThenCorrect, flushProgress } = await loadQuiz(store);

    expect(answer('practice', question.answer).paid).toEqual({ xp: 10, coins: 5 });
    expect(answer('practice', question.answer).paid).toEqual({ xp: 10, coins: 0 });

    const bridgeFirst = answer('bridge', question.answer);
    expect(bridgeFirst.paid).toEqual({ xp: 10, coins: 5 });
    expect(bridgeFirst.pop).toBe('+10 XP · +5');
    expect(bridgeFirst.feedback).toContain('+5 xu');

    const bridgeSecond = wrongThenCorrect('bridge', 1);
    expect(bridgeSecond.paid).toEqual({ xp: 5, coins: 2 });
    expect(bridgeSecond.feedback).toContain('+2 xu');

    const bridgeThird = wrongThenCorrect('bridge', 2);
    expect(bridgeThird.paid).toEqual({ xp: 0, coins: 0 });
    expect(bridgeThird.pop).toBeUndefined();
    expect(bridgeThird.feedback).not.toContain('+0');
    await flushProgress();
    store.close();
  });

  it('after a reload the stored mark still caps the day, under its own key', async () => {
    const store = await openGameStore({ db: createMemoryGameDb() });
    const first = await loadQuiz(store);
    expect(first.answer('practice', question.answer).paid).toEqual({ xp: 10, coins: 5 });
    await vi.waitFor(() => expect(store.getSnapshot().playedToday).toBeDefined());

    const played = store.getSnapshot().playedToday;
    expect(played?.keys).toEqual(['practice']);
    const day = dayNumber(Date.now());
    for (const key of [DAILY_PLAY_KEY, levelPlayKey('field', 1), lessonPlayKey(1)]) {
      expect(replayTierForPlays(playsOn(played, day, key))).toBe('full');
    }

    // Reload: fresh modules (no in-memory latch), same store and its mark.
    const reloaded = await loadQuiz(store);
    const after = reloaded.answer('practice', question.answer);
    expect(after.paid).toEqual({ xp: 10, coins: 0 });
    expect(after.pop).toBe('+10 XP');
    expect(after.feedback).toContain('✓ Chính xác!');
    expect(after.feedback).not.toContain('+0');
    expect(store.getSnapshot().playedToday?.keys).toEqual(['practice']);
    await reloaded.flushProgress();
    store.close();
  });
});
