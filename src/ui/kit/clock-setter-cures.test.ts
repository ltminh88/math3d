// The full-hours clock at the edges of a try: "Xong" before a hand has been touched is not a
// wrong answer, and once the hour is settled the face stays with its hands at that hour while
// the buttons go. The clocks with minutes keep behaving as they did.
import { describe, expect, it, vi } from 'vitest';
import { createClockSetter } from './clock-setter';

/** What the clock needs of a page: children that can be taken away, classes, events with a place. */
class Part {
  textContent = '';
  className = '';
  hidden = false;
  readonly dataset: Record<string, string> = {};
  readonly style: Record<string, string> = {};
  readonly children: Part[] = [];
  get offsetHeight(): number {
    // The long hand reaches further than the short one, as on the real face.
    if (this.className.includes('--minute')) return 84;
    if (this.className.includes('--hour')) return 58;
    return 60;
  }
  parent: Part | null = null;
  private readonly classes = new Set<string>();
  private readonly heard = new Map<string, (event: unknown) => void>();

  readonly classList = {
    add: (...names: string[]) => {
      for (const name of names) this.classes.add(name);
    },
    contains: (name: string) => this.classes.has(name) || this.className.split(' ').includes(name),
  };

  setAttribute(): void {}
  setPointerCapture(): void {}
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 220, height: 220 };
  }
  addEventListener(type: string, listener: (event: unknown) => void): void {
    this.heard.set(type, listener);
  }
  append(...parts: Part[]): void {
    for (const part of parts) this.appendChild(part);
  }
  appendChild(part: Part): Part {
    part.parent = this;
    this.children.push(part);
    return part;
  }
  remove(): void {
    if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1);
    this.parent = null;
  }
  send(type: string, x = 0, y = 0): void {
    this.heard.get(type)?.({ clientX: x, clientY: y, pointerId: 1, preventDefault: () => {} });
  }
  all(): Part[] {
    return [this, ...this.children.flatMap((child) => child.all())];
  }
}

function clockFor(snapMinutes: 5 | 1 | 60) {
  const doc = { createElement: () => new Part() } as unknown as Document;
  const onDone = vi.fn();
  const clock = createClockSetter({ snapMinutes, onDone }, doc);
  const root = clock.element as unknown as Part;
  const named = (name: string) => root.all().find((part) => part.classList.contains(name));
  const face = named('kit-clock-setter__face');
  if (!face) throw new Error('no face');
  return {
    clock,
    root,
    face,
    onDone,
    named,
    press: (kind: string) =>
      root
        .all()
        .find((part) => part.dataset.clock === kind)
        ?.send('click'),
    done: () => named('kit-clock-setter__done')?.send('click'),
    tap: (hour: number) => {
      face.send(
        'pointerdown',
        110 + 84 * Math.sin((hour * Math.PI) / 6),
        110 - 84 * Math.cos((hour * Math.PI) / 6),
      );
      face.send('pointerup');
    },
  };
}

describe('the full-hours clock before a hand is touched', () => {
  it('does not count "Xong" as a try, and asks for a tap on the number first', () => {
    const clock = clockFor(60);
    clock.done();
    expect(clock.onDone).not.toHaveBeenCalled();
    const note = clock.named('kit-clock-setter__note');
    expect(note?.hidden).toBe(false);
    expect(note?.textContent).toContain('Chạm vào số');
    // Once a number has been tapped, "Xong" hands the hour in and the note goes.
    clock.tap(11);
    expect(note?.hidden).toBe(true);
    clock.done();
    expect(clock.onDone).toHaveBeenCalledWith({ h: 11, m: 0 });
  });

  it('counts the hour buttons as touching the hand', () => {
    const clock = clockFor(60);
    clock.press('hour-plus');
    clock.done();
    expect(clock.onDone).toHaveBeenCalledWith({ h: 1, m: 0 });
  });

  it('leaves a clock with minutes handing in its starting time', () => {
    const clock = clockFor(5);
    clock.done();
    expect(clock.onDone).toHaveBeenCalledWith({ h: 12, m: 0 });
  });
});

describe('the settled full-hours clock', () => {
  it('keeps the face with both hands at the hour, and takes the buttons away', () => {
    const clock = clockFor(60);
    clock.tap(4);
    clock.clock.settle?.(11);
    expect(clock.named('kit-clock-setter__face')).toBeDefined();
    expect(clock.named('kit-clock-setter__controls')).toBeUndefined();
    expect(clock.named('kit-clock-setter__done')).toBeUndefined();
    expect(clock.named('kit-clock-setter__hand--hour')?.style.transform).toBe('rotate(330deg)');
    expect(clock.named('kit-clock-setter__hand--minute')?.style.transform).toBe('rotate(0deg)');
    expect(clock.root.classList.contains('kit-clock-setter--settled')).toBe(true);
    // A settled face no longer answers a finger.
    clock.tap(3);
    expect(clock.named('kit-clock-setter__hand--hour')?.style.transform).toBe('rotate(330deg)');
  });

  it('never lets a drag move the long hand', () => {
    const clock = clockFor(60);
    clock.face.send('pointerdown', 110, 20);
    clock.face.send('pointermove', 194, 110);
    clock.face.send('pointermove', 110, 194);
    clock.face.send('pointerup');
    expect(clock.named('kit-clock-setter__hand--minute')?.style.transform).toBe('rotate(0deg)');
    clock.done();
    expect(clock.onDone).toHaveBeenCalledWith({ h: 6, m: 0 });
  });
});
