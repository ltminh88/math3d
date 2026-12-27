// A dialog asked for while a level loads or runs is refused, and the caller
// must hear about it: wiring the refused dialog's buttons threw
// "Cannot set properties of null" when a fast tap opened settings and the
// save-code box while a level was still loading.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => {
  const elements = new Map<string, Record<string, unknown>>();
  const element = (id: string) => {
    let el = elements.get(id);
    if (!el) {
      el = { id, hidden: true, open: false, innerHTML: '', focus: vi.fn() };
      el.showModal = vi.fn(() => {
        (el as { open: boolean }).open = true;
      });
      elements.set(id, el);
    }
    return el;
  };
  const world = { active: true, paused: false, clearInput: vi.fn() };
  return { elements, element, world, levelRunning: { value: true } };
});

vi.mock('../levels/shared/level-gates', () => ({
  isLevelRunning: () => h.levelRunning.value,
  currentGateStatus: () => 'open',
  gateStateText: () => '',
}));
// Only the dialog shell exists; the refused dialog's own elements never land.
vi.mock('./icons', () => ({
  byId: (id: string) => (id === 'dialog' || id === 'dialog-content' ? h.element(id) : null),
  icon: () => '',
}));
vi.mock('./game-state', () => ({
  gameState: { mapOpen: false, dialogKind: '', progress: {}, audio: {} },
  getWorld: () => h.world,
}));
vi.mock('./quiz-answer', () => ({ finishQuizOnClose: vi.fn() }));
vi.mock('../i18n/legacy-translator', () => ({
  translateLongText: (s: string) => s,
  translateText: (s: string) => s,
  translateDomTree: () => {},
}));

const { openDialog } = await import('./dialog');
const { openSaveCodeImport } = await import('./save-code-dialog');
const { openSettings } = await import('./settings-dialog');

beforeEach(() => {
  h.elements.clear();
  h.levelRunning.value = true;
});

describe('a dialog refused while a level runs', () => {
  it('openDialog says it refused', () => {
    expect(openDialog('VLM', '<p>hi</p>', 'milo')).toBe(false);
    h.levelRunning.value = false;
    expect(openDialog('VLM', '<p>hi</p>', 'milo')).toBe(true);
  });

  it('the save-code box does not wire buttons that never landed', () => {
    expect(() => openSaveCodeImport()).not.toThrow();
  });

  it('settings does not wire buttons that never landed', () => {
    expect(() => openSettings()).not.toThrow();
  });
});
