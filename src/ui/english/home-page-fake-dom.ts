// Test-only: just enough of a page for the parts of the child's start page (its tabs, its blocks of
// stages). Elements sit in a real tree, so a test can see that nothing was added, or that the same
// button still stands there. Imported only by *.test.ts.
import { vi } from 'vitest';

export class FakeElement {
  className = '';
  type = '';
  disabled = false;
  hidden = false;
  textContent = '';
  parent: FakeElement | undefined;
  children: FakeElement[] = [];
  readonly dataset: Record<string, string> = {};
  private readonly attributes = new Map<string, string>();
  private readonly clicks: (() => void)[] = [];

  constructor(readonly tagName: string) {}

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }
  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }
  addEventListener(_type: 'click', listener: () => void): void {
    this.clicks.push(listener);
  }
  click(): void {
    for (const listener of this.clicks) listener();
  }

  remove(): void {
    if (this.parent) this.parent.children = this.parent.children.filter((one) => one !== this);
    this.parent = undefined;
  }
  private put(at: number, nodes: FakeElement[]): void {
    for (const node of nodes) node.remove();
    for (const node of nodes) node.parent = this;
    this.children.splice(at, 0, ...nodes);
  }
  append(...nodes: FakeElement[]): void {
    for (const node of nodes) node.remove();
    this.put(this.children.length, nodes);
  }
  prepend(...nodes: FakeElement[]): void {
    this.put(0, nodes);
  }
  replaceChildren(...nodes: FakeElement[]): void {
    for (const child of [...this.children]) child.remove();
    this.append(...nodes);
  }
  replaceWith(...nodes: FakeElement[]): void {
    const { parent } = this;
    if (!parent) return;
    const at = parent.children.indexOf(this);
    this.remove();
    parent.put(at, nodes);
  }

  /** Every element below this one, in reading order. */
  all(): FakeElement[] {
    return this.children.flatMap((child) => [child, ...child.all()]);
  }
  /** Only `.a-class`. */
  querySelectorAll(selector: string): FakeElement[] {
    return this.all().filter((one) => one.className.split(' ').includes(selector.slice(1)));
  }
  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

export const element = (className: string, tagName = 'div'): FakeElement =>
  Object.assign(new FakeElement(tagName), { className });

export function stubPage(): void {
  vi.stubGlobal('document', { createElement: (tagName: string) => new FakeElement(tagName) });
}
