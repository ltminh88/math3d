// A screen reader reads the guide's line aloud whenever it changes, and every hint has the guide
// ask the question once more: the same words, set again, were read out again.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createFieldHud } from './field-hud';

/** Just enough of a page for the panel: an element whose text is that of its children. */
class FakeElement {
  className = '';
  hidden = false;
  type = '';
  written = 0;
  private nodes: (FakeElement | string)[] = [];
  readonly classList = { add: () => {} };
  setAttribute(): void {}
  addEventListener(): void {}
  append(...nodes: (FakeElement | string)[]): void {
    this.written += 1;
    this.nodes.push(...nodes);
  }
  replaceChildren(...nodes: (FakeElement | string)[]): void {
    this.written += 1;
    this.nodes = nodes;
  }
  get children(): FakeElement[] {
    return this.nodes.filter((node) => typeof node !== 'string');
  }
  get textContent(): string {
    return this.nodes.map((node) => (typeof node === 'string' ? node : node.textContent)).join('');
  }
  set textContent(text: string) {
    this.written += 1;
    this.nodes = [text];
  }
}

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => new FakeElement() });
});
afterEach(() => vi.unstubAllGlobals());

it('changes the line of the guide only when it has something new to say', () => {
  const ignore = () => {};
  const page = new FakeElement() as unknown as HTMLElement;
  const { speech, speak } = createFieldHud(page, { rotate: ignore, hint: ignore });
  const line = (speech as unknown as FakeElement).children.at(-1);
  if (!line) throw new Error('the guide has no line');

  speak('Điền số còn thiếu: 8 × ? = 24');
  expect(line.textContent).toBe('Điền số còn thiếu: 8 × ? = 24');
  const { written } = line;
  speak('Điền số còn thiếu: 8 × ? = 24');
  expect(line.written).toBe(written);
  speak('Xoay ruộng thử xem: 3 × 8 cũng bằng 24 đấy!');
  expect(line.written).toBeGreaterThan(written);
  expect(line.textContent).toBe('Xoay ruộng thử xem: 3 × 8 cũng bằng 24 đấy!');
});
