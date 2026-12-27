// The three signs that answer a comparison, always in the same order: a child finds each sign in its
// place and has only the numbers to think about.
import type { ChoiceOption } from '../reasoning/reasoning-types';

export const signOptions = (left: number, right: number): ChoiceOption[] => [
  { id: 'more', label: { key: 'more' }, correct: left > right },
  { id: 'less', label: { key: 'less' }, correct: left < right },
  { id: 'same', label: { key: 'same' }, correct: left === right },
];
