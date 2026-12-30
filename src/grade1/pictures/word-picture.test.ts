// The word picture of grade-1 Vietnamese, read back from the drawing: one picture or two,
// labelled only "Tranh", and the same picture standing in an answer button. A self-drawn
// `svg:` picture draws, never prints its code as words. Runs in node with a stubbed document.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawGrade1Picture, hasGrade1Picture } from './grade1-picture-registry';
import { shapeInAButton } from './shape-in-a-button';

class FakeSvg {
  readonly children: FakeSvg[] = [];
  textContent = '';
  private readonly attrs = new Map<string, string>();
  private readonly classes = new Set<string>();
  constructor(readonly tag: string) {}
  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
    if (name === 'class') for (const one of value.split(' ')) this.classes.add(one);
  }
  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }
  append(...nodes: FakeSvg[]): void {
    this.children.push(...nodes);
  }
  addEventListener(): void {}
  get classList(): { add: (n: string) => void; toggle: () => void; contains: () => boolean } {
    return { add: (name) => this.classes.add(name), toggle: () => {}, contains: () => false };
  }
  texts(): string[] {
    return [this.textContent, ...this.children.flatMap((child) => child.texts())].filter(Boolean);
  }
  hrefs(): string[] {
    return [this.getAttribute('href') ?? '', ...this.children.flatMap((c) => c.hrefs())].filter(
      Boolean,
    );
  }
}

afterEach(() => vi.unstubAllGlobals());
const stubSvg = (): void => {
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeSvg(tag),
    createElementNS: (_ns: string, tag: string) => new FakeSvg(tag),
  });
};

describe('the word picture', () => {
  it('draws simply, labelled only Tranh, one picture or two', () => {
    stubSvg();
    expect(hasGrade1Picture('g1-word-picture')).toBe(true);
    const one = drawGrade1Picture({ kind: 'g1-word-picture', pictures: ['🐟'] });
    const element = one.element as unknown as FakeSvg;
    expect(element.getAttribute('aria-label')).toBe('Tranh');
    expect(element.texts()).toContain('🐟');
    const two = drawGrade1Picture({ kind: 'g1-word-picture', pictures: ['👶', '🐟'] });
    expect((two.element as unknown as FakeSvg).texts()).toEqual(
      expect.arrayContaining(['👶', '🐟']),
    );
  });

  it('stands in a button, emoji or self-drawn, never as its code', () => {
    stubSvg();
    const face = shapeInAButton('picture:🐟') as unknown as FakeSvg;
    expect(face.texts()).toContain('🐟');
    const drawn = shapeInAButton('picture:svg:nurse') as unknown as FakeSvg;
    expect(drawn.texts().join(' ')).not.toContain('svg:');
    expect(drawn.hrefs().join(' ')).toContain('data:image/svg+xml');
  });
});
