// The practice dialog's sheets lay a question out beside or under its picture with
// `:has(.daily-scene > .dialog-scene)`: a picture without that class would be laid out as if
// the question had none.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { SKILL_CATALOG } from '../../learning/skill-catalog';
import { itemForSkill } from '../../practice/item-for-skill';
import { registeredSceneKinds, renderScene } from './dialog-scene-registry';

/** Just enough of an element for the renderers: what it holds and what its classes are. */
class FakeElement {
  readonly children: FakeElement[] = [];
  readonly dataset: Record<string, string> = {};
  readonly style = { setProperty: () => {} };
  readonly classes = new Set<string>();
  readonly classList = {
    add: (...names: string[]) => names.forEach((name) => void this.classes.add(name)),
    remove: (...names: string[]) => names.forEach((name) => void this.classes.delete(name)),
    toggle: (name: string, on: boolean) =>
      on ? this.classes.add(name) : this.classes.delete(name),
  };
  textContent = '';
  constructor(readonly tagName: string) {}
  set className(names: string) {
    this.classList.add(...names.split(' '));
  }
  setAttribute(name: string, value: string): void {
    if (name === 'class') this.className = value;
  }
  getAttribute(): null {
    return null;
  }
  addEventListener(): void {}
  append(...added: FakeElement[]): void {
    this.children.push(...added);
  }
  appendChild(added: FakeElement): FakeElement {
    this.children.push(added);
    return added;
  }
  prepend(...added: FakeElement[]): void {
    this.children.unshift(...added);
  }
  replaceChildren(...added: FakeElement[]): void {
    this.children.splice(0, this.children.length, ...added);
  }
  querySelector(tag: string): FakeElement | null {
    for (const child of this.children) {
      if (child.tagName === tag) return child;
      const inside = child.querySelector?.(tag);
      if (inside) return inside;
    }
    return null;
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('dialog pictures', () => {
  it('all carry the class the sheets ask for', () => {
    vi.stubGlobal('document', {
      createElement: (tag: string) => new FakeElement(tag),
      createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
    });
    const drawn = new Set<string>();
    const without = new Set<string>();
    for (const { id, family } of SKILL_CATALOG) {
      if (family === 'english') continue;
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 6; seed += 1) {
          const { scene } = itemForSkill(id, mulberry32(seed), tier);
          if (!scene) continue;
          const picture = renderScene(scene) as unknown as FakeElement | null;
          drawn.add(scene.kind);
          if (!picture?.classes.has('dialog-scene')) without.add(scene.kind);
        }
    }
    expect([...without]).toEqual([]);
    expect([...drawn].sort(), 'every kind of picture was drawn').toEqual(
      [...registeredSceneKinds()].sort(),
    );
  });
});
