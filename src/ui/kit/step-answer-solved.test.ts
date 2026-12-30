// The tick line shows the whole thing just learned: a step may carry `solved`, the whole
// word or sentence as written, and answerText prefers it over the button or tiles alone.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { vietItemForStage } from '../../viet1/viet-generators';
import { renderVietPrompt } from '../../viet1/viet-strings';
import { answerText } from './step-answer-text';

const render = (prompt: { key: string; params?: Readonly<Record<string, number | string>> }) =>
  String(prompt.params?.word ?? prompt.params?.initial ?? prompt.key);

describe('answerText prefers the whole solved word or sentence', () => {
  it('a choice step shows its solved word, not the button alone', () => {
    const step: ReasoningStep = {
      kind: 'choice',
      prompt: { key: '' },
      solved: { key: 'word', params: { word: 'nghĩ' } },
      options: [
        { id: 'ngh', label: { key: 'initial', params: { initial: 'ngh' } }, correct: true },
        { id: 'ng', label: { key: 'initial', params: { initial: 'ng' } }, correct: false },
      ],
    };
    expect(answerText(step, render)).toBe('nghĩ');
  });

  it('an order step shows its solved sentence without commas', () => {
    const step: ReasoningStep = {
      kind: 'order',
      prompt: { key: '' },
      solved: { key: 'word', params: { word: 'bà giữ giỏ nho' } },
      tiles: ['giỏ nho', 'bà', 'giữ'].map((word) => ({ key: 'word', params: { word } })),
      answer: [1, 2, 0],
    };
    expect(answerText(step, render)).toBe('bà giữ giỏ nho');
  });

  it('a step without solved keeps the old line', () => {
    const step: ReasoningStep = {
      kind: 'order',
      prompt: { key: '' },
      tiles: ['bà', 'giữ'].map((word) => ({ key: 'word', params: { word } })),
      answer: [0, 1],
    };
    expect(answerText(step, render)).toBe('bà, giữ');
  });

  it('Vietnamese ordering and fill-initial questions settle on the whole word', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 4000 && seen.size < 2; seed++) {
      for (const [stage, tier] of [
        [4, 2],
        [2, 2],
      ] as const) {
        const item = vietItemForStage(stage, mulberry32(seed * 17 + stage), tier, { voice: true });
        if (item.kind !== 'order' && item.kind !== 'fill-initial') continue;
        seen.add(item.kind);
        const step = item.steps[0] as ReasoningStep;
        // An ordering question settles on its sentence printed as in a book.
        const settled =
          item.kind === 'order'
            ? `${item.word.charAt(0).toUpperCase()}${item.word.slice(1)}.`
            : item.word;
        expect(answerText(step, renderVietPrompt)).toBe(settled);
        expect(answerText(step, renderVietPrompt)).not.toContain(',');
      }
    }
    expect([...seen].sort()).toEqual(['fill-initial', 'order']);
  });
});
