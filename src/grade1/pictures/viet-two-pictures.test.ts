// A scene button of the Vietnamese sentence kinds: two pictures apart, each
// drawn on its own, so an `svg:` part never prints as words.
import { describe, expect, it } from 'vitest';
import { shapeInAButton } from './shape-in-a-button';

class El {
  attrs = new Map<string, string>();
  children: El[] = [];
  textContent = '';
  constructor(readonly tag = '') {}
  setAttribute(name: string, value: string) {
    this.attrs.set(name, value);
  }
  append(...children: El[]) {
    this.children.push(...children);
  }
  /** Every word printed inside this element, its own and its children's. */
  get words(): string {
    return this.textContent + this.children.map((child) => child.words).join('');
  }
}

describe('a Vietnamese two-picture button', () => {
  it('draws each part on its own in a wide face', () => {
    globalThis.document = {
      createElementNS: (_ns: string, tag: string) => new El(tag),
    } as never;
    const face = shapeInAButton('picture:👶|🪁') as unknown as El;
    expect(face.attrs.get('viewBox')).toBe('-6 -6 232 132');
    expect(face.attrs.get('aria-hidden')).toBe('true');
    expect(face.children).toHaveLength(2);
    const one = shapeInAButton('picture:👶') as unknown as El;
    expect(one.attrs.get('viewBox')).toBe('-6 -6 132 132');
    expect(one.children).toHaveLength(1);
  });

  it('draws a drawn picture beside an emoji, never printing svg:', () => {
    globalThis.document = {
      createElementNS: (_ns: string, tag: string) => new El(tag),
    } as never;
    const face = shapeInAButton('picture:svg:friend|🪁') as unknown as El;
    expect(face.attrs.get('viewBox')).toBe('-6 -6 232 132');
    expect(face.children).toHaveLength(2);
    expect(face.children.map((child) => child.tag)).toEqual(['image', 'g']);
    expect(face.words).toContain('🪁');
    expect(face.words).not.toContain('svg:');
  });
});
