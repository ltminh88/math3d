// A browser tells that a dialog has closed only after the code that closed it has come to its end.
// When that code has opened the next question by then, the news is about the one before.
import { beforeEach, expect, it, vi } from 'vitest';
import { wireDialog } from './dialog';
import { letQuestionBoxGo } from './question-box-stays-put';

const dialog = Object.assign(new EventTarget(), { open: false });

vi.mock('./icons', () => ({ byId: (id: string) => (id === 'dialog' ? dialog : {}) }));
vi.mock('./kit/next-step-rests', () => ({ restDoubleTaps: () => {} }));
vi.mock('./question-box-stays-put', () => ({
  holdQuestionBox: () => {},
  letQuestionBoxGo: vi.fn(),
}));
vi.mock('./quiz-answer', () => ({ finishQuizOnClose: () => {} }));
vi.mock('./map-overlay', () => ({ closeMap: () => {} }));
vi.mock('../levels/shared/level-gates', () => ({ isLevelRunning: () => false }));
vi.mock('./game-state', () => ({
  gameState: {},
  getWorld: () => ({ clearInput: () => {} }),
}));

vi.stubGlobal('document', { querySelector: () => null });
wireDialog();
beforeEach(() => vi.mocked(letQuestionBoxGo).mockClear());

it('lets go of the question when the dialog has closed', () => {
  dialog.open = false;
  dialog.dispatchEvent(new Event('close'));
  expect(letQuestionBoxGo).toHaveBeenCalledOnce();
});

it('keeps hold of the next question that stands there already', () => {
  dialog.open = true;
  dialog.dispatchEvent(new Event('close'));
  expect(letQuestionBoxGo).not.toHaveBeenCalled();
});
