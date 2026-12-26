// A wrong pick stays marked until its step is done, so the child sees what was tried already. The
// button can still be pressed, and pressing it again counts as another try.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StepAnswer } from '../../reasoning/reasoning-step-answers';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { createStepWidget } from './step-card-widget';

interface Part {
  className: string;
  textContent: string;
  dataset: Record<string, string>;
  attributes: Record<string, string>;
  press: () => void;
  wrong: boolean;
}

let made: Part[] = [];

/** Just enough of a page for the three widgets. */
function page(): Document {
  const createElement = () => {
    const classes = new Set<string>();
    const el = {
      className: '',
      textContent: '',
      dataset: {},
      attributes: {} as Record<string, string>,
      press: () => {},
      get wrong() {
        return classes.has('wrong');
      },
      classList: { add: (name: string) => classes.add(name), toggle: () => {} },
      setAttribute(name: string, value: string) {
        el.attributes[name] = value;
      },
      addEventListener(_type: string, run: () => void) {
        el.press = run;
      },
      append: () => {},
      appendChild: () => {},
      remove: () => {},
    };
    made.push(el);
    return el;
  };
  return {
    createElement,
    addEventListener: () => {},
    body: { appendChild: () => {} },
  } as unknown as Document;
}

/** The widget of `step` in a card that goes on to the next step after `right` or a third miss. */
function ask(step: object, right: StepAnswer): StepAnswer[] {
  const tried: StepAnswer[] = [];
  let current = 0;
  createStepWidget(
    step as ReasoningStep,
    {
      renderPrompt: (prompt) => prompt.key,
      currentStep: () => current,
      submit: (answer) => {
        tried.push(answer);
        if (answer === right || tried.length === 3) current += 1;
      },
    },
    page(),
  );
  return tried;
}

const button = (text: string) => made.find((part) => part.textContent === text) as Part;
const option = (id: string) => ({ id, label: { key: `answer ${id}` } });

beforeEach(() => {
  made = [];
  vi.stubGlobal('requestAnimationFrame', () => 0);
  return () => vi.unstubAllGlobals();
});

describe('a wrong pick stays marked', () => {
  it('among several answers', () => {
    const tried = ask({ kind: 'choice', options: ['a', 'b', 'c'].map(option) }, 'c');
    button('answer a').press();
    expect(button('answer a').wrong).toBe(true);
    expect(button('answer b').wrong).toBe(false);
    button('answer a').press();
    expect(tried).toEqual(['a', 'a']);
    button('answer c').press();
    expect(button('answer c').wrong, 'the right answer').toBe(false);
  });

  it('of Đúng and Sai', () => {
    ask({ kind: 'verdict' }, true);
    const verdict = (value: string) => made.find((part) => part.dataset.verdict === value) as Part;
    verdict('false').press();
    expect(verdict('false').wrong).toBe(true);
    verdict('true').press();
    expect(verdict('true').wrong).toBe(false);
  });

  it('on the number pad, where the display itself stays empty', () => {
    const tried = ask({ kind: 'number' }, 42);
    const display = made.find((part) => part.className === 'kit-pad__display') as Part;
    const type = (...keys: string[]) => {
      for (const key of keys) button(key).press();
    };
    expect(display.attributes, 'before the first try').not.toHaveProperty('data-tried');
    type('3', '6', '✓');
    expect(display.textContent).toBe('');
    expect(display.attributes['data-tried']).toBe('36');
    type('✓');
    expect(tried, 'an empty display sends nothing').toEqual([36]);
    expect(display.attributes['data-tried'], 'until the next digit').toBe('36');
    type('4');
    expect(display.textContent).toBe('4');
    expect(display.attributes['data-tried']).toBe('');
    type('2', '✓');
    expect(tried).toEqual([36, 42]);
    expect(display.attributes['data-tried'], 'the right number').toBe('');
  });
});
