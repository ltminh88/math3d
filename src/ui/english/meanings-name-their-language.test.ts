// The Vietnamese meaning of an English word stays Vietnamese in an English
// game, too: a screen reader must not read it as if it were English.
import { beforeEach, expect, it, vi } from 'vitest';
import type { ValueCheckItem } from '../../english/english-types';
import {
  created,
  type FakeElement,
  stubDom,
} from '../../levels/shared/level-controller-test-harness';
import { widgetRoot } from './english-widget-layout';
import { mountValueCheckBoard } from './value-check-board';

// Placeholder text only: the real sentence, its meaning and its clip live in the pack.
const item: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: 'look-wb.value.1',
  unit: 1,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: 'look-wb-value-u1',
  clip: 'data:audio/mpeg;base64,AAAA',
  scenes: ['u1-b-2', 'u1-a-1', 'u1-b-5'],
  answer: 1,
};

beforeEach(() => {
  stubDom();
  created.length = 0;
});

/** The language that the element of this class names, or nothing. */
const languageOf = (name: string): string | undefined =>
  (created.find((el) => el.className === name) as (FakeElement & { lang?: string }) | undefined)
    ?.lang;

it('the line of meanings under a question says that it is Vietnamese', () => {
  widgetRoot(item, 'Cue', document);
  expect(languageOf('english-gloss')).toBe('vi');
});

it('so does the meaning of a sentence with three pictures', () => {
  const onAttempt = () => ({ correct: true, reveal: false });
  mountValueCheckBoard(item, { onAttempt, onSolved: vi.fn() }, { glosses: [], doc: document });
  expect(languageOf('english-vc-gloss')).toBe('vi');
});
