// A settled full-hours clock stays on its step card: the face with both hands at the hour,
// beside the tick, whether the child set it right or the answer is revealed after three misses.
// A clock with minutes is taken away as before.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { createStepCard } from './step-card';

/** A page stand-in with real children that can be taken away again. */
class Part {
  tagName = '';
  className = '';
  type = '';
  textContent = '';
  value = 0;
  hidden = false;
  readonly dataset: Record<string, string> = {};
  readonly style: Record<string, string> = {};
  readonly children: Part[] = [];
  readonly offsetHeight = 60;
  parent: Part | null = null;
  parentElement: Part | null = null;
  ownerDocument: { body: Part } | undefined;
  private readonly classes = new Set<string>();
  private readonly heard = new Map<string, Array<(event: unknown) => void>>();

  readonly classList = {
    add: (...names: string[]) => {
      for (const name of names) this.classes.add(name);
    },
    remove: (...names: string[]) => {
      for (const name of names) this.classes.delete(name);
    },
    contains: (name: string) => this.classes.has(name) || this.className.split(' ').includes(name),
  };

  get lastElementChild(): Part | null {
    return this.children[this.children.length - 1] ?? null;
  }
  setAttribute(): void {}
  removeAttribute(): void {}
  setPointerCapture(): void {}
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 220, height: 220 };
  }
  addEventListener(type: string, handler: (event: unknown) => void): void {
    const list = this.heard.get(type) ?? [];
    list.push(handler);
    this.heard.set(type, list);
  }
  removeEventListener(): void {}
  append(...parts: Array<Part | string>): void {
    for (const part of parts)
      if (part instanceof Part) this.appendChild(part);
      else this.children.push(part as unknown as Part);
  }
  appendChild(part: Part): Part {
    part.parent = this;
    part.parentElement = this;
    this.children.push(part);
    return part;
  }
  remove(): void {
    if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1);
    this.parent = null;
    this.parentElement = null;
  }
  send(type: string, x = 0, y = 0): void {
    for (const handler of this.heard.get(type) ?? [])
      handler({ clientX: x, clientY: y, pointerId: 1, detail: 0, preventDefault: () => {} });
  }
  all(): Part[] {
    return [this, ...this.children.flatMap((child) => (child instanceof Part ? child.all() : []))];
  }
  /** Its own words and every word below it, as a browser's textContent would read. */
  words(): string {
    return (
      this.textContent +
      this.children.map((child) => (child instanceof Part ? child.words() : String(child))).join('')
    );
  }
  byClass(name: string): Part[] {
    return this.all().filter((part) => part.classList.contains(name));
  }
}

function mount(snapMinutes: 5 | 60) {
  vi.stubGlobal('getComputedStyle', () => ({ overflowY: 'visible' }));
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
    callback();
    return 0;
  });
  const doc = {
    body: new Part(),
    addEventListener: () => {},
    createElement: (tag: string) => {
      const part = new Part();
      part.tagName = tag;
      part.ownerDocument = doc;
      return part;
    },
  };
  const item: ReasoningItem = {
    skillId: 'g1-hours-on-the-clock',
    tier: 1,
    story: { key: 'setTheClock', params: { hour: 11 } },
    steps: [{ kind: 'set-clock', prompt: { key: '' }, h: 11, m: 0, snapMinutes }],
    work: [],
  };
  const answers: boolean[] = [];
  const card = createStepCard(
    item,
    {
      render: () => 'Chỉnh kim cho đúng 11 giờ nhé!',
      onAnswer: (event) => answers.push(event.correct),
      onComplete: () => {},
    },
    doc as unknown as Document,
  );
  const root = card.element as unknown as Part;
  const face = root.byClass('kit-clock-setter__face')[0];
  if (!face) throw new Error('no face');
  return {
    card,
    root,
    answers,
    tap: (hour: number) => {
      face.send(
        'pointerdown',
        110 + 84 * Math.sin((hour * Math.PI) / 6),
        110 - 84 * Math.cos((hour * Math.PI) / 6),
      );
      face.send('pointerup');
    },
    done: () => root.byClass('kit-clock-setter__done')[0]?.send('click'),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('a settled clock on its card', () => {
  it('keeps the face at the right hour beside the tick, buttons gone', () => {
    const { root, tap, done } = mount(60);
    tap(11);
    done();
    expect(root.byClass('kit-clock-setter__face')).toHaveLength(1);
    expect(root.byClass('kit-clock-setter__done')).toHaveLength(0);
    expect(root.byClass('kit-clock-setter__controls')).toHaveLength(0);
    expect(root.byClass('kit-clock-setter__hand--hour')[0]?.style.transform).toBe('rotate(330deg)');
    expect(root.byClass('kit-step__answer')[0]?.words()).toMatch(/11(:00| giờ)/);
  });

  it('shows the right hour on the face when the answer is revealed', () => {
    const { card, root, tap, done } = mount(60);
    tap(4);
    done();
    expect(root.byClass('kit-clock-setter__done')).toHaveLength(1);
    card.reveal();
    expect(root.byClass('kit-clock-setter__face')).toHaveLength(1);
    expect(root.byClass('kit-clock-setter__hand--hour')[0]?.style.transform).toBe('rotate(330deg)');
    expect(root.byClass('kit-step__answer')[0]?.words()).toMatch(/11(:00| giờ)/);
  });

  it('does not count "Xong" before a tap as a wrong answer', () => {
    const { answers, done, root } = mount(60);
    done();
    expect(answers).toEqual([]);
    expect(root.byClass('kit-clock-setter__note')[0]?.hidden).toBe(false);
  });

  it('takes a clock with minutes away when it is settled, as before', () => {
    const { card, root } = mount(5);
    card.reveal();
    expect(root.byClass('kit-clock-setter__face')).toHaveLength(0);
    expect(root.byClass('kit-step__answer')[0]?.words()).toContain('11:00');
  });
});
