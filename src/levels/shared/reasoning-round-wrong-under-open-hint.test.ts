// "Press Hint if you need it!" helps a child who has not asked for a hint. Under a hint that is
// already open it sent them back to the button, spent by then after the last rung, and on a
// small phone its second line took room from the picture.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { mountReasoningRound } from './reasoning-round-panel';
import { trr } from './reasoning-round-strings';

interface FakeElement {
  className: string;
  textContent: string;
  hidden: boolean;
  click(): void;
}

const created: FakeElement[] = [];

/** A page element that keeps its text and clicks; everything else the panel asks is ignored. */
function fakeElement(): FakeElement {
  const clicks: Array<() => void> = [];
  const children: unknown[] = [];
  const ignored = () => {};
  const element = {
    className: '',
    textContent: '',
    hidden: false,
    dataset: {},
    style: {},
    classList: { add: ignored, remove: ignored, toggle: ignored, contains: () => false },
    setAttribute: ignored,
    getAttribute: () => null,
    addEventListener: (type: string, handler: () => void) => {
      if (type === 'click') clicks.push(handler);
    },
    append: (...nodes: unknown[]) => void children.push(...nodes),
    appendChild: (node: unknown) => {
      children.push(node);
      return node;
    },
    replaceChildren: (...nodes: unknown[]) => void children.splice(0, children.length, ...nodes),
    remove: ignored,
    focus: ignored,
    contains: () => false,
    querySelector: () => null,
    querySelectorAll: () => [],
    get lastElementChild() {
      return children.at(-1) ?? null;
    },
    click: () => {
      for (const handler of clicks) handler();
    },
  };
  created.push(element);
  return element;
}

const press = (text: string) => created.find((el) => el.textContent.trim() === text)?.click();
const feedback = () =>
  created.find((el) => el.className.split(' ').includes('feedback'))?.textContent;

function mountWordProblem(): { answerWrong(): void } {
  vi.stubGlobal('document', {
    body: fakeElement(),
    activeElement: null,
    createElement: fakeElement,
    createTextNode: (text: string) => ({ textContent: text }),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  vi.stubGlobal('window', {});
  vi.stubGlobal('requestAnimationFrame', () => 0);
  const item = itemForSkill('wp-times-then-add', mulberry32(7), 1);
  mountReasoningRound({
    ui: fakeElement() as unknown as HTMLElement,
    signal: new AbortController().signal,
    audio: { tone: () => {}, hint: () => {}, correct: () => {} } as never,
    announce: () => {},
    plan: { skillId: 'wp-times-then-add', tier: 1, factKey: skillKey('wp-times-then-add'), item },
    eyebrow: '1/1',
    title: 'Thử thách',
    onRecorded: () => ({ xp: 0 }),
    nextLabel: 'Tiếp theo',
    onNext: () => {},
  });
  const step = playableSteps(item)[0];
  if (step?.kind !== 'number') throw new Error('expected a number step');
  return {
    answerWrong: () => {
      for (const digit of String(step.answer + 1)) press(digit);
      press('✓');
    },
  };
}

afterEach(() => {
  created.length = 0;
  vi.unstubAllGlobals();
});

describe('the sentence after a wrong answer', () => {
  it('points at the hint button while no hint is open', () => {
    mountWordProblem().answerWrong();
    expect(feedback()).toBe(trr('wrong'));
  });

  it('no longer points at the button under an open hint', () => {
    const round = mountWordProblem();
    created.find((el) => el.textContent.startsWith('💡'))?.click();
    round.answerWrong();
    expect(feedback()).toBe('Chưa đúng rồi, bạn thử lại nhé.');
  });

  it('drops the pointer as soon as the child opens a hint', () => {
    mountWordProblem().answerWrong();
    created.find((el) => el.textContent.startsWith('💡'))?.click();
    expect(feedback()).toBe('Chưa đúng rồi, bạn thử lại nhé.');
  });
});
