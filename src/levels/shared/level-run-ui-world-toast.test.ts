// A level's panel covers the world, so a toast the world was still showing (the village greeting
// points at VLM, minutes away from any level) must not stay on top of the level's question.
import { describe, expect, it, vi } from 'vitest';

class FakeElement {
  hidden = false;
  className = '';
  type = '';
  innerHTML = '';
  tabIndex = 0;
  parentElement: FakeElement | undefined;
  readonly classList = { add: vi.fn(), remove: vi.fn() };
  isConnected = true;
  get lastElementChild(): FakeElement {
    return new FakeElement();
  }
  set textContent(_value: string) {}
  setAttribute() {}
  getAttribute() {
    return null;
  }
  addEventListener() {}
  append(child: FakeElement) {
    child.parentElement = this;
  }
  remove() {
    this.isConnected = false;
  }
  focus() {}
}

const shell = new FakeElement();
const canvas = new FakeElement();
shell.append(canvas);
const hud = new FakeElement();
const toast = new FakeElement();

vi.mock('../../ui/icons', () => ({
  byId: (id: string) => ({ world: canvas, hud, toast })[id],
  icon: () => '',
}));
vi.stubGlobal('document', { activeElement: null, createElement: () => new FakeElement() });
const { mountLevelRunUi } = await import('./level-run-ui');

describe('a level run and the world toast', () => {
  it('hides the toast the world was showing when the level opens', () => {
    toast.hidden = false;
    const ui = mountLevelRunUi('Field', () => {});
    expect(toast.hidden).toBe(true);
    ui.unmount();
  });
});
