// The bridge quiz hint's stone groups: a × b reads "a taken b times", so the
// picture is b groups of a stones, and the aria-label says the same counts.
import { describe, expect, it, vi } from 'vitest';
import type { Question } from '../quiz/question-types';

vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ bump: vi.fn(), showToast: vi.fn() }));

/** Minimal DOM stand-in, as in quiz-answer-practice-coin.test.ts. */
class FakeElement {
  hidden = false;
  disabled = false;
  innerHTML = '';
  textContent = '';
  replaceChildren(): void {}
  focus(): void {}
}

const byIdRegistry = new Map<string, FakeElement>();
vi.stubGlobal('document', {
  getElementById: (id: string): FakeElement => {
    let element = byIdRegistry.get(id);
    if (!element) {
      element = new FakeElement();
      byIdRegistry.set(id, element);
    }
    return element;
  },
  querySelectorAll: (): FakeElement[] => [],
  createElement: (): FakeElement => new FakeElement(),
});

describe('bridge hint stone groups', () => {
  it('draws b groups of a stones with a matching aria-label', async () => {
    const { gameState } = await import('./game-state');
    const { renderHint } = await import('./quiz-answer');
    gameState.question = {
      id: 'm3_6',
      factKey: 'mul:3x6',
      a: 3,
      b: 6,
      answer: 18,
      options: [],
      review: false,
    } as Question;
    gameState.hintLevel = 1;
    renderHint();
    const html = byIdRegistry.get('hint-area')?.innerHTML ?? '';
    expect(html).toContain('aria-label="6 nhóm, mỗi nhóm có 3 viên đá"');
    expect(html.match(/class="stone-group"/g)).toHaveLength(6);
    expect(html.match(/<i><\/i>/g)).toHaveLength(18);
    for (const group of html.match(/<div class="stone-group">.*?<\/div>/g) ?? []) {
      expect(group.match(/<i><\/i>/g)).toHaveLength(3);
    }
  });
});
