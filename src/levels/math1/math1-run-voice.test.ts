import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReasoningItem } from '../../reasoning/reasoning-types';

const heard: string[] = [];
let question: () => string = () => '';
vi.mock('../../ui/kit/question-speaker', () => ({
  mountQuestionSpeaker: (card: { name: string }, options: { question: () => string }) => {
    question = options.question;
    heard.push(`${card.name}: ${options.question()}`);
    return {
      say: (text: string) => heard.push(`${card.name}: ${text}`),
      stop: () => heard.push(`${card.name} is quiet`),
    };
  },
}));
vi.mock('../../grade1/question-aloud', () => ({
  questionAloud: (item: { name: string }, step: number) => `${item.name}, step ${step}`,
}));
const { createRunVoice } = await import('./math1-run-voice');

const card = (name: string) => ({ name }) as unknown as HTMLElement;
const item = (name: string) => ({ name }) as unknown as ReasoningItem;

describe('the voice of a run of grade-1 maths', () => {
  beforeEach(() => heard.splice(0));

  it('reads each question, then its hints and what was wrong', () => {
    const voice = createRunVoice(new AbortController().signal);
    voice.ask(card('first card'), item('apples'), () => 0);
    voice.remark('count once more');
    voice.over('');
    voice.ask(card('second card'), item('hens'), () => 0);
    expect(heard).toEqual([
      'first card: apples, step 0',
      'first card: count once more',
      'first card is quiet',
      'second card: hens, step 0',
    ]);
  });

  it('says nothing before the first question and nothing once one is over', () => {
    const voice = createRunVoice(new AbortController().signal);
    voice.remark('too early');
    voice.ask(card('card'), item('apples'), () => 0);
    voice.over('here is the answer');
    voice.remark('the words of the next question');
    expect(heard).toEqual(['card: apples, step 0', 'card: here is the answer']);
  });

  it('is quiet once the run is over, also in the middle of the last words', () => {
    const voice = createRunVoice(new AbortController().signal);
    voice.ask(card('card'), item('apples'), () => 0);
    voice.over('here is the answer');
    voice.end();
    voice.remark('too late');
    expect(heard.slice(1)).toEqual(['card: here is the answer', 'card is quiet']);
  });

  it('asks for the step the child is at when the loudspeaker is pressed later', () => {
    let step = 0;
    createRunVoice(new AbortController().signal).ask(card('card'), item('apples'), () => step);
    step = 1;
    expect(question()).toBe('apples, step 1');
  });
});
