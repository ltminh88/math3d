// The two new ways of answering inside a step card: a word tapped in its
// sentence (one, or several then Xong) and cards sorted into groups. The card
// is the same one a stage and the practice box mount, and a settled step
// leaves its answer behind as words that can be read aloud.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PromptRef, ReasoningItem, ReasoningStep } from '../../reasoning/reasoning-types';
import { openSmallPage, type SmallElement } from './small-dom-for-tests';
import { answerText } from './step-answer-text';
import { createStepCard } from './step-card';

afterEach(() => vi.unstubAllGlobals());

const ref = (key: string): PromptRef => ({ key });
const render = (prompt: PromptRef): string => prompt.key;

const inTextChoice: ReasoningStep = {
  kind: 'choice',
  prompt: ref('Chạm vào con vật'),
  options: [
    { id: 'cat', label: ref('mèo'), correct: true },
    { id: 'table', label: ref('bàn'), correct: false },
    { id: 'dog', label: ref('chó'), correct: false },
  ],
  inText: ['Con ', 0, ' ngủ cạnh ', 1, ', con ', 2, ' chạy.'],
};

const inTextMulti: ReasoningStep = {
  kind: 'multi',
  prompt: ref('Chạm vào các con vật'),
  options: [
    { id: 'cat', label: ref('mèo'), correct: true },
    { id: 'table', label: ref('bàn'), correct: false },
    { id: 'dog', label: ref('chó'), correct: true },
  ],
  inText: ['Con ', 0, ', cái ', 1, ' và con ', 2, '.'],
};

const groupsMatch: ReasoningStep = {
  kind: 'match',
  prompt: ref('Xếp vào nhóm'),
  left: ['mèo', 'bàn', 'chó', 'ghế'].map(ref),
  right: [{ label: ref('con vật') }, { label: ref('đồ vật') }],
  pairs: [0, 1, 0, 1],
  groups: true,
};

function mount(steps: ReasoningStep[]) {
  const page = openSmallPage();
  const answers: { stepIndex: number; correct: boolean }[] = [];
  let completed = 0;
  const item: ReasoningItem = {
    skillId: 'test-new-ways',
    tier: 1,
    story: ref('Một câu chuyện'),
    steps,
    work: [],
  };
  const card = createStepCard(
    item,
    {
      render,
      onAnswer: (event) => answers.push(event),
      onComplete: () => {
        completed += 1;
      },
    },
    page as unknown as Document,
  );
  page.body.append(card.element as unknown as SmallElement);
  const root = card.element as unknown as SmallElement;
  const byAttr = (name: string, value: string) => {
    const found = root.querySelectorAll(`[${name}]`).find((b) => b.getAttribute(name) === value);
    if (!found) throw new Error(`no [${name}="${value}"]`);
    return found;
  };
  return { card, root, answers, byAttr, completed: () => completed };
}

describe('the new ways inside a step card', () => {
  it('a word in the sentence answers the step, wrong first then right', () => {
    const { root, answers, byAttr } = mount([inTextChoice]);
    expect(root.querySelector('.kit-choices button')).not.toBeNull();
    byAttr('data-choice', 'table').click();
    expect(answers).toEqual([{ stepIndex: 0, correct: false, answer: 'table' }]);
    expect(byAttr('data-choice', 'table').classList.contains('wrong')).toBe(true);
    byAttr('data-choice', 'cat').click();
    expect(answers.at(-1)?.correct).toBe(true);
    const done = root.querySelector('.kit-step__answer');
    expect(done?.textContent).toContain('Con mèo ngủ cạnh bàn, con chó chạy.');
    // The whole sentence stands, the right word picked out; a screen reader hears that word alone.
    expect(done?.querySelectorAll('.kit-step__answer-word').map((one) => one.textContent)).toEqual([
      'mèo',
    ]);
    expect(done?.getAttribute('aria-label')).toBeNull();
    // What is seen is hidden from the screen reader, which hears the sr-only word.
    const seen = done?.querySelector('[aria-hidden="true"]');
    expect(seen?.textContent).toContain('Con mèo ngủ cạnh bàn, con chó chạy.');
    expect(done?.querySelector('.kit-sr-only')?.getAttribute('aria-hidden')).toBeNull();
    expect(done?.querySelector('.kit-sr-only')?.textContent).toContain('mèo');
    expect(done?.querySelector('.kit-sr-only')?.textContent).not.toContain('bàn');
  });

  it('several words in the sentence answer together at Xong', () => {
    const { root, answers, byAttr } = mount([inTextMulti]);
    byAttr('data-choice', 'cat').click();
    byAttr('data-choice', 'dog').click();
    root.querySelector('.kit-multi__done')?.click();
    expect(answers).toEqual([{ stepIndex: 0, correct: true, answer: ['cat', 'dog'] }]);
    const done = root.querySelector('.kit-step__answer');
    expect(done?.textContent).toContain('Con mèo, cái bàn và con chó.');
    expect(done?.querySelectorAll('.kit-step__answer-word').map((one) => one.textContent)).toEqual([
      'mèo',
      'chó',
    ]);
    expect(done?.getAttribute('aria-label')).toBeNull();
    expect(done?.querySelector('.kit-sr-only')?.textContent).toContain('mèo');
    expect(done?.querySelector('.kit-sr-only')?.textContent).toContain('chó');
    expect(done?.querySelector('.kit-sr-only')?.textContent).not.toContain('bàn');
  });

  it('a wrong Xong lets the words of the sentence go', () => {
    const { root, answers, byAttr } = mount([inTextMulti]);
    byAttr('data-choice', 'cat').click();
    byAttr('data-choice', 'table').click();
    root.querySelector('.kit-multi__done')?.click();
    expect(answers.at(-1)?.correct).toBe(false);
    expect(byAttr('data-choice', 'cat').getAttribute('aria-pressed')).toBe('false');
    expect(byAttr('data-choice', 'table').getAttribute('aria-pressed')).toBe('false');
  });

  it('cards sorted into groups answer the step', () => {
    const { root, answers, byAttr, completed } = mount([groupsMatch]);
    for (const [card, group] of [
      ['0', '0'],
      ['1', '1'],
      ['2', '0'],
      ['3', '1'],
    ] as const) {
      byAttr('data-left', card).click();
      byAttr('data-right', group).click();
    }
    root.querySelector('.kit-match__done')?.click();
    expect(answers).toEqual([{ stepIndex: 0, correct: true, answer: [0, 1, 0, 1] }]);
    expect(completed()).toBe(1);
    expect(root.querySelector('.kit-step__answer')?.textContent).toContain(
      'con vật: mèo, chó; đồ vật: bàn, ghế',
    );
  });
});

describe('the answer a settled step leaves behind', () => {
  it('reads an in-sentence answer as the sentence itself', () => {
    expect(answerText(inTextChoice, render)).toBe('Con mèo ngủ cạnh bàn, con chó chạy.');
    expect(answerText(inTextMulti, render)).toBe('Con mèo, cái bàn và con chó.');
  });

  it('reads a sorting by group, each group with its cards', () => {
    expect(answerText(groupsMatch, render)).toBe('con vật: mèo, chó; đồ vật: bàn, ghế');
  });

  it('leaves an ordinary pairing as it was', () => {
    const pairing: ReasoningStep = { ...groupsMatch, groups: undefined };
    expect(answerText(pairing, render)).toBe(
      'mèo = con vật, bàn = đồ vật, chó = con vật, ghế = đồ vật',
    );
  });
});
